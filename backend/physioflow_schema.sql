-- PhysioFlow: Supabase Database Schema
-- Role: Senior Backend Architect & Database Engineer

-- 1. ENUMS
CREATE TYPE user_role AS ENUM ('therapist', 'patient');

-- 2. TABLES

-- Profiles table (linked to auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    role user_role DEFAULT 'patient' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Exercises table (Library)
CREATE TABLE public.exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT,
    category TEXT,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Relationships table (Linking Patients to Therapists)
CREATE TABLE public.relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'active' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    UNIQUE(therapist_id, patient_id)
);

-- Routines table (Prescriptions)
CREATE TABLE public.routines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    data_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Pain Logs table (Feedback Loop)
CREATE TABLE public.pain_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    routine_id UUID NOT NULL REFERENCES public.routines(id) ON DELETE CASCADE,
    pain_level INT NOT NULL CHECK (pain_level >= 0 AND pain_level <= 10),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. AUTOMATION (Triggers)

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    COALESCE((new.raw_user_meta_data->>'role')::user_role, 'patient')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. SECURITY (Row Level Security - RLS)

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_logs ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can read their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- Exercises Policies
CREATE POLICY "Public exercises are readable by everyone"
ON public.exercises FOR SELECT
USING (owner_id IS NULL);

CREATE POLICY "Therapists can CRUD their own custom exercises"
ON public.exercises FOR ALL
USING (auth.uid() = owner_id);

-- Relationships Policies
CREATE POLICY "Therapists can read/write their connections"
ON public.relationships FOR ALL
USING (auth.uid() = therapist_id);

CREATE POLICY "Patients can read their own connection"
ON public.relationships FOR SELECT
USING (auth.uid() = patient_id);

-- Routines Policies
CREATE POLICY "Therapists can CRUD routines for their linked patients"
ON public.routines FOR ALL
USING (
  auth.uid() = therapist_id AND
  EXISTS (
    SELECT 1 FROM public.relationships
    WHERE therapist_id = auth.uid() AND patient_id = public.routines.patient_id
  )
);

CREATE POLICY "Patients can read their own routines"
ON public.routines FOR SELECT
USING (auth.uid() = patient_id);

-- Pain Logs Policies
CREATE POLICY "Patients can INSERT their own logs"
ON public.pain_logs FOR INSERT
WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can READ their own logs"
ON public.pain_logs FOR SELECT
USING (auth.uid() = patient_id);

CREATE POLICY "Therapists can READ logs of their linked patients"
ON public.pain_logs FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.relationships
    WHERE therapist_id = auth.uid() AND patient_id = public.pain_logs.patient_id
  )
);
