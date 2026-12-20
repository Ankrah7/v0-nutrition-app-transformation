-- Create app_settings table for feature flags and configuration
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value JSONB NOT NULL DEFAULT '{}',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default feature flags
INSERT INTO app_settings (key, value, description) VALUES
  ('feature_grocery_store', '{"enabled": false}', 'Enable/disable the Grocery Store feature'),
  ('feature_nutrition_scanner', '{"enabled": false}', 'Enable/disable the Nutrition Scanner feature')
ON CONFLICT (key) DO NOTHING;

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read app settings
CREATE POLICY "Anyone can view app settings" ON app_settings
  FOR SELECT USING (true);

-- Only admins can modify app settings
CREATE POLICY "Admins can manage app settings" ON app_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );
