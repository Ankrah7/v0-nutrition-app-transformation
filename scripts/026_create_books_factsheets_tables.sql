-- Create book_recommendations table
CREATE TABLE IF NOT EXISTS book_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT,
  description TEXT,
  cover_image_url TEXT,
  purchase_url TEXT,
  preview_url TEXT,
  health_goals TEXT[] DEFAULT '{}',
  body_organs TEXT[] DEFAULT '{}',
  category TEXT DEFAULT 'General',
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create factsheet_recommendations table
CREATE TABLE IF NOT EXISTS factsheet_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  file_url TEXT,
  external_link TEXT,
  file_type TEXT DEFAULT 'pdf',
  health_goals TEXT[] DEFAULT '{}',
  body_organs TEXT[] DEFAULT '{}',
  category TEXT DEFAULT 'General',
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE book_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE factsheet_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for book_recommendations
DROP POLICY IF EXISTS "Anyone can view published book recommendations" ON book_recommendations;
CREATE POLICY "Anyone can view published book recommendations" ON book_recommendations
  FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Admins can manage book recommendations" ON book_recommendations;
CREATE POLICY "Admins can manage book recommendations" ON book_recommendations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- RLS Policies for factsheet_recommendations
DROP POLICY IF EXISTS "Anyone can view published factsheet recommendations" ON factsheet_recommendations;
CREATE POLICY "Anyone can view published factsheet recommendations" ON factsheet_recommendations
  FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Admins can manage factsheet recommendations" ON factsheet_recommendations;
CREATE POLICY "Admins can manage factsheet recommendations" ON factsheet_recommendations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- Create indexes for faster querying
CREATE INDEX IF NOT EXISTS idx_book_recommendations_health_goals ON book_recommendations USING GIN (health_goals);
CREATE INDEX IF NOT EXISTS idx_book_recommendations_body_organs ON book_recommendations USING GIN (body_organs);
CREATE INDEX IF NOT EXISTS idx_factsheet_recommendations_health_goals ON factsheet_recommendations USING GIN (health_goals);
CREATE INDEX IF NOT EXISTS idx_factsheet_recommendations_body_organs ON factsheet_recommendations USING GIN (body_organs);

-- Insert sample book recommendations
INSERT INTO book_recommendations (title, author, description, category, health_goals, body_organs, is_featured) VALUES
('How Not to Die', 'Michael Greger, MD', 'Discover the foods scientifically proven to prevent and reverse disease', 'Nutrition', ARRAY['nutrition', 'heart_health', 'diabetes_management'], ARRAY['heart', 'brain'], true),
('The Plant-Based Solution', 'Joel K. Kahn, MD', 'A cardiologist''s guide to preventing heart disease through nutrition', 'Heart Health', ARRAY['heart_health', 'nutrition'], ARRAY['heart'], false),
('Fiber Fueled', 'Will Bulsiewicz, MD', 'The plant-based gut health program for losing weight and restoring your health', 'Gut Health', ARRAY['digestive_health', 'nutrition'], ARRAY['digestive_system'], true),
('Why We Sleep', 'Matthew Walker, PhD', 'Unlocking the power of sleep and dreams for better health', 'Sleep', ARRAY['restorative_sleep', 'stress_management'], ARRAY['brain'], false),
('The Stress-Proof Brain', 'Melanie Greenberg, PhD', 'Master your emotional response to stress using mindfulness and neuroplasticity', 'Mental Health', ARRAY['stress_management', 'social_connection'], ARRAY['brain'], false)
ON CONFLICT DO NOTHING;

-- Insert sample factsheet recommendations
INSERT INTO factsheet_recommendations (title, description, category, file_type, health_goals, body_organs, is_featured, external_link) VALUES
('Daily Dozen Checklist', 'Dr. Greger''s daily checklist for optimal nutrition', 'Nutrition', 'pdf', ARRAY['nutrition'], ARRAY[]::TEXT[], true, 'https://nutritionfacts.org/daily-dozen/'),
('Heart-Healthy Foods Guide', 'Foods that promote cardiovascular health', 'Heart Health', 'pdf', ARRAY['heart_health', 'nutrition'], ARRAY['heart'], false, NULL),
('Fiber-Rich Foods Chart', 'Complete guide to high-fiber foods and their benefits', 'Nutrition', 'pdf', ARRAY['nutrition', 'digestive_health'], ARRAY['digestive_system'], true, NULL),
('Sleep Hygiene Tips', 'Evidence-based strategies for better sleep', 'Sleep', 'pdf', ARRAY['restorative_sleep'], ARRAY['brain'], false, NULL),
('Stress Management Techniques', 'Practical exercises for managing daily stress', 'Mental Health', 'pdf', ARRAY['stress_management'], ARRAY['brain'], false, NULL)
ON CONFLICT DO NOTHING;
