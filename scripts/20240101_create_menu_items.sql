-- Create menu_items table
CREATE TABLE IF NOT EXISTS menu_items (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  price TEXT NOT NULL,
  serving_size TEXT,
  calories TEXT,
  tags TEXT[] DEFAULT '{}',
  image TEXT,
  in_stock BOOLEAN DEFAULT true,
  order_link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Allow public read access" ON menu_items
  FOR SELECT USING (true);

-- Seed data
INSERT INTO menu_items (name, category, description, price, serving_size, calories, tags, image, in_stock, order_link)
VALUES 
  ('Hearty Lentil Stew', 'stews', 'Rich and warming lentil stew with vegetables, herbs, and spices. Packed with protein and fiber.', '₵12.99', '2-3 servings', '380 kcal', ARRAY['High Protein', 'Gluten-Free'], '/lentil-stew-bowl.jpg', true, 'https://paystack.shop/testshop777?product=product-1-dfilth'),
  ('Chickpea & Spinach Curry', 'stews', 'Creamy coconut curry with chickpeas, spinach, and aromatic spices. Served with brown rice.', '₵13.99', '2-3 servings', '420 kcal', ARRAY['High Fiber', 'Vegan'], '/chickpea-curry.jpg', true, 'https://order.vitavege.com/chickpea-curry'),
  ('Garden Vegetable Soup', 'soups', 'Light and nutritious soup with seasonal vegetables, herbs, and vegetable broth.', '₵9.99', '2 servings', '180 kcal', ARRAY['Low Calorie', 'Gluten-Free'], '/vegetable-soup.png', true, 'https://order.vitavege.com/vegetable-soup'),
  ('Creamy Tomato Basil Soup', 'soups', 'Smooth tomato soup with fresh basil, cashew cream, and a hint of garlic.', '₵10.99', '2 servings', '220 kcal', ARRAY['Comfort Food', 'Vegan'], '/tomato-basil-soup.jpg', true, 'https://order.vitavege.com/tomato-soup'),
  ('Eba (Cassava Fufu)', 'dinner', 'Traditional cassava swallow, perfectly smooth and ready to pair with your favorite soup or stew.', '₵5.99', '1-2 servings', '330 kcal', ARRAY['Gluten-Free', 'Traditional'], '/eba-fufu.jpg', true, 'https://order.vitavege.com/eba'),
  ('Pounded Yam', 'swallow', 'Smooth and stretchy pounded yam, a classic Nigerian swallow perfect with any soup.', '₵6.99', '1-2 servings', '350 kcal', ARRAY['High Energy', 'Traditional'], '/pounded-yam.jpg', true, 'https://order.vitavege.com/pounded-yam'),
  ('Amala (Yam Flour)', 'swallow', 'Dark, nutritious yam flour swallow with a distinctive taste and smooth texture.', '₵6.49', '1-2 servings', '320 kcal', ARRAY['High Fiber', 'Traditional'], '/lentil-stew-bowl.jpg', true, 'https://order.vitavege.com/amala'),
  ('Mushroom & Barley Stew', 'stews', 'Hearty stew with mixed mushrooms, pearl barley, and root vegetables in a savory broth.', '₵14.99', '2-3 servings', '340 kcal', ARRAY['High Fiber', 'Comfort Food'], '/mushroom-barley-stew.jpg', true, 'https://order.vitavege.com/mushroom-stew'),
  ('Miso Ramen Soup', 'soups', 'Japanese-inspired ramen with miso broth, tofu, vegetables, and buckwheat noodles.', '₵15.99', '2 servings', '450 kcal', ARRAY['High Protein', 'Asian Fusion'], '/miso-ramen.png', false, 'https://order.vitavege.com/miso-ramen'),
  ('Coming Soon', 'future', 'More delicious plant-based options are coming! Stay tuned for exciting new additions to our menu.', 'TBA', 'TBA', 'TBA', ARRAY['Coming Soon'], '/food-preparation-kitchen.jpg', false, '#');
