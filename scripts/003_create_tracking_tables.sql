-- Create daily_dozen_logs table for tracking daily dozen progress
CREATE TABLE IF NOT EXISTS public.daily_dozen_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  items JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_completed INTEGER DEFAULT 0,
  total_servings INTEGER DEFAULT 24,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Create fiber_logs table for tracking daily fiber intake
CREATE TABLE IF NOT EXISTS public.fiber_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  entries JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_grams NUMERIC(5,1) DEFAULT 0,
  goal_grams NUMERIC(5,1) DEFAULT 30,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Create hydration_logs table for tracking daily water intake
CREATE TABLE IF NOT EXISTS public.hydration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  glasses INTEGER DEFAULT 0,
  goal INTEGER DEFAULT 8,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Create nutrition_goals table for user's personalized nutrition targets
CREATE TABLE IF NOT EXISTS public.nutrition_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  daily_calorie_goal INTEGER DEFAULT 2000,
  daily_fiber_goal NUMERIC(5,1) DEFAULT 30,
  daily_protein_goal INTEGER DEFAULT 50,
  daily_water_glasses INTEGER DEFAULT 8,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable RLS on all tables
ALTER TABLE public.daily_dozen_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fiber_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hydration_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_goals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for daily_dozen_logs
CREATE POLICY "Users can view their own daily dozen logs" ON public.daily_dozen_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own daily dozen logs" ON public.daily_dozen_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own daily dozen logs" ON public.daily_dozen_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own daily dozen logs" ON public.daily_dozen_logs FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for fiber_logs
CREATE POLICY "Users can view their own fiber logs" ON public.fiber_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own fiber logs" ON public.fiber_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own fiber logs" ON public.fiber_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own fiber logs" ON public.fiber_logs FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for hydration_logs
CREATE POLICY "Users can view their own hydration logs" ON public.hydration_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own hydration logs" ON public.hydration_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own hydration logs" ON public.hydration_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own hydration logs" ON public.hydration_logs FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for nutrition_goals
CREATE POLICY "Users can view their own nutrition goals" ON public.nutrition_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own nutrition goals" ON public.nutrition_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own nutrition goals" ON public.nutrition_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own nutrition goals" ON public.nutrition_goals FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_daily_dozen_logs_user_date ON public.daily_dozen_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_fiber_logs_user_date ON public.fiber_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_hydration_logs_user_date ON public.hydration_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_nutrition_goals_user ON public.nutrition_goals(user_id);
