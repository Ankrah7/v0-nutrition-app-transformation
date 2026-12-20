-- Create recipes table for meal recommendations
CREATE TABLE IF NOT EXISTS recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL CHECK (category IN ('breakfast', 'lunch', 'dinner', 'snacks')),
  
  -- Nutritional information (per serving)
  calories INTEGER,
  protein_g DECIMAL(5,2),
  carbs_g DECIMAL(5,2),
  fat_g DECIMAL(5,2),
  fiber_g DECIMAL(5,2),
  
  -- Dietary preferences
  is_vegan BOOLEAN DEFAULT true,
  is_vegetarian BOOLEAN DEFAULT true,
  vegetarian_type VARCHAR(50) CHECK (vegetarian_type IN ('vegan', 'lacto-vegetarian', 'ovo-vegetarian', 'lacto-ovo-vegetarian', 'pescatarian', NULL)),
  
  -- Allergens (stored as array)
  allergens TEXT[] DEFAULT '{}',
  
  -- Daily Dozen categories covered
  daily_dozen_categories TEXT[] DEFAULT '{}',
  
  -- Links
  recipe_url TEXT,
  order_url TEXT,
  
  -- Media
  image_url TEXT,
  
  -- Metadata
  prep_time_minutes INTEGER,
  serving_size VARCHAR(100),
  servings INTEGER DEFAULT 1,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create saved meal plans table
CREATE TABLE IF NOT EXISTS saved_meal_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID, -- Will be used when auth is implemented
  plan_name VARCHAR(255),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_count INTEGER NOT NULL,
  meals_per_day TEXT[] NOT NULL, -- ['breakfast', 'lunch', 'dinner', 'snacks']
  allergens TEXT[] DEFAULT '{}',
  dietary_preference VARCHAR(50),
  vegetarian_type VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create meal plan recipes junction table (links recipes to specific meal slots in a plan)
