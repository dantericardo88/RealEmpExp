-- ============================================================
-- Real Empanada — Seed Data
-- Populates the database with sample products, menu, and zones
-- ============================================================

-- ── Delivery Zones ───────────────────────────────────────────

insert into delivery_zones (id, name, postal_code_prefixes, delivery_fee_cents) values
  ('00000000-0000-0000-0000-000000000001', 'Toronto Core', array['M5', 'M4', 'M6'], 0),
  ('00000000-0000-0000-0000-000000000002', 'GTA East', array['M1', 'M2', 'M3'], 500),
  ('00000000-0000-0000-0000-000000000003', 'GTA West', array['M8', 'M9', 'L4', 'L5'], 500),
  ('00000000-0000-0000-0000-000000000004', 'Hamilton/Burlington', array['L7', 'L8', 'L9'], 799);

-- ── Products (Empanadas) ────────────────────────────────────

insert into products (name, slug, description, short_description, protein_type, spice_level, is_vegetarian, is_vegan, is_kid_friendly, allergens, tags, calories_per_serving, protein_grams, carbs_grams, fat_grams, price_cents) values
  ('Classic Beef', 'classic-beef', 'Our signature beef empanada with seasoned ground beef, onions, and green olives in a flaky golden crust.', 'Seasoned beef with olives in flaky crust', 'beef', 'mild', false, false, true, array['Gluten', 'Eggs'], array['signature', 'classic'], 320, 14, 28, 18, 300),
  ('Spicy Chicken', 'spicy-chicken', 'Tender shredded chicken with roasted peppers, chipotle, and melted cheese in a crispy shell.', 'Chipotle chicken with roasted peppers', 'chicken', 'hot', false, false, false, array['Gluten', 'Dairy', 'Eggs'], array['spicy', 'popular'], 290, 16, 26, 14, 300),
  ('Spinach & Cheese', 'spinach-cheese', 'Creamy blend of spinach, ricotta, mozzarella, and Parmesan with garlic and herbs.', 'Three-cheese spinach blend with herbs', 'vegetarian', 'mild', true, false, true, array['Gluten', 'Dairy', 'Eggs'], array['vegetarian', 'kid-friendly'], 280, 12, 24, 16, 300),
  ('Ham & Cheese', 'ham-cheese', 'Smoky Black Forest ham with melted Swiss and cheddar cheese. A comforting classic.', 'Black Forest ham with Swiss & cheddar', 'pork', 'mild', false, false, true, array['Gluten', 'Dairy', 'Eggs'], array['classic', 'kid-friendly'], 310, 15, 25, 17, 300),
  ('Pulled Pork BBQ', 'pulled-pork-bbq', 'Slow-roasted pulled pork in smoky BBQ sauce with caramelized onions.', 'Smoky BBQ pulled pork with caramelized onions', 'pork', 'medium', false, false, false, array['Gluten', 'Eggs'], array['bbq', 'hearty'], 340, 16, 30, 16, 350),
  ('Mushroom & Truffle', 'mushroom-truffle', 'Wild mushroom medley with truffle oil, thyme, and aged Gruyere cheese.', 'Wild mushrooms with truffle & Gruyere', 'vegetarian', 'mild', true, false, false, array['Gluten', 'Dairy', 'Eggs'], array['gourmet', 'vegetarian'], 260, 10, 22, 15, 400),
  ('Chicken Tikka', 'chicken-tikka', 'Tandoori-spiced chicken with yogurt, onions, cilantro, and a touch of mango chutney.', 'Tandoori chicken with mango chutney', 'chicken', 'medium', false, false, false, array['Gluten', 'Dairy', 'Eggs'], array['fusion', 'indian-inspired'], 300, 17, 27, 13, 350),
  ('Vegan Black Bean', 'vegan-black-bean', 'Hearty black beans with roasted corn, avocado crema, and smoky spices in a vegan crust.', 'Black beans, corn & avocado in vegan crust', 'vegan', 'medium', true, true, false, array['Gluten'], array['vegan', 'plant-based'], 250, 11, 32, 9, 350),
  ('Caprese', 'caprese', 'Fresh mozzarella, sun-dried tomatoes, basil pesto, and balsamic glaze.', 'Fresh mozzarella with basil pesto', 'vegetarian', 'mild', true, false, true, array['Gluten', 'Dairy', 'Eggs'], array['italian', 'vegetarian', 'kid-friendly'], 275, 11, 23, 16, 300),
  ('Chorizo & Potato', 'chorizo-potato', 'Spiced chorizo sausage with roasted potatoes, peppers, and smoked paprika.', 'Chorizo sausage with roasted potatoes', 'pork', 'hot', false, false, false, array['Gluten', 'Eggs'], array['spicy', 'hearty'], 350, 14, 30, 19, 350),
  ('Lemon Herb Chicken', 'lemon-herb-chicken', 'Grilled chicken breast with lemon, oregano, feta, and roasted red peppers.', 'Grilled chicken with lemon, feta & herbs', 'chicken', 'mild', false, false, true, array['Gluten', 'Dairy', 'Eggs'], array['fresh', 'light', 'kid-friendly'], 270, 18, 24, 11, 300),
  ('Empanada de Humita', 'humita', 'Sweet corn filling with béchamel, scallions, and a hint of nutmeg. Traditional Argentine style.', 'Sweet corn with béchamel, Argentine style', 'vegetarian', 'mild', true, false, true, array['Gluten', 'Dairy', 'Eggs'], array['traditional', 'argentine', 'sweet'], 290, 9, 34, 13, 300);

-- ── Menu Window (This Week) ─────────────────────────────────

insert into menu_windows (id, name, description, start_date, end_date, cutoff_at, status) values
  ('00000000-0000-0000-0000-100000000001', 'Week of March 17, 2026', 'Spring menu featuring new seasonal flavors', '2026-03-16', '2026-03-22', '2026-03-18 23:59:00-05', 'published');

-- ── Menu Items (all 12 products in this week's menu) ────────

insert into menu_items (menu_window_id, product_id, display_order, substitution_eligible)
select
  '00000000-0000-0000-0000-100000000001',
  p.id,
  row_number() over (order by p.created_at),
  true
from products p
where p.is_active = true;

-- ── Promotions ───────────────────────────────────────────────

insert into promotions (code, name, description, discount_type, discount_value, starts_at) values
  ('WELCOME20', 'Welcome 20% Off', '20% off your first delivery', 'percentage', 20, now()),
  ('FREEDELIVERY', 'Free Delivery', 'Free delivery on your next order', 'free_delivery', 0, now());
