import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileQuestion, CheckCircle, XCircle, BarChart, Clock, Award, Loader2, AlertTriangle } from 'lucide-react';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
}

const quizCategories = [
    { id: 'general_knowledge', name: 'General Knowledge' },
    { id: 'science_and_nature', name: 'Science & Nature' },
    { id: 'computer_science', name: 'Computer Science' },
    { id: 'mathematics', name: 'Mathematics' },
    { id: 'history', name: 'History' },
    { id: 'geography', name: 'Geography' },
    { id: 'art_and_literature', name: 'Art & Literature' },
    { id: 'music', name: 'Music' },
    { id: 'film_and_tv', name: 'Film & TV' },
    { id: 'sports', name: 'Sports' },
    { id: 'programming', name: 'Programming' },
    { id: 'web_development', name: 'Web Development' },
    { id: 'data_science', name: 'Data Science' },
    { id: 'digital_marketing', name: 'Digital Marketing' },
    { id: 'business', name: 'Business' },
    { id: 'agriculture', name: 'Agriculture' },
    { id: 'health_and_wellness', name: 'Health & Wellness' },
    { id: 'engineering', name: 'Engineering' },
    { id: 'space', name: 'Space' },
    { id: 'mythology', name: 'Mythology' }
];

const fallbackQuestions: Question[] = [
    { question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyperlink and Text Markup Language', 'Home Tool Markup Language'], correctAnswer: 0 },
    { question: 'Which property is used to change the background color in CSS?', options: ['color', 'bgcolor', 'background-color', 'background'], correctAnswer: 2 },
];

type QuizState = 'setup' | 'active' | 'finished';

const Quiz: React.FC = () => {
  const [quizState, setQuizState] = useState<QuizState>('setup');
  const [selectedCategory, setSelectedCategory] = useState('computer_science');
  const [numQuestions, setNumQuestions] = useState(5);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const score = useMemo(() => userAnswers.reduce((acc, answer, index) => (questions[index] && answer === questions[index].correctAnswer ? acc + 1 : acc), 0), [userAnswers, questions]);

  useEffect(() => {
    if (quizState === 'active' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (quizState === 'active' && timeLeft === 0) {
      setQuizState('finished');
    }
  }, [quizState, timeLeft]);

  const fetchQuestionsFromDeepSeek = useCallback(async (categoryName: string, count: number) => {
    setIsLoading(true);
    setError(null);
    
    const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
    if (!apiKey || apiKey.includes('YOUR_API_KEY')) {
      setError("DeepSeek API key not configured. Using fallback questions.");
      return fallbackQuestions;
    }

    const url = 'https://api.deepseek.com/chat/completions';
    const headers = { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
    const payload = {
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a quiz generator. Return a valid JSON array of quiz questions. Each object must have this exact structure: {"question": "string", "options": ["string", "string", "string", "string"], "correctAnswer": number} where `correctAnswer` is the 0-based index of the correct option. Do not include any text outside of the JSON array.' },
        { role: 'user', content: `Generate ${count} quiz questions for the category "${categoryName}".` }
      ]
    };

    try {
      const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('DeepSeek API request failed');

      const data = await response.json();
      const content = data.choices[0].message.content;
      const parsedQuestions = JSON.parse(content);
      return parsedQuestions;
    } catch (err) {
      console.error("DeepSeek API error:", err);
      setError("Failed to fetch questions from DeepSeek API. Using fallback questions.");
      return fallbackQuestions;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startQuiz = async () => {
    const categoryName = quizCategories.find(c => c.id === selectedCategory)?.name || 'General Knowledge';
    const fetchedQuestions = await fetchQuestionsFromDeepSeek(categoryName, numQuestions);
    
    if (fetchedQuestions && fetchedQuestions.length > 0) {
      setQuestions(fetchedQuestions);
      setUserAnswers([]);
      setCurrentQuestionIndex(0);
      setTimeLeft(fetchedQuestions.length * 15);
      setQuizState('active');
    }
  };

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setUserAnswers(newAnswers);
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        setQuizState('finished');
      }
    }, 500);
  };

  const renderSetup = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">Quiz Setup</h2>
      {error && <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2"><AlertTriangle className="w-4 h-4" />{error}</div>}
      <div className="max-w-md mx-auto space-y-4">
        <div>
          <label className="block text-left font-medium text-slate-600 mb-1">Select Category</label>
          <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg">
            {quizCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-left font-medium text-slate-600 mb-1">Number of Questions</label>
          <select value={numQuestions} onChange={e => setNumQuestions(Number(e.target.value))} className="w-full p-3 border border-gray-300 rounded-lg">
            {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <button onClick={startQuiz} disabled={isLoading} className="w-full py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
          {isLoading ? <Loader2 className="animate-spin" /> : 'Start Quiz'}
        </button>
      </div>
    </motion.div>
  );

  const renderActiveQuiz = () => {
    const question = questions[currentQuestionIndex];
    if (!question) return null;
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    return (
      <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}>
        <div className="flex justify-between items-center mb-4 text-sm text-slate-600">
          <div className="flex items-center gap-2"><BarChart className="w-4 h-4" />Question {currentQuestionIndex + 1} of {questions.length}</div>
          <div className="flex items-center gap-2"><Clock className="w-4 h-4" />Time Left: {Math.floor(timeLeft / 60)}:{('0' + timeLeft % 60).slice(-2)}</div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6"><motion.div className="bg-red-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></motion.div></div>
        <h3 className="text-xl font-semibold text-slate-800 mb-6">{question.question}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((option, index) => {
            const isSelected = userAnswers[currentQuestionIndex] === index;
            let buttonClass = 'bg-white hover:bg-red-50 border-gray-300';
            if (isSelected) buttonClass = question.correctAnswer === index ? 'bg-green-100 border-green-400' : 'bg-red-100 border-red-400';
            return <button key={index} onClick={() => handleAnswer(index)} disabled={userAnswers[currentQuestionIndex] !== undefined} className={`p-4 rounded-lg border-2 text-left transition-all ${buttonClass}`}>{option}</button>;
          })}
        </div>
      </motion.div>
    );
  };

  const renderFinished = () => (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
      <Award className="w-16 h-16 text-red-600 mx-auto mb-4" />
      <h2 className="text-3xl font-bold text-slate-800 mb-2">Quiz Complete!</h2>
      <p className="text-lg text-slate-600 mb-6">You scored</p>
      <p className="text-6xl font-bold text-red-600 mb-6">{score} / {questions.length}</p>
      <div className="flex justify-center gap-8 mb-8">
        <div className="flex items-center gap-2 text-green-600"><CheckCircle className="w-6 h-6" />{score} Correct</div>
        <div className="flex items-center gap-2 text-red-600"><XCircle className="w-6 h-6" />{questions.length - score} Incorrect</div>
      </div>
      <button onClick={() => setQuizState('setup')} className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold transition-colors">Play Again</button>
    </motion.div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center justify-center gap-3"><FileQuestion className="w-8 h-8 text-red-600" />Self-Evaluation Quiz</h1>
        <p className="text-slate-600 text-lg">Test your knowledge with AI-powered questions.</p>
      </motion.div>
      <div className="bg-white rounded-xl p-8 shadow-sm border min-h-[400px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div key={quizState} exit={{ opacity: 0, x: -50 }}>
            {quizState === 'setup' && renderSetup()}
            {quizState === 'active' && renderActiveQuiz()}
            {quizState === 'finished' && renderFinished()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Quiz;