CREATE TABLE IF NOT EXISTS meal_plan_recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_plan_id UUID REFERENCES saved_meal_plans(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL, -- 1, 2, 3, etc. for multi-day plans
  meal_type VARCHAR(50) NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snacks')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plan_recipes ENABLE ROW LEVEL SECURITY;

-- Create policies for recipes (public read access)
CREATE POLICY "Anyone can view recipes" ON recipes
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert recipes" ON recipes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update recipes" ON recipes
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete recipes" ON recipes
  FOR DELETE USING (true);

-- Create policies for saved meal plans (public access for now, will add user-specific later)
CREATE POLICY "Anyone can view meal plans" ON saved_meal_plans
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert meal plans" ON saved_meal_plans
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update meal plans" ON saved_meal_plans
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete meal plans" ON saved_meal_plans
  FOR DELETE USING (true);

-- Create policies for meal plan recipes
CREATE POLICY "Anyone can view meal plan recipes" ON meal_plan_recipes
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert meal plan recipes" ON meal_plan_recipes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update meal plan recipes" ON meal_plan_recipes
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete meal plan recipes" ON meal_plan_recipes
  FOR DELETE USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_recipes_category ON recipes(category);
CREATE INDEX idx_recipes_dietary ON recipes(is_vegan, is_vegetarian, vegetarian_type);
CREATE INDEX idx_meal_plans_dates ON saved_meal_plans(start_date, end_date);
CREATE INDEX idx_meal_plan_recipes_plan_id ON meal_plan_recipes(meal_plan_id);
CREATE INDEX idx_meal_plan_recipes_recipe_id ON meal_plan_recipes(recipe_id);

-- Insert sample recipes
INSERT INTO recipes (name, description, category, calories, protein_g, carbs_g, fat_g, fiber_g, is_vegan, is_vegetarian, vegetarian_type, allergens, daily_dozen_categories, recipe_url, order_url, image_url, prep_time_minutes, serving_size, servings) VALUES
-- Breakfast recipes
('Berry Oatmeal Bowl', 'Hearty oatmeal with mixed berries, ground flaxseed, and walnuts', 'breakfast', 320, 12, 52, 9, 10, true, true, 'vegan', '{"tree nuts"}', '{"berries", "flaxseeds", "nuts", "whole grains"}', 'https://example.com/recipes/berry-oatmeal', 'https://example.com/order/berry-oatmeal', '/placeholder.svg?height=300&width=400', 10, '1 bowl', 1),
('Green Smoothie Power Bowl', 'Smoothie bowl with spinach, banana, chia seeds, and hemp hearts', 'breakfast', 280, 15, 45, 8, 12, true, true, 'vegan', '{}', '{"greens", "berries", "flaxseeds", "nuts"}', 'https://example.com/recipes/green-smoothie', 'https://example.com/order/green-smoothie', '/placeholder.svg?height=300&width=400', 8, '1 bowl', 1),
('Avocado Toast with Tomatoes', 'Whole grain toast topped with mashed avocado, tomatoes, and hemp seeds', 'breakfast', 290, 10, 35, 14, 9, true, true, 'vegan', '{"gluten"}', '{"whole grains", "other vegetables"}', 'https://example.com/recipes/avocado-toast', 'https://example.com/order/avocado-toast', '/placeholder.svg?height=300&width=400', 7, '2 slices', 1),
('Chia Pudding Parfait', 'Chia pudding layered with fruit compote and topped with nuts', 'breakfast', 310, 11, 38, 13, 14, true, true, 'vegan', '{"tree nuts"}', '{"flaxseeds", "berries", "nuts"}', 'https://example.com/recipes/chia-pudding', 'https://example.com/order/chia-pudding', '/placeholder.svg?height=300&width=400', 15, '1 bowl', 1),

-- Lunch recipes
('Rainbow Buddha Bowl', 'Quinoa base with roasted vegetables, chickpeas, and tahini dressing', 'lunch', 420, 18, 58, 14, 13, true, true, 'vegan', '{"sesame"}', '{"legumes", "whole grains", "cruciferous vegetables", "other vegetables"}', 'https://example.com/recipes/buddha-bowl', 'https://example.com/order/buddha-bowl', '/placeholder.svg?height=300&width=400', 25, '1 large bowl', 1),
('Lentil Vegetable Soup', 'Hearty soup with red lentils, carrots, celery, and spices', 'lunch', 280, 16, 48, 3, 15, true, true, 'vegan', '{}', '{"legumes", "other vegetables"}', 'https://example.com/recipes/lentil-soup', 'https://example.com/order/lentil-soup', '/placeholder.svg?height=300&width=400', 30, '1.5 cups', 1),
('Mediterranean Chickpea Salad', 'Chickpea salad with cucumber, tomatoes, olives, and lemon dressing', 'lunch', 340, 14, 44, 12, 11, true, true, 'vegan', '{}', '{"legumes", "other vegetables"}', 'https://example.com/recipes/chickpea-salad', 'https://example.com/order/chickpea-salad', '/placeholder.svg?height=300&width=400', 15, '1 large bowl', 1),
('Veggie Stir-Fry with Brown Rice', 'Colorful vegetable stir-fry with tofu served over brown rice', 'lunch', 380, 19, 54, 10, 9, true, true, 'vegan', '{"soy"}', '{"whole grains", "cruciferous vegetables", "other vegetables"}', 'https://example.com/recipes/veggie-stirfry', 'https://example.com/order/veggie-stirfry', '/placeholder.svg?height=300&width=400', 20, '1 plate', 1),

-- Dinner recipes
('Black Bean Sweet Potato Tacos', 'Soft tacos with seasoned black beans, roasted sweet potato, and avocado', 'dinner', 410, 16, 62, 12, 14, true, true, 'vegan', '{"gluten"}', '{"legumes", "other vegetables"}', 'https://example.com/recipes/bean-tacos', 'https://example.com/order/bean-tacos', '/placeholder.svg?height=300&width=400', 30, '3 tacos', 1),
('Pasta Primavera', 'Whole wheat pasta with seasonal vegetables and marinara sauce', 'dinner', 390, 15, 68, 8, 11, true, true, 'vegan', '{"gluten"}', '{"whole grains", "cruciferous vegetables", "other vegetables"}', 'https://example.com/recipes/pasta-primavera', 'https://example.com/order/pasta-primavera', '/placeholder.svg?height=300&width=400', 25, '1 large plate', 1),
('Stuffed Bell Peppers', 'Bell peppers stuffed with quinoa, black beans, corn, and spices', 'dinner', 360, 17, 58, 7, 13, true, true, 'vegan', '{}', '{"legumes", "whole grains", "other vegetables"}', 'https://example.com/recipes/stuffed-peppers', 'https://example.com/order/stuffed-peppers', '/placeholder.svg?height=300&width=400', 40, '2 peppers', 1),
('Thai Coconut Curry', 'Vegetable curry with chickpeas in coconut milk served over brown rice', 'dinner', 430, 15, 56, 18, 10, true, true, 'vegan', '{}', '{"legumes", "whole grains", "other vegetables"}', 'https://example.com/recipes/thai-curry', 'https://example.com/order/thai-curry', '/placeholder.svg?height=300&width=400', 35, '1 large bowl', 1),

-- Snack recipes
('Apple Almond Butter Slices', 'Fresh apple slices with almond butter and a sprinkle of cinnamon', 'snacks', 180, 5, 24, 8, 5, true, true, 'vegan', '{"tree nuts"}', '{"nuts", "other fruits"}', 'https://example.com/recipes/apple-almond', 'https://example.com/order/apple-almond', '/placeholder.svg?height=300&width=400', 5, '1 apple', 1),
('Hummus Veggie Platter', 'Creamy hummus with carrot sticks, celery, and bell pepper strips', 'snacks', 160, 7, 18, 8, 6, true, true, 'vegan', '{"sesame"}', '{"legumes", "other vegetables"}', 'https://example.com/recipes/hummus-platter', 'https://example.com/order/hummus-platter', '/placeholder.svg?height=300&width=400', 10, '1 cup veggies', 1),
('Trail Mix Energy Blend', 'Custom mix of almonds, walnuts, dried berries, and dark chocolate', 'snacks', 220, 6, 22, 14, 4, true, true, 'vegan', '{"tree nuts", "soy"}', '{"nuts", "berries"}', 'https://example.com/recipes/trail-mix', 'https://example.com/order/trail-mix', '/placeholder.svg?height=300&width=400', 5, '1/4 cup', 1),
('Spiced Roasted Chickpeas', 'Crispy roasted chickpeas seasoned with paprika and cumin', 'snacks', 140, 8, 22, 3, 7, true, true, 'vegan', '{}', '{"legumes"}', 'https://example.com/recipes/roasted-chickpeas', 'https://example.com/order/roasted-chickpeas', '/placeholder.svg?height=300&width=400', 25, '1/2 cup', 1);
