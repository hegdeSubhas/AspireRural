import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Mic, 
  MicOff, 
  Bot,
  User,
  Loader2,
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const generateUniqueId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const AIMentor: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: 'Hello! I\'m your AI mentor. I\'m here to help you with career guidance, educational advice, and any questions about your future. How can I assist you today?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isReadAloudEnabled, setIsReadAloudEnabled] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };
      
      recognitionInstance.onerror = () => setIsListening(false);
      recognitionInstance.onend = () => setIsListening(false);
      
      setRecognition(recognitionInstance);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakText = (text: string) => {
    if (!isReadAloudEnabled || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    
    const cleanText = text.replace(/[*#_`]/g, '').replace(/\n+/g, '. ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || voice.name.includes('Microsoft') || voice.lang.startsWith('en')
    );
    if (preferredVoice) utterance.voice = preferredVoice;
    
    window.speechSynthesis.speak(utterance);
  };

  const StreamingText: React.FC<{ text: string; isComplete: boolean }> = ({ text, isComplete }) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
      setDisplayedText('');
      let currentText = '';
      let index = 0;
      const intervalId = setInterval(() => {
        if (index < text.length) {
          currentText += text[index];
          setDisplayedText(currentText);
          index++;
        } else {
          clearInterval(intervalId);
          if (isComplete) {
            setTimeout(() => speakText(text), 300);
          }
        }
      }, 20);
      return () => clearInterval(intervalId);
    }, [text, isComplete]);

    const renderFormattedLine = (line: string) => {
      return line.split(/(\*\*.*?\*\*)/g).map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        return part;
      });
    };

    return (
      <div className="text-sm leading-relaxed">
        {displayedText.split('\n').map((line, index) => (
          <p key={index} className="my-1">{renderFormattedLine(line)}</p>
        ))}
        {!isComplete && (
          <span className="inline-block w-2 h-4 bg-blue-600 ml-1 animate-pulse"></span>
        )}
      </div>
    );
  };

  const sendToPerplexity = async (message: string): Promise<void> => {
    try {
      const apiKey = import.meta.env.VITE_SONAR_API_KEY;
      
      if (!apiKey || apiKey.includes('YOUR_API_KEY')) {
        const fallbackMessage: Message = {
          id: generateUniqueId(), type: 'bot',
          content: 'Please configure your Perplexity API key in the .env file to enable AI responses. In the meantime, I can still help with general guidance!',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, fallbackMessage]);
        return;
      }

      const url = 'https://api.perplexity.ai/chat/completions';
      const headers = { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
      const payload = {
        model: 'sonar-pro',
        messages: [
          { role: 'system', content: 'You are an AI mentor for AspireRural, helping rural students. Provide helpful, encouraging, practical advice. Format responses with **bold headings** and bullet points for readability.' },
          { role: 'user', content: message }
        ],
        stream: true
      };

      const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error(`API Error: ${response.status}`);

      const botMessageId = generateUniqueId();
      setStreamingMessageId(botMessageId);
      const initialBotMessage: Message = { id: botMessageId, type: 'bot', content: '', timestamp: new Date(), isStreaming: true };
      setMessages(prev => [...prev, initialBotMessage]);

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Failed to get response reader');

      let fullResponse = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = new TextDecoder().decode(value);
        const lines = chunk.split('\n').filter(line => line.trim() !== '');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices?.[0]?.delta?.content) {
                fullResponse += parsed.choices[0].delta.content;
                setMessages(prev => prev.map(msg => msg.id === botMessageId ? { ...msg, content: fullResponse } : msg));
              }
            } catch (parseError) { console.warn('⚠️ Failed to parse chunk:', parseError); }
          }
        }
      }

      setStreamingMessageId(null);
      setMessages(prev => prev.map(msg => msg.id === botMessageId ? { ...msg, isStreaming: false } : msg));

    } catch (error) {
      console.error('🔥 Perplexity API Error:', error);
      const errorMessage: Message = {
        id: generateUniqueId(), type: 'bot',
        content: '**Technical Difficulty** 🔧\n\nI\'m experiencing some connectivity issues right now, but I\'m still here to help!\n\n**I can assist you with:**\n• Career planning and guidance\n• Educational pathway recommendations\n• Scholarship information\n• Skill development advice\n• Goal setting strategies\n\nWhat specific area would you like to discuss?',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setStreamingMessageId(null);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    const userMessage: Message = { id: generateUniqueId(), type: 'user', content: inputMessage, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputMessage;
    setInputMessage('');
    setIsLoading(true);
    await sendToPerplexity(currentMessage);
    setIsLoading(false);
  };

  const handleVoiceInput = () => {
    if (!recognition) return alert('Speech recognition is not supported.');
    if (!isVoiceEnabled) return alert('Please enable voice input first.');
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
    setIsListening(!isListening);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-800">AI Mentor</h2>
            <p className="text-sm text-slate-600">Your personal career guidance assistant</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-white rounded-lg p-2 shadow-sm border">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-600">Voice Input:</label>
            <button onClick={() => setIsVoiceEnabled(!isVoiceEnabled)} className={`relative w-10 h-5 rounded-full transition-colors ${isVoiceEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}>
              <div className={`absolute w-4 h-4 bg-white rounded-full top-0.5 transition-transform ${isVoiceEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="h-4 w-px bg-gray-300" />
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-600">Read Aloud:</label>
            <button onClick={() => setIsReadAloudEnabled(!isReadAloudEnabled)} className={`relative w-10 h-5 rounded-full transition-colors ${isReadAloudEnabled ? 'bg-green-600' : 'bg-gray-300'}`}>
              <div className={`absolute w-4 h-4 bg-white rounded-full top-0.5 transition-transform ${isReadAloudEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div key={message.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              {message.type === 'bot' && <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0"><Bot className="w-4 h-4 text-white" /></div>}
              <div className={`max-w-xs md:max-w-md lg:max-w-2xl p-4 rounded-lg ${message.type === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-slate-800'}`}>
                {message.isStreaming ? <StreamingText text={message.content} isComplete={streamingMessageId !== message.id} /> : <div className="text-sm leading-relaxed">{message.content.split('\n').map((line, i) => <p key={i} className="my-1">{line.split(/(\*\*.*?\*\*)/g).map((part, j) => part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part)}</p>)}</div>}
                <p className={`text-xs mt-2 ${message.type === 'user' ? 'text-blue-100' : 'text-slate-500'}`}>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              {message.type === 'user' && <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0"><User className="w-4 h-4 text-white" /></div>}
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 justify-start"><div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center"><Bot className="w-4 h-4 text-white" /></div><div className="bg-gray-100 p-4 rounded-lg"><div className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin text-blue-600" /><p className="text-sm text-slate-600">AI is thinking...</p></div></div></motion.div>}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 border-t bg-gray-50">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <input type="text" value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Ask me anything..." className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={isLoading} />
            <button onClick={handleVoiceInput} disabled={!isVoiceEnabled} className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded transition-colors ${isListening ? 'text-red-600 bg-red-50' : isVoiceEnabled ? 'text-blue-600 hover:text-blue-700 bg-blue-50' : 'text-gray-400 cursor-not-allowed'}`} title={!isVoiceEnabled ? 'Enable voice input first' : isListening ? 'Stop listening' : 'Start voice input'}>
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>
          <button onClick={handleSendMessage} disabled={!inputMessage.trim() || isLoading} className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><Send className="w-5 h-5" /></button>
        </div>
        {isListening && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center gap-2 text-red-600"><div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div><span className="text-sm">Listening...</span></motion.div>}
      </div>
    </div>
  );
};

export default AIMentor;
