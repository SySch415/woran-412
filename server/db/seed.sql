INSERT INTO app_user (user_id, name, email, password, location) VALUES
(1, 'Ava Martinez', 'ava.martinez@email.com', '01234', 'Phoenix, AZ'),
(2, 'Liam Chen', 'liam.chen@email.com', '56789', 'Seattle, WA'),
(3, 'Sofia Patel', 'sofia.patel@email.com', 'abcde', 'Chicago, IL'),
(4, 'Noah Johnson', 'noah.johnson@email.com', 'abc12', 'Miami, FL');

INSERT INTO category (category_id, name, parent_category_id) VALUES
(1, 'General', NULL),
(2, 'Tops', NULL),
(3, 'Bottoms', NULL),
(4, 'Shoes', NULL),
(5, 'Outerwear', NULL),
(6, 'Accessories', NULL),
(7, 'T-Shirts', 2),
(8, 'Jeans', 3);

INSERT INTO tag (tag_id, label) VALUES
(1, 'summer'),
(2, 'winter'),
(3, 'casual'),
(4, 'formal'),
(5, 'waterproof');

INSERT INTO occasion (occasion_id, name, formality_level) VALUES
(1, 'Casual Outing', 'casual'),
(2, 'Job Interview', 'formal'),
(3, 'Wedding', 'formal'),
(4, 'Workout', 'athletic');

