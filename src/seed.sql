-- Active: 1772441944254@@127.0.0.1@5432@7-oy-imtihon
-- Kategoriyalar
INSERT INTO categories (name, emoji, is_active) VALUES
('Burgerlar', '🍔', true),
('Pizzalar', '🍕', true),
('Shawarma', '🌮', true),
('Gazaklar', '🍟', true),
('Ichimliklar', '🥤', true),
('Desertlar', '🍦', true);


INSERT INTO products (name, description, price, is_active, category_id) VALUES
('Classic Burger', 'Mol go''shti, salat, pomidor, sous', 35000, true, 1),
('Double Burger', 'Ikki qatlam go''sht, pishloq, sous', 55000, true, 1),
('Chicken Burger', 'Tovuq go''shti, salat, mayonez', 40000, true, 1),
('BBQ Burger', 'Go''sht, BBQ sous, piyoz halqalari', 45000, true, 1);

INSERT INTO products (name, description, price, is_active, category_id) VALUES
('Margarita', 'Pomidor sous, mozzarella, rayhon', 45000, true, 2),
('Pepperoni', 'Pepperoni, mozzarella, pomidor sous', 55000, true, 2),
('Hawai', 'Ananas, tovuq, mozzarella', 50000, true, 2),
('4 Cheese', 'To''rt xil pishloq', 60000, true, 2);


INSERT INTO products (name, description, price, is_active, category_id) VALUES
('Tovuq Shawarma', 'Tovuq, lavash, sabzavotlar, sous', 30000, true, 3),
('Go''sht Shawarma', 'Mol go''shti, lavash, sabzavotlar', 35000, true, 3),
('Katta Shawarma', 'Ikki xil go''sht, katta lavash', 50000, true, 3);


INSERT INTO products (name, description, price, is_active, category_id) VALUES
('Kartoshka Fri', 'Qovurilgan kartoshka, sous', 20000, true, 4),
('Nuggets (6 ta)', 'Tovuq nuggets, sous bilan', 25000, true, 4),
('Onion Rings', 'Piyoz halqalari, sous bilan', 22000, true, 4);


INSERT INTO products (name, description, price, is_active, category_id) VALUES
('Coca-Cola 0.5L', 'Sovuq Coca-Cola', 12000, true, 5),
('Pepsi 0.5L', 'Sovuq Pepsi', 12000, true, 5),
('Limonand', 'Uy limonadi', 15000, true, 5),
('Milkshake', 'Qaymoqli kokteil', 25000, true, 5);


INSERT INTO products (name, description, price, is_active, category_id) VALUES
('Donut', 'Shirinli donut', 15000, true, 6),
('Cheesecake', 'Tvorogli tort', 30000, true, 6),
('Ice Cream', '2 sharli muzqaymoq', 18000, true, 6);

DROP TABLE order_items;
DROP TABLE orders;

@Column({ nullable: true }) 
user_id: string;

DELETE FROM orders WHERE user_id IS NULL;


DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;

@Column({ nullable: true }) // <--- NOT NULL xatosini chetlab o'tish uchun
user_id: string;