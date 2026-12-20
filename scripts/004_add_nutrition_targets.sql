-- Add additional nutrition target columns to nutrition_goals table
-- These fields store user's personal daily nutrition targets

ALTER TABLE nutrition_goals
ADD COLUMN IF NOT EXISTS daily_carbs_goal INTEGER DEFAULT 300,
ADD COLUMN IF NOT EXISTS daily_fat_goal INTEGER DEFAULT 65,
ADD COLUMN IF NOT EXISTS daily_saturated_fat_goal INTEGER DEFAULT 20,
ADD COLUMN IF NOT EXISTS daily_sodium_goal INTEGER DEFAULT 2300,
ADD COLUMN IF NOT EXISTS daily_calcium_goal INTEGER DEFAULT 1000,
ADD COLUMN IF NOT EXISTS daily_iron_goal INTEGER DEFAULT 18,
ADD COLUMN IF NOT EXISTS daily_vitamin_c_goal INTEGER DEFAULT 90,
ADD COLUMN IF NOT EXISTS daily_vitamin_a_goal INTEGER DEFAULT 900,
ADD COLUMN IF NOT EXISTS daily_vitamin_d_goal INTEGER DEFAULT 20,
ADD COLUMN IF NOT EXISTS daily_vitamin_b12_goal DECIMAL(4,1) DEFAULT 2.4,
ADD COLUMN IF NOT EXISTS daily_zinc_goal INTEGER DEFAULT 11,
ADD COLUMN IF NOT EXISTS daily_omega3_goal DECIMAL(3,1) DEFAULT 1.6,
ADD COLUMN IF NOT EXISTS daily_iodine_goal INTEGER DEFAULT 150,
ADD COLUMN IF NOT EXISTS daily_potassium_goal INTEGER DEFAULT 4700,
ADD COLUMN IF NOT EXISTS daily_magnesium_goal INTEGER DEFAULT 420;

-- Add comments explaining the columns
COMMENT ON COLUMN nutrition_goals.daily_carbs_goal IS 'Daily carbohydrate goal in grams';
COMMENT ON COLUMN nutrition_goals.daily_fat_goal IS 'Daily total fat goal in grams';
COMMENT ON COLUMN nutrition_goals.daily_saturated_fat_goal IS 'Daily saturated fat limit in grams';
COMMENT ON COLUMN nutrition_goals.daily_sodium_goal IS 'Daily sodium limit in milligrams';
COMMENT ON COLUMN nutrition_goals.daily_calcium_goal IS 'Daily calcium goal in milligrams';
COMMENT ON COLUMN nutrition_goals.daily_iron_goal IS 'Daily iron goal in milligrams';
COMMENT ON COLUMN nutrition_goals.daily_vitamin_c_goal IS 'Daily vitamin C goal in milligrams';
COMMENT ON COLUMN nutrition_goals.daily_vitamin_a_goal IS 'Daily vitamin A goal in micrograms RAE';
COMMENT ON COLUMN nutrition_goals.daily_vitamin_d_goal IS 'Daily vitamin D goal in micrograms';
COMMENT ON COLUMN nutrition_goals.daily_vitamin_b12_goal IS 'Daily vitamin B12 goal in micrograms';
COMMENT ON COLUMN nutrition_goals.daily_zinc_goal IS 'Daily zinc goal in milligrams';
COMMENT ON COLUMN nutrition_goals.daily_omega3_goal IS 'Daily omega-3 goal in grams';
COMMENT ON COLUMN nutrition_goals.daily_iodine_goal IS 'Daily iodine goal in micrograms';
COMMENT ON COLUMN nutrition_goals.daily_potassium_goal IS 'Daily potassium goal in milligrams';
COMMENT ON COLUMN nutrition_goals.daily_magnesium_goal IS 'Daily magnesium goal in milligrams';