INSERT INTO clothing_item (item_id, owner_id, category_id, name, material, brand, size, image_url, price, date_added) VALUES
(1, 1, 7, 'White Crew Tee', 'Cotton', 'Uniqlo', 'M', 'https://placehold.co/400x400/png?text=White+Crew+Tee', 14.90, '2026-09-02'),
(2, 1, 3, 'Denim Shorts', 'Denim', 'Levi''s', '28', 'https://placehold.co/400x400/png?text=Denim+Shorts', 39.99, '2026-09-02'),
(3, 1, 4, 'Leather Sandals', 'Leather', NULL, '8', 'https://placehold.co/400x400/png?text=Leather+Sandals', 12.99, '2026-09-05'),
(4, 1, 6, 'Straw Sun Hat', 'Straw', NULL, NULL, 'https://placehold.co/400x400/png?text=Straw+Sun+Hat', 22.00, '2026-09-10'),
(5, 2, 2, 'Grey Wool Sweater', 'Wool', 'Everlane', 'L', 'https://placehold.co/400x400/png?text=Grey+Wool+Sweater', 98.00, '2026-09-12'),
(6, 2, 8, 'Dark Wash Jeans', 'Denim', 'Levi''s', '32', 'https://placehold.co/400x400/png?text=Dark+Wash+Jeans', 69.50, '2026-09-12'),
(7, 2, 4, 'Rain Boots', 'Rubber', 'Hunter', '10', 'https://placehold.co/400x400/png?text=Rain+Boots', 150.00, '2026-09-15'),
(8, 2, 5, 'Rain Jacket', 'Gore-Tex', 'Patagonia', 'L', 'https://placehold.co/400x400/png?text=Rain+Jacket', 179.00, '2026-09-15'),
(9, 3, 2, 'Silk Blouse', 'Silk', 'Ann Taylor', 'S', 'https://placehold.co/400x400/png?text=Silk+Blouse', 75.00, '2026-09-20'),
(10, 3, 3, 'Black Dress Pants', 'Polyester', 'Banana Republic', '4', 'https://placehold.co/400x400/png?text=Black+Dress+Pants', 79.00, '2026-09-20'),
(11, 3, 4, 'Black Heels', 'Leather', 'Sam Edelman', '7', 'https://placehold.co/400x400/png?text=Black+Heels', 110.00, '2026-09-22'),
(12, 3, 5, 'Wool Coat', 'Wool', 'J.Crew', 'S', 'https://placehold.co/400x400/png?text=Wool+Coat', 220.00, '2026-10-01'),
(13, 4, 7, 'Performance Tee', 'Polyester', 'Nike', 'L', 'https://placehold.co/400x400/png?text=Performance+Tee', 35.00, '2026-10-03'),
(14, 4, 3, 'Athletic Shorts', 'Polyester', 'Nike', 'L', 'https://placehold.co/400x400/png?text=Athletic+Shorts', 30.00, '2026-10-03'),
(15, 4, 4, 'Running Shoes', 'Mesh', 'Brooks', '11', 'https://placehold.co/400x400/png?text=Running+Shoes', 140.00, '2026-10-05'),
(16, 1, 2, 'Linen Button-Down', 'Linen', 'J.Crew', 'M', 'https://placehold.co/400x400/png?text=Linen+Button-Down', 59.50, '2026-10-08'),
(17, 1, 3, 'Beige Chinos', 'Cotton', 'Gap', '28', 'https://placehold.co/400x400/png?text=Beige+Chinos', 49.95, '2026-10-08'),
(18, 1, 4, 'Tan Loafers', 'Suede', 'Clarks', '8', 'https://placehold.co/400x400/png?text=Tan+Loafers', 95.00, '2026-10-09'),
(19, 1, 4, 'Trail Sneakers', 'Mesh', 'Hoka', '8', 'https://placehold.co/400x400/png?text=Trail+Sneakers', 135.00, '2026-10-11'),
(20, 2, 2, 'White Oxford Shirt', 'Cotton', 'Brooks Brothers', 'L', 'https://placehold.co/400x400/png?text=White+Oxford+Shirt', 89.00, '2026-10-12'),
(21, 2, 3, 'Grey Wool Trousers', 'Wool', 'Bonobos', '32', 'https://placehold.co/400x400/png?text=Grey+Wool+Trousers', 120.00, '2026-10-12'),
(22, 2, 4, 'Brown Dress Shoes', 'Leather', 'Allen Edmonds', '10', 'https://placehold.co/400x400/png?text=Brown+Dress+Shoes', 245.00, '2026-10-14'),
(23, 2, 5, 'Navy Blazer', 'Wool', 'J.Crew', 'L', 'https://placehold.co/400x400/png?text=Navy+Blazer', 198.00, '2026-10-14'),
(24, 2, 7, 'Long-Sleeve Running Top', 'Polyester', 'Nike', 'L', 'https://placehold.co/400x400/png?text=Long-Sleeve+Running+Top', 45.00, '2026-10-16'),
(25, 2, 3, 'Running Tights', 'Spandex', 'Nike', 'L', 'https://placehold.co/400x400/png?text=Running+Tights', 55.00, '2026-10-16'),
(26, 2, 4, 'Waterproof Trail Runners', 'Gore-Tex', 'Salomon', '10', 'https://placehold.co/400x400/png?text=Waterproof+Trail+Runners', 150.00, '2026-10-16'),
(27, 3, 2, 'Cream Knit Sweater', 'Wool', 'Madewell', 'S', 'https://placehold.co/400x400/png?text=Cream+Knit+Sweater', 88.00, '2026-10-18'),
(28, 3, 8, 'Straight-Leg Jeans', 'Denim', 'Madewell', '26', 'https://placehold.co/400x400/png?text=Straight-Leg+Jeans', 128.00, '2026-10-18'),
(29, 3, 4, 'White Sneakers', 'Leather', 'Veja', '7', 'https://placehold.co/400x400/png?text=White+Sneakers', 150.00, '2026-10-19'),
(30, 3, 2, 'Satin Wrap Top', 'Satin', 'Reformation', 'S', 'https://placehold.co/400x400/png?text=Satin+Wrap+Top', 98.00, '2026-10-21'),
(31, 3, 6, 'Gold Clutch', 'Leather', NULL, NULL, 'https://placehold.co/400x400/png?text=Gold+Clutch', 65.00, '2026-10-21'),
(32, 3, 7, 'Sports Tee', 'Polyester', 'Lululemon', 'S', 'https://placehold.co/400x400/png?text=Sports+Tee', 48.00, '2026-10-23'),
(33, 3, 3, 'Fleece-Lined Leggings', 'Nylon', 'Lululemon', 'S', 'https://placehold.co/400x400/png?text=Fleece-Lined+Leggings', 118.00, '2026-10-23'),
(34, 4, 2, 'White Linen Shirt', 'Linen', 'Uniqlo', 'L', 'https://placehold.co/400x400/png?text=White+Linen+Shirt', 39.90, '2026-10-24'),
(35, 4, 3, 'Navy Chinos', 'Cotton', 'Bonobos', '34', 'https://placehold.co/400x400/png?text=Navy+Chinos', 98.00, '2026-10-24'),
(36, 4, 4, 'Brown Loafers', 'Leather', 'Cole Haan', '11', 'https://placehold.co/400x400/png?text=Brown+Loafers', 150.00, '2026-10-25'),
(37, 4, 5, 'Light Linen Blazer', 'Linen', 'Banana Republic', 'L', 'https://placehold.co/400x400/png?text=Light+Linen+Blazer', 180.00, '2026-10-25'),
(38, 4, 7, 'Graphic Tee', 'Cotton', NULL, 'L', 'https://placehold.co/400x400/png?text=Graphic+Tee', 25.00, '2026-10-27'),
(39, 4, 3, 'Swim Trunks', 'Nylon', 'Patagonia', 'L', 'https://placehold.co/400x400/png?text=Swim+Trunks', 55.00, '2026-10-27'),
(40, 4, 4, 'Rubber Slides', 'Rubber', 'Adidas', '11', 'https://placehold.co/400x400/png?text=Rubber+Slides', 35.00, '2026-10-27'),
(41, 4, 6, 'Silver Watch', 'Steel', 'Seiko', NULL, 'https://placehold.co/400x400/png?text=Silver+Watch', 295.00, '2026-10-28');

