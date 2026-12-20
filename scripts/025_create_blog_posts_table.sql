-- Create blog_posts table for health blog feed
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'General',
  image_url TEXT,
  external_link TEXT NOT NULL,
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  author TEXT,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(is_published);
CREATE INDEX IF NOT EXISTS idx_blog_posts_featured ON blog_posts(is_featured);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at DESC);

-- Enable RLS
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Allow public read access to published posts
CREATE POLICY "Anyone can view published blog posts"
ON blog_posts FOR SELECT
USING (is_published = true);

-- Allow admins full access
CREATE POLICY "Admins can manage blog posts"
ON blog_posts FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE user_profiles.id = auth.uid()
    AND user_profiles.is_admin = true
  )
);

-- Insert some sample blog posts
INSERT INTO blog_posts (title, description, category, external_link, is_featured, author) VALUES
('The Power of Plant-Based Nutrition', 'Discover how a whole-food plant-based diet can transform your health and prevent chronic diseases.', 'Nutrition', 'https://nutritionfacts.org/topics/plant-based-diets/', true, 'Dr. Michael Greger'),
('Understanding the Daily Dozen', 'Learn about the 12 foods Dr. Greger recommends eating every day for optimal health.', 'Daily Dozen', 'https://nutritionfacts.org/daily-dozen/', true, 'NutritionFacts.org'),
('Fiber: Your Gut''s Best Friend', 'Why fiber is essential for digestive health and how to get more of it in your diet.', 'Gut Health', 'https://www.pcrm.org/good-nutrition/nutrition-information/fiber', false, 'PCRM'),
('Heart-Healthy Eating Tips', 'Evidence-based strategies for reducing cardiovascular disease risk through diet.', 'Heart Health', 'https://www.pcrm.org/good-nutrition/nutrition-information/heart-disease', false, 'PCRM'),
('Plant Protein Sources', 'A comprehensive guide to getting adequate protein from plant-based foods.', 'Nutrition', 'https://www.pcrm.org/good-nutrition/nutrition-information/protein', false, 'PCRM')
ON CONFLICT DO NOTHING;
