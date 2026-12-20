-- Create products table for nutrition scanner product search
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(255),
  barcode VARCHAR(100),
  category VARCHAR(100),
  serving_size VARCHAR(100),
  servings_per_container NUMERIC,
  -- Macronutrients
  calories INTEGER,
  protein_g NUMERIC,
  carbs_g NUMERIC,
  fat_g NUMERIC,
  saturated_fat_g NUMERIC,
  trans_fat_g NUMERIC,
  fiber_g NUMERIC,
  sugar_g NUMERIC,
  added_sugar_g NUMERIC,
  -- Minerals
  sodium_mg NUMERIC,
  calcium_mg NUMERIC,
  iron_mg NUMERIC,
  potassium_mg NUMERIC,
  magnesium_mg NUMERIC,
  zinc_mg NUMERIC,
  iodine_mcg NUMERIC,
  -- Vitamins
  vitamin_a_mcg NUMERIC,
  vitamin_c_mg NUMERIC,
  vitamin_d_mcg NUMERIC,
  vitamin_b12_mcg NUMERIC,
  -- Meta
  image_url TEXT,
  is_vegan BOOLEAN DEFAULT false,
  is_vegetarian BOOLEAN DEFAULT false,
  allergens TEXT[],
  ingredients TEXT,
  health_rating VARCHAR(20), -- 'excellent', 'good', 'moderate', 'poor'
  scan_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster searches
CREATE INDEX IF NOT EXISTS idx_products_name ON public.products USING gin(to_tsvector('english', name));
CREATE INDEX IF NOT EXISTS idx_products_barcode ON public.products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Allow public read access for product search
CREATE POLICY "Anyone can view products" ON public.products
  FOR SELECT USING (true);

-- Allow authenticated users to insert products
CREATE POLICY "Authenticated users can insert products" ON public.products
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update products
CREATE POLICY "Authenticated users can update products" ON public.products
  FOR UPDATE TO authenticated
  USING (true);

-- Insert placeholder/sample products for testing
INSERT INTO public.products (name, brand, category, serving_size, calories, protein_g, carbs_g, fat_g, saturated_fat_g, fiber_g, sugar_g, added_sugar_g, sodium_mg, calcium_mg, iron_mg, vitamin_c_mg, vitamin_a_mcg, iodine_mcg, is_vegan, is_vegetarian, health_rating, allergens) VALUES
('Rolled Oats', 'Quaker', 'Breakfast Cereals', '40g', 150, 5, 27, 3, 0.5, 4, 1, 0, 0, 20, 1.8, 0, 0, 0, true, true, 'excellent', '{}'),
('Almond Milk Unsweetened', 'Alpro', 'Plant-Based Milk', '240ml', 30, 1, 1, 2.5, 0, 0.5, 0, 0, 150, 450, 0, 0, 0, 0, true, true, 'excellent', ARRAY['tree nuts']),
('Whole Wheat Bread', 'Nature''s Own', 'Bread & Bakery', '1 slice (43g)', 80, 4, 15, 1, 0, 3, 2, 1, 130, 30, 1, 0, 0, 0, true, true, 'good', ARRAY['wheat', 'gluten']),
('Greek Yogurt Plain', 'Fage', 'Dairy', '170g', 100, 17, 6, 0, 0, 0, 4, 0, 65, 180, 0, 0, 0, 0, false, true, 'excellent', ARRAY['dairy']),
('Chickpeas Canned', 'Goya', 'Legumes', '130g', 143, 7.5, 24, 2.5, 0.3, 6, 4, 0, 322, 46, 2.4, 1.2, 0, 0, true, true, 'excellent', '{}'),
('Brown Rice', 'Uncle Ben''s', 'Grains', '45g dry', 160, 4, 34, 1.5, 0, 2, 0, 0, 5, 20, 0.8, 0, 0, 0, true, true, 'excellent', '{}'),
('Peanut Butter Natural', 'Jif', 'Spreads', '32g', 190, 7, 8, 16, 3, 2, 3, 1, 140, 20, 0.6, 0, 0, 0, true, true, 'good', ARRAY['peanuts']),
('Banana', 'Fresh', 'Fruits', '1 medium (118g)', 105, 1.3, 27, 0.4, 0.1, 3.1, 14, 0, 1, 6, 0.3, 10, 4, 0, true, true, 'excellent', '{}'),
('Spinach Fresh', 'Organic', 'Vegetables', '100g', 23, 2.9, 3.6, 0.4, 0, 2.2, 0.4, 0, 79, 99, 2.7, 28, 469, 0, true, true, 'excellent', '{}'),
('Tofu Firm', 'Nasoya', 'Plant-Based Protein', '85g', 80, 9, 2, 4, 0.5, 1, 0, 0, 10, 200, 1.4, 0, 0, 0, true, true, 'excellent', ARRAY['soy']),
('Instant Noodles', 'Indomie', 'Processed Foods', '70g', 350, 7, 48, 14, 7, 2, 3, 0, 1500, 20, 1, 0, 0, 0, false, false, 'poor', ARRAY['wheat', 'gluten']),
('Cola Soda', 'Coca-Cola', 'Beverages', '330ml', 140, 0, 39, 0, 0, 0, 39, 39, 45, 0, 0, 0, 0, 0, true, true, 'poor', '{}'),
('Dark Chocolate 70%', 'Lindt', 'Snacks', '40g', 228, 3, 14, 18, 11, 4, 8, 5, 8, 24, 4.8, 0, 0, 0, true, true, 'moderate', ARRAY['dairy', 'soy']),
('Orange Juice Fresh', 'Tropicana', 'Beverages', '240ml', 110, 2, 26, 0, 0, 0.5, 22, 0, 0, 27, 0.4, 93, 25, 0, true, true, 'moderate', '{}'),
('Quinoa', 'Ancient Harvest', 'Grains', '45g dry', 160, 6, 28, 2.5, 0, 3, 0, 0, 10, 20, 2.8, 0, 0, 0, true, true, 'excellent', '{}'),
('Lentils Dried', 'Goya', 'Legumes', '50g dry', 170, 13, 29, 0.5, 0, 8, 1, 0, 5, 25, 3.5, 2, 2, 0, true, true, 'excellent', '{}'),
('Avocado', 'Fresh', 'Fruits', '1/2 medium (68g)', 114, 1.4, 6, 10.5, 1.5, 4.6, 0.5, 0, 5, 9, 0.4, 7, 5, 0, true, true, 'excellent', '{}'),
('Chia Seeds', 'Navitas', 'Seeds & Nuts', '28g', 137, 4.4, 12, 8.6, 0.9, 10.6, 0, 0, 5, 177, 2.2, 0, 0, 0, true, true, 'excellent', '{}'),
('Sweet Potato', 'Fresh', 'Vegetables', '1 medium (130g)', 103, 2.3, 24, 0.1, 0, 3.8, 7, 0, 41, 43, 0.8, 22, 1096, 0, true, true, 'excellent', '{}'),
('Tempeh', 'Lightlife', 'Plant-Based Protein', '85g', 160, 17, 9, 9, 2, 0, 0, 0, 15, 80, 2, 0, 0, 0, true, true, 'excellent', ARRAY['soy']);