INSERT INTO outfit (outfit_id, user_id, name, occasion_id, created_at) VALUES
(1, 1, 'Summer Day Out', 1, '2026-09-12'),
(2, 2, 'Rainy Day Casual', 1, '2026-09-18'),
(3, 3, 'Interview Ready', 2, '2026-10-02'),
(4, 4, 'Morning Run', 4, '2026-10-06'),
-- Every user has one outfit per occasion, so Generate finds a match for any occasion.
(5, 1, 'Office Interview', 2, '2026-10-10'),
(6, 1, 'Desert Wedding Guest', 3, '2026-10-10'),
(7, 1, 'Sunrise Hike', 4, '2026-10-12'),
(8, 2, 'Interview Sharp', 2, '2026-10-15'),
(9, 2, 'Winter Wedding', 3, '2026-10-15'),
(10, 2, 'Rainy Trail Run', 4, '2026-10-17'),
(11, 3, 'Weekend Brunch', 1, '2026-10-20'),
(12, 3, 'Evening Wedding', 3, '2026-10-22'),
(13, 3, 'Cold Morning Jog', 4, '2026-10-24'),
(14, 4, 'Beach Day', 1, '2026-10-28'),
(15, 4, 'Interview Ready', 2, '2026-10-29'),
(16, 4, 'Beach Wedding', 3, '2026-10-29');

INSERT INTO outfit_item (outfit_id, item_id, slot) VALUES
(1, 1, 'top'), (1, 2, 'bottom'), (1, 3, 'shoes'), (1, 4, 'accessory'),
(2, 5, 'top'), (2, 6, 'bottom'), (2, 7, 'shoes'), (2, 8, 'outerwear'),
(3, 9, 'top'), (3, 10, 'bottom'), (3, 11, 'shoes'), (3, 12, 'outerwear'),
(4, 13, 'top'), (4, 14, 'bottom'), (4, 15, 'shoes'),
(5, 16, 'top'), (5, 17, 'bottom'), (5, 18, 'shoes'),
(6, 16, 'top'), (6, 17, 'bottom'), (6, 18, 'shoes'), (6, 4, 'accessory'),
(7, 1, 'top'), (7, 2, 'bottom'), (7, 19, 'shoes'), (7, 4, 'accessory'),
(8, 20, 'top'), (8, 21, 'bottom'), (8, 22, 'shoes'),
(9, 20, 'top'), (9, 21, 'bottom'), (9, 22, 'shoes'), (9, 23, 'outerwear'),
(10, 24, 'top'), (10, 25, 'bottom'), (10, 26, 'shoes'), (10, 8, 'outerwear'),
(11, 27, 'top'), (11, 28, 'bottom'), (11, 29, 'shoes'), (11, 12, 'outerwear'),
(12, 30, 'top'), (12, 10, 'bottom'), (12, 11, 'shoes'), (12, 31, 'accessory'),
(13, 32, 'top'), (13, 33, 'bottom'), (13, 29, 'shoes'),
(14, 38, 'top'), (14, 39, 'bottom'), (14, 40, 'shoes'),
(15, 34, 'top'), (15, 35, 'bottom'), (15, 36, 'shoes'), (15, 37, 'outerwear'),
(16, 34, 'top'), (16, 35, 'bottom'), (16, 36, 'shoes'), (16, 41, 'accessory');

INSERT INTO item_tag (item_id, tag_id) VALUES
(1, 1), (1, 3), (2, 1), (4, 1), (5, 2), (7, 5), (8, 5), (9, 4), (10, 4), (12, 2), (13, 3),
(16, 1), (16, 4), (17, 1), (17, 4), (18, 4), (19, 3),
(20, 4), (21, 2), (21, 4), (22, 4), (23, 2), (23, 4), (24, 2), (25, 2), (26, 5),
(27, 2), (27, 3), (28, 3), (29, 3), (30, 4), (31, 4), (32, 3), (33, 2),
(34, 1), (34, 4), (35, 4), (36, 4), (37, 1), (37, 4), (38, 1), (38, 3), (39, 1), (40, 1), (40, 5), (41, 4);

INSERT INTO recommendation (recommendation_id, user_id, outfit_id, occasion_id, weather_context, compatibility_score) VALUES
(1, 1, 1, 1, 'Sunny, 104F', 92.50),
(2, 2, 2, 1, 'Light rain, 54F', 95.00),
(3, 3, 3, 2, 'Cold and windy, 38F', 88.75),
(4, 4, 4, 4, 'Humid, 86F', 90.00),
(5, 1, 1, 1, 'Hot, 110F', 71.25);

-- Move the auto-ID counters past the hand-typed IDs above.
SELECT setval(pg_get_serial_sequence('app_user', 'user_id'), (SELECT MAX(user_id) FROM app_user));
SELECT setval(pg_get_serial_sequence('clothing_item', 'item_id'), (SELECT MAX(item_id) FROM clothing_item));
SELECT setval(pg_get_serial_sequence('outfit', 'outfit_id'), (SELECT MAX(outfit_id) FROM outfit));
SELECT setval(pg_get_serial_sequence('recommendation', 'recommendation_id'), (SELECT MAX(recommendation_id) FROM recommendation));