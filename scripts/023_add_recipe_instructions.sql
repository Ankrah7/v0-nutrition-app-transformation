-- Add instructions column to recipes table
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS instructions jsonb;

-- Add diet_type column to recipes table for expanded diet options
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS diet_type character varying;

-- Comment for clarity
COMMENT ON COLUMN recipes.instructions IS 'Array of step-by-step cooking instructions';
COMMENT ON COLUMN recipes.diet_type IS 'Diet type: omnivore, vegan, ovo-vegetarian, lacto-ovo-vegetarian, flexitarian, pescetarian';
