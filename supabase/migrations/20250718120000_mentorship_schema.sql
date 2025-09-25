/*
# [Mentorship Feature Schema]
This migration sets up the database structure for the mentorship functionality, including user profiles and mentorship relationships. It enables Row-Level Security on all new tables to ensure data privacy and access control.

## Query Description:
This script creates two new tables (`profiles` and `mentorships`), sets up a trigger to automatically create profiles for new users, and applies strict Row-Level Security policies. This is a structural change and is safe to run on a new database. No existing data will be affected.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (requires manual deletion of tables and trigger)

## Structure Details:
- **Tables Created:**
  - `public.profiles`: Stores user profile data (role, name, skills, etc.), linked to `auth.users`.
  - `public.mentorships`: Manages the connection between mentors and students (status, request details).
- **Triggers Created:**
  - `on_auth_user_created`: Automatically creates a profile when a new user signs up.
- **RLS Policies:**
  - `profiles`: Users can see their own profile. Authenticated users can see mentor profiles. Mentors can see profiles of students who requested their mentorship.
  - `mentorships`: Users can manage and view their own mentorship requests/connections.

## Security Implications:
- RLS Status: Enabled on `profiles` and `mentorships`.
- Policy Changes: Yes, new policies are created to control data access.
- Auth Requirements: Policies are based on the authenticated user's ID and role.

## Performance Impact:
- Indexes: Primary keys and foreign keys are indexed automatically.
- Triggers: One trigger on `auth.users` insertion, which has a minimal performance impact.
- Estimated Impact: Low.
*/

-- 1. Create user roles type
CREATE TYPE user_role AS ENUM ('student', 'mentor');

-- 2. Create Profiles Table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT,
    phone_number TEXT,
    age INT,
    education TEXT,
    skills TEXT,
    hobbies TEXT,
    goal_or_ambition TEXT,
    role user_role NOT NULL,
    expertise TEXT, -- For mentors
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Mentorships Table
CREATE TABLE public.mentorships (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, accepted, rejected
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_mentorship_request UNIQUE (mentor_id, student_id)
);

-- 4. Enable RLS for the tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorships ENABLE ROW LEVEL SECURITY;

-- 5. Create Policies for Profiles
CREATE POLICY "Users can view their own profile."
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Authenticated users can view mentor profiles."
ON public.profiles FOR SELECT
USING (role = 'mentor');

CREATE POLICY "Mentors can view profiles of their mentees or pending requests."
ON public.profiles FOR SELECT
USING (
  id IN (
    SELECT student_id FROM public.mentorships WHERE mentor_id = auth.uid()
  )
);

CREATE POLICY "Users can insert their own profile."
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile."
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- 6. Create Policies for Mentorships
CREATE POLICY "Students can create mentorship requests."
ON public.mentorships FOR INSERT
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can view their own mentorships."
ON public.mentorships FOR SELECT
USING (auth.uid() = student_id OR auth.uid() = mentor_id);

CREATE POLICY "Mentors can update status of their mentorship requests."
ON public.mentorships FOR UPDATE
USING (auth.uid() = mentor_id)
WITH CHECK (auth.uid() = mentor_id);

CREATE POLICY "Students can delete their own pending requests."
ON public.mentorships FOR DELETE
USING (auth.uid() = student_id AND status = 'pending');


-- 7. Create a trigger to automatically create a profile for a new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, full_name, expertise, phone_number, age, education, skills, hobbies, goal_or_ambition)
  VALUES (
    new.id,
    new.email,
    (new.raw_user_meta_data->>'role')::user_role,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'expertise',
    new.raw_user_meta_data->>'phone_number',
    (new.raw_user_meta_data->>'age')::INT,
    new.raw_user_meta_data->>'education',
    new.raw_user_meta_data->>'skills',
    new.raw_user_meta_data->>'hobbies',
    new.raw_user_meta_data->>'goal_or_ambition'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
