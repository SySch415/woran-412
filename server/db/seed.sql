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
(15, 4, 4, 'Running Shoes', 'Mesh', 'Brooks', '11', 'https://placehold.co/400x400/png?text=Running+Shoes', 140.00, '2026-10-05');

INSERT INTO outfit (outfit_id, user_id, name, occasion_id, created_at) VALUES
(1, 1, 'Summer Day Out', 1, '2026-09-12'),
(2, 2, 'Rainy Day Casual', 1, '2026-09-18'),
(3, 3, 'Interview Ready', 2, '2026-10-02'),
(4, 4, 'Morning Run', 4, '2026-10-06');

INSERT INTO outfit_item (outfit_id, item_id, slot) VALUES
(1, 1, 'top'), (1, 2, 'bottom'), (1, 3, 'shoes'), (1, 4, 'accessory'),
(2, 5, 'top'), (2, 6, 'bottom'), (2, 7, 'shoes'), (2, 8, 'outerwear'),
(3, 9, 'top'), (3, 10, 'bottom'), (3, 11, 'shoes'), (3, 12, 'outerwear'),
(4, 13, 'top'), (4, 14, 'bottom'), (4, 15, 'shoes');

INSERT INTO item_tag (item_id, tag_id) VALUES
(1, 1), (1, 3), (2, 1), (4, 1), (5, 2), (7, 5), (8, 5), (9, 4), (10, 4), (12, 2), (13, 3);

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