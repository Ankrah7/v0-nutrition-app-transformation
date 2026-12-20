-- Add separate health_tags column to recipes table
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS health_tags text[] DEFAULT '{}';

-- Migrate existing health tags from daily_dozen_categories
-- Health tags are non-Daily Dozen items that were previously stored together
-- We'll handle this in the application layer since we know the DAILY_DOZEN list
