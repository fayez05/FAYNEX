-- New products for a store that already has data. An empty database gets
-- them from the seed, because it has no categories yet. A product that
-- exists, or that has no category anymore, is left out.

UPDATE "Product" SET "modelGroup" = 'iPhone 17', "modelName" = 'Pro Max', "translations" = jsonb_set("translations", '{ar,modelName}', '"برو ماكس"'::jsonb) WHERE "id" = 'iphone-17-pro-max' AND "modelGroup" = '' AND "translations" ? 'ar';
UPDATE "Product" SET "modelGroup" = 'Galaxy S26', "modelName" = 'S26', "translations" = jsonb_set("translations", '{ar,modelName}', '"S26"'::jsonb) WHERE "id" = 'samsung-galaxy-s26' AND "modelGroup" = '' AND "translations" ? 'ar';
UPDATE "Product" SET "modelGroup" = 'Apple Watch', "modelName" = 'Ultra', "translations" = jsonb_set("translations", '{ar,modelName}', '"ألترا"'::jsonb) WHERE "id" = 'apple-watch-ultra' AND "modelGroup" = '' AND "translations" ? 'ar';

-- iPhone 17e
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'iphone-17e', 'iPhone 17e', 'The most affordable iPhone of the family, with the fast A19 chip, a 48MP camera, and MagSafe charging.', 'smartphones', 'Apple', 'iPhone 17', 'iPhone 17e', 'SKU-1009', 549, 48, 'Active'::"ProductStatus", 'iphone-17e-black.svg', ARRAY['A19 Chip', '48MP Camera', 'MagSafe Charging', 'Face ID & 5G'], '{"ar":{"name":"آيفون 17 إي","modelName":"آيفون 17 إي","description":"الآيفون الأوفر في العائلة، مع شريحة A19 السريعة وكاميرا 48 ميجابكسل وشحن ماج سيف.","features":["شريحة A19","كاميرا 48 ميجابكسل","شحن ماج سيف","بصمة الوجه وشبكة الجيل الخامس"],"words":{"Black":"أسود","White":"أبيض","Pink":"وردي","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","8GB":"8 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","Apple A19":"أبل A19","6.1-inch Super Retina XDR, 60Hz":"سوبر ريتنا إكس دي آر 6.1 بوصة، 60 هرتز","Single 48MP":"كاميرا واحدة بدقة 48 ميجابكسل","Up to 26 hours of video":"حتى 26 ساعة من الفيديو"}}}'::jsonb, '[{"name":"Processor","value":"Apple A19"},{"name":"Memory","value":"8GB"},{"name":"Screen","value":"6.1-inch Super Retina XDR, 60Hz"},{"name":"Camera","value":"Single 48MP"},{"name":"Battery","value":"Up to 26 hours of video"}]'::jsonb, '[{"name":"Black","image":"iphone-17e-black.svg"},{"name":"White","image":"iphone-17e-white.svg"},{"name":"Pink","image":"iphone-17e-pink.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-02T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '256GB', 549::decimal, 549::decimal, 8),
    ('Black', '512GB', 729::decimal, 729::decimal, 8),
    ('White', '256GB', 549::decimal, 549::decimal, 8),
    ('White', '512GB', 729::decimal, 729::decimal, 8),
    ('Pink', '256GB', 549::decimal, 549::decimal, 8),
    ('Pink', '512GB', 729::decimal, 729::decimal, 8)
) AS "v";

-- iPhone 17
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'iphone-17', 'iPhone 17', 'iPhone 17 brings a bigger and smoother 120Hz display, the A19 chip, and two 48MP cameras for sharp photos every day.', 'smartphones', 'Apple', 'iPhone 17', 'iPhone 17', 'SKU-1010', 729, 80, 'Active'::"ProductStatus", 'iphone-17-blue.svg', ARRAY['A19 Chip', '120Hz Display', 'Two 48MP Cameras', '18MP Front Camera'], '{"ar":{"name":"آيفون 17","modelName":"آيفون 17","description":"يقدم آيفون 17 شاشة أكبر وأكثر سلاسة بمعدل 120 هرتز، وشريحة A19، وكاميرتين بدقة 48 ميجابكسل لصور واضحة كل يوم.","features":["شريحة A19","شاشة 120 هرتز","كاميرتان بدقة 48 ميجابكسل","كاميرا أمامية 18 ميجابكسل"],"words":{"Blue":"أزرق","Black":"أسود","White":"أبيض","Green":"أخضر","Purple":"بنفسجي","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","8GB":"8 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","Apple A19":"أبل A19","6.3-inch Super Retina XDR, 120Hz":"سوبر ريتنا إكس دي آر 6.3 بوصة، 120 هرتز","Dual 48MP":"مزدوجة بدقة 48 ميجابكسل","Up to 30 hours of video":"حتى 30 ساعة من الفيديو"}}}'::jsonb, '[{"name":"Processor","value":"Apple A19"},{"name":"Memory","value":"8GB"},{"name":"Screen","value":"6.3-inch Super Retina XDR, 120Hz"},{"name":"Camera","value":"Dual 48MP"},{"name":"Battery","value":"Up to 30 hours of video"}]'::jsonb, '[{"name":"Blue","image":"iphone-17-blue.svg"},{"name":"Black","image":"iphone-17-black.svg"},{"name":"White","image":"iphone-17-white.svg"},{"name":"Green","image":"iphone-17-green.svg"},{"name":"Purple","image":"iphone-17-purple.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-03T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Blue', '256GB', 729::decimal, 729::decimal, 8),
    ('Blue', '512GB', 899::decimal, 899::decimal, 8),
    ('Black', '256GB', 729::decimal, 729::decimal, 8),
    ('Black', '512GB', 899::decimal, 899::decimal, 8),
    ('White', '256GB', 729::decimal, 729::decimal, 8),
    ('White', '512GB', 899::decimal, 899::decimal, 8),
    ('Green', '256GB', 729::decimal, 729::decimal, 8),
    ('Green', '512GB', 899::decimal, 899::decimal, 8),
    ('Purple', '256GB', 729::decimal, 729::decimal, 8),
    ('Purple', '512GB', 899::decimal, 899::decimal, 8)
) AS "v";

-- iPhone Air
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'iphone-air', 'iPhone Air', 'The thinnest iPhone ever, only 5.6mm, with a strong titanium frame and the performance of the A19 Pro chip.', 'smartphones', 'Apple', 'iPhone 17', 'Air', 'SKU-1011', 909, 96, 'Active'::"ProductStatus", 'iphone-air-blue.svg', ARRAY['Only 5.6mm Thin', 'A19 Pro Chip', 'Titanium Frame', '6.5-inch 120Hz Display'], '{"ar":{"name":"آيفون إير","modelName":"إير","description":"أنحف آيفون على الإطلاق بسماكة 5.6 ملم فقط، مع إطار متين من التيتانيوم وأداء شريحة A19 برو.","features":["سماكة 5.6 ملم فقط","شريحة A19 برو","إطار من التيتانيوم","شاشة 6.5 بوصة 120 هرتز"],"words":{"Blue":"أزرق","Gold":"ذهبي","White":"أبيض","Black":"أسود","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Memory":"الذاكرة","12GB":"12 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","Apple A19 Pro":"أبل A19 برو","6.5-inch Super Retina XDR, 120Hz":"سوبر ريتنا إكس دي آر 6.5 بوصة، 120 هرتز","Single 48MP":"كاميرا واحدة بدقة 48 ميجابكسل","Up to 27 hours of video":"حتى 27 ساعة من الفيديو"}}}'::jsonb, '[{"name":"Processor","value":"Apple A19 Pro"},{"name":"Memory","value":"12GB"},{"name":"Screen","value":"6.5-inch Super Retina XDR, 120Hz"},{"name":"Camera","value":"Single 48MP"},{"name":"Battery","value":"Up to 27 hours of video"}]'::jsonb, '[{"name":"Blue","image":"iphone-air-blue.svg"},{"name":"Gold","image":"iphone-air-gold.svg"},{"name":"White","image":"iphone-air-white.svg"},{"name":"Black","image":"iphone-air-black.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-04T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Blue', '256GB', 909::decimal, 909::decimal, 8),
    ('Blue', '512GB', 1099::decimal, 1099::decimal, 8),
    ('Blue', '1TB', 1279::decimal, 1279::decimal, 8),
    ('Gold', '256GB', 909::decimal, 909::decimal, 8),
    ('Gold', '512GB', 1099::decimal, 1099::decimal, 8),
    ('Gold', '1TB', 1279::decimal, 1279::decimal, 8),
    ('White', '256GB', 909::decimal, 909::decimal, 8),
    ('White', '512GB', 1099::decimal, 1099::decimal, 8),
    ('White', '1TB', 1279::decimal, 1279::decimal, 8),
    ('Black', '256GB', 909::decimal, 909::decimal, 8),
    ('Black', '512GB', 1099::decimal, 1099::decimal, 8),
    ('Black', '1TB', 1279::decimal, 1279::decimal, 8)
) AS "v";

-- iPhone 17 Pro
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'iphone-17-pro', 'iPhone 17 Pro', 'All the power of the Pro family in a smaller size, with the A19 Pro chip, three 48MP cameras, and a cooler aluminum body.', 'smartphones', 'Apple', 'iPhone 17', 'Pro', 'SKU-1012', 999, 72, 'Active'::"ProductStatus", 'iphone-17-pro-orange.svg', ARRAY['A19 Pro Chip', 'Three 48MP Cameras', 'Up to 8x Zoom', 'Aluminum Body'], '{"ar":{"name":"آيفون 17 برو","modelName":"برو","description":"كل قوة عائلة برو بحجم أصغر، مع شريحة A19 برو وثلاث كاميرات بدقة 48 ميجابكسل وهيكل ألمنيوم أبرد.","features":["شريحة A19 برو","ثلاث كاميرات بدقة 48 ميجابكسل","تقريب حتى 8 مرات","هيكل من الألمنيوم"],"words":{"Orange":"برتقالي","Blue":"أزرق","Silver":"فضي","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Memory":"الذاكرة","12GB":"12 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","Apple A19 Pro":"أبل A19 برو","6.3-inch Super Retina XDR, 120Hz":"سوبر ريتنا إكس دي آر 6.3 بوصة، 120 هرتز","Triple 48MP":"ثلاثية بدقة 48 ميجابكسل","Up to 33 hours of video":"حتى 33 ساعة من الفيديو"}}}'::jsonb, '[{"name":"Processor","value":"Apple A19 Pro"},{"name":"Memory","value":"12GB"},{"name":"Screen","value":"6.3-inch Super Retina XDR, 120Hz"},{"name":"Camera","value":"Triple 48MP"},{"name":"Battery","value":"Up to 33 hours of video"}]'::jsonb, '[{"name":"Orange","image":"iphone-17-pro-orange.svg"},{"name":"Blue","image":"iphone-17-pro-blue.svg"},{"name":"Silver","image":"iphone-17-pro-silver.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-05T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Orange', '256GB', 999::decimal, 999::decimal, 8),
    ('Orange', '512GB', 1199::decimal, 1199::decimal, 8),
    ('Orange', '1TB', 1399::decimal, 1399::decimal, 8),
    ('Blue', '256GB', 999::decimal, 999::decimal, 8),
    ('Blue', '512GB', 1199::decimal, 1199::decimal, 8),
    ('Blue', '1TB', 1399::decimal, 1399::decimal, 8),
    ('Silver', '256GB', 999::decimal, 999::decimal, 8),
    ('Silver', '512GB', 1199::decimal, 1199::decimal, 8),
    ('Silver', '1TB', 1399::decimal, 1399::decimal, 8)
) AS "v";

-- Samsung Galaxy S26+
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-s26-plus', 'Samsung Galaxy S26+', 'The bigger Galaxy S26, with a 6.7-inch display, fast charging, and a battery made for long days.', 'smartphones', 'Samsung', 'Galaxy S26', 'S26+', 'SKU-1013', 859, 64, 'Active'::"ProductStatus", 'samsung-galaxy-s26-plus-blue.svg', ARRAY['6.7-inch AMOLED Display', 'Triple Camera', '45W Fast Charging', 'Galaxy AI'], '{"ar":{"name":"سامسونج جالكسي S26 بلس","modelName":"S26 بلس","description":"جالكسي S26 بحجم أكبر، مع شاشة 6.7 بوصة وشحن سريع وبطارية ليوم طويل.","features":["شاشة أموليد 6.7 بوصة","كاميرا ثلاثية","شحن سريع 45 واط","ذكاء جالكسي الاصطناعي"],"words":{"Blue":"أزرق","Black":"أسود","White":"أبيض","Purple":"بنفسجي","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Memory":"الذاكرة","12GB":"12 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","4900mAh":"4900 مللي أمبير","6.7-inch AMOLED, 120Hz":"أموليد 6.7 بوصة، 120 هرتز","Triple 50MP":"ثلاثية بدقة 50 ميجابكسل"}}}'::jsonb, '[{"name":"Memory","value":"12GB"},{"name":"Screen","value":"6.7-inch AMOLED, 120Hz"},{"name":"Camera","value":"Triple 50MP"},{"name":"Battery","value":"4900mAh"}]'::jsonb, '[{"name":"Blue","image":"samsung-galaxy-s26-plus-blue.svg"},{"name":"Black","image":"samsung-galaxy-s26-plus-black.svg"},{"name":"White","image":"samsung-galaxy-s26-plus-white.svg"},{"name":"Purple","image":"samsung-galaxy-s26-plus-purple.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-06T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Blue', '256GB', 859::decimal, 859::decimal, 8),
    ('Blue', '512GB', 999::decimal, 999::decimal, 8),
    ('Black', '256GB', 859::decimal, 859::decimal, 8),
    ('Black', '512GB', 999::decimal, 999::decimal, 8),
    ('White', '256GB', 859::decimal, 859::decimal, 8),
    ('White', '512GB', 999::decimal, 999::decimal, 8),
    ('Purple', '256GB', 859::decimal, 859::decimal, 8),
    ('Purple', '512GB', 999::decimal, 999::decimal, 8)
) AS "v";

-- Samsung Galaxy S26 Ultra
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-s26-ultra', 'Samsung Galaxy S26 Ultra', 'The strongest Galaxy, with a 200MP camera, the S Pen inside, and a privacy display that hides your screen from others.', 'smartphones', 'Samsung', 'Galaxy S26', 'S26 Ultra', 'SKU-1014', 1019, 96, 'Active'::"ProductStatus", 'samsung-galaxy-s26-ultra-purple.svg', ARRAY['200MP Main Camera', 'S Pen Included', 'Privacy Display', '60W Fast Charging'], '{"ar":{"name":"سامسونج جالكسي S26 ألترا","modelName":"S26 ألترا","description":"أقوى جالكسي، مع كاميرا 200 ميجابكسل وقلم إس بن داخل الهاتف وشاشة خصوصية تخفي محتواها عن الآخرين.","features":["كاميرا رئيسية 200 ميجابكسل","قلم إس بن مرفق","شاشة الخصوصية","شحن سريع 60 واط"],"words":{"Purple":"بنفسجي","Black":"أسود","White":"أبيض","Blue":"أزرق","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Memory":"الذاكرة","12GB":"12 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","5000mAh":"5000 مللي أمبير","6.9-inch AMOLED, 120Hz":"أموليد 6.9 بوصة، 120 هرتز","Quad 200MP":"رباعية بدقة 200 ميجابكسل"}}}'::jsonb, '[{"name":"Memory","value":"12GB"},{"name":"Screen","value":"6.9-inch AMOLED, 120Hz"},{"name":"Camera","value":"Quad 200MP"},{"name":"Battery","value":"5000mAh"}]'::jsonb, '[{"name":"Purple","image":"samsung-galaxy-s26-ultra-purple.svg"},{"name":"Black","image":"samsung-galaxy-s26-ultra-black.svg"},{"name":"White","image":"samsung-galaxy-s26-ultra-white.svg"},{"name":"Blue","image":"samsung-galaxy-s26-ultra-blue.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-07T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Purple', '256GB', 1019::decimal, 1019::decimal, 8),
    ('Purple', '512GB', 1179::decimal, 1179::decimal, 8),
    ('Purple', '1TB', 1399::decimal, 1399::decimal, 8),
    ('Black', '256GB', 1019::decimal, 1019::decimal, 8),
    ('Black', '512GB', 1179::decimal, 1179::decimal, 8),
    ('Black', '1TB', 1399::decimal, 1399::decimal, 8),
    ('White', '256GB', 1019::decimal, 1019::decimal, 8),
    ('White', '512GB', 1179::decimal, 1179::decimal, 8),
    ('White', '1TB', 1399::decimal, 1399::decimal, 8),
    ('Blue', '256GB', 1019::decimal, 1019::decimal, 8),
    ('Blue', '512GB', 1179::decimal, 1179::decimal, 8),
    ('Blue', '1TB', 1399::decimal, 1399::decimal, 8)
) AS "v";

-- Samsung Galaxy A56
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-a56', 'Samsung Galaxy A56', 'A smart choice for the price, with a bright 6.7-inch display, a metal frame, and six years of updates.', 'smartphones', 'Samsung', '', '', 'SKU-1015', 369, 70, 'Active'::"ProductStatus", 'samsung-galaxy-a56-gray.svg', ARRAY['6.7-inch 120Hz Display', '50MP Camera', '45W Fast Charging', 'Six Years of Updates'], '{"ar":{"name":"سامسونج جالكسي A56","description":"خيار ذكي مقابل سعره، مع شاشة ساطعة 6.7 بوصة وإطار معدني وست سنوات من التحديثات.","features":["شاشة 6.7 بوصة 120 هرتز","كاميرا 50 ميجابكسل","شحن سريع 45 واط","ست سنوات من التحديثات"],"words":{"Gray":"رمادي","Pink":"وردي","Green":"أخضر","Storage":"سعة التخزين","128GB":"128 جيجابايت","256GB":"256 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","8GB":"8 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","5000mAh":"5000 مللي أمبير","Exynos 1580":"إكسينوس 1580","6.7-inch AMOLED, 120Hz":"أموليد 6.7 بوصة، 120 هرتز","Triple 50MP":"ثلاثية بدقة 50 ميجابكسل"}}}'::jsonb, '[{"name":"Processor","value":"Exynos 1580"},{"name":"Memory","value":"8GB"},{"name":"Screen","value":"6.7-inch AMOLED, 120Hz"},{"name":"Camera","value":"Triple 50MP"},{"name":"Battery","value":"5000mAh"}]'::jsonb, '[{"name":"Gray","image":"samsung-galaxy-a56-gray.svg"},{"name":"Pink","image":"samsung-galaxy-a56-pink.svg"},{"name":"Green","image":"samsung-galaxy-a56-green.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-08T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Gray', '128GB', 369::decimal, 369::decimal, 12),
    ('Gray', '256GB', 409::decimal, 409::decimal, 12),
    ('Pink', '128GB', 369::decimal, 369::decimal, 12),
    ('Pink', '256GB', 409::decimal, 409::decimal, 12),
    ('Green', '128GB', 369::decimal, 369::decimal, 11),
    ('Green', '256GB', 409::decimal, 409::decimal, 11)
) AS "v";

-- Google Pixel 10
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'google-pixel-10', 'Google Pixel 10', 'Clean Android, the helpful tools of Google, and for the first time a telephoto camera in the regular Pixel.', 'smartphones', 'Google', 'Pixel 10', 'Pixel 10', 'SKU-1016', 629, 48, 'Active'::"ProductStatus", 'google-pixel-10-blue.svg', ARRAY['Tensor G5 Chip', '5x Telephoto Camera', 'Magnetic Charging', 'Seven Years of Updates'], '{"ar":{"name":"جوجل بكسل 10","modelName":"بكسل 10","description":"أندرويد نظيف وأدوات جوجل المفيدة، ولأول مرة كاميرا تقريب في بكسل العادي.","features":["شريحة تنسور G5","كاميرا تقريب 5 مرات","شحن مغناطيسي","سبع سنوات من التحديثات"],"words":{"Blue":"أزرق","Black":"أسود","Gray":"رمادي","Storage":"سعة التخزين","128GB":"128 جيجابايت","256GB":"256 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","12GB":"12 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","4970mAh":"4970 مللي أمبير","Google Tensor G5":"جوجل تنسور G5","6.3-inch OLED, 120Hz":"أوليد 6.3 بوصة، 120 هرتز","Triple 48MP":"ثلاثية بدقة 48 ميجابكسل"}}}'::jsonb, '[{"name":"Processor","value":"Google Tensor G5"},{"name":"Memory","value":"12GB"},{"name":"Screen","value":"6.3-inch OLED, 120Hz"},{"name":"Camera","value":"Triple 48MP"},{"name":"Battery","value":"4970mAh"}]'::jsonb, '[{"name":"Blue","image":"google-pixel-10-blue.svg"},{"name":"Black","image":"google-pixel-10-black.svg"},{"name":"Gray","image":"google-pixel-10-gray.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-09T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Blue', '128GB', 629::decimal, 629::decimal, 8),
    ('Blue', '256GB', 709::decimal, 709::decimal, 8),
    ('Black', '128GB', 629::decimal, 629::decimal, 8),
    ('Black', '256GB', 709::decimal, 709::decimal, 8),
    ('Gray', '128GB', 629::decimal, 629::decimal, 8),
    ('Gray', '256GB', 709::decimal, 709::decimal, 8)
) AS "v";

-- Google Pixel 10 Pro
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'google-pixel-10-pro', 'Google Pixel 10 Pro', 'The camera phone of Google, with three pro cameras, up to 100x zoom, and photos that look natural.', 'smartphones', 'Google', 'Pixel 10', 'Pro', 'SKU-1017', 789, 96, 'Active'::"ProductStatus", 'google-pixel-10-pro-green.svg', ARRAY['Tensor G5 Chip', 'Three Pro Cameras', 'Up to 100x Zoom', '16GB of Memory'], '{"ar":{"name":"جوجل بكسل 10 برو","modelName":"برو","description":"هاتف التصوير من جوجل، مع ثلاث كاميرات احترافية وتقريب حتى 100 مرة وصور تبدو طبيعية.","features":["شريحة تنسور G5","ثلاث كاميرات احترافية","تقريب حتى 100 مرة","ذاكرة 16 جيجابايت"],"words":{"Green":"أخضر","Gray":"رمادي","Black":"أسود","White":"أبيض","Storage":"سعة التخزين","128GB":"128 جيجابايت","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","16GB":"16 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","4870mAh":"4870 مللي أمبير","Google Tensor G5":"جوجل تنسور G5","6.3-inch OLED, 120Hz":"أوليد 6.3 بوصة، 120 هرتز","Triple 50MP":"ثلاثية بدقة 50 ميجابكسل"}}}'::jsonb, '[{"name":"Processor","value":"Google Tensor G5"},{"name":"Memory","value":"16GB"},{"name":"Screen","value":"6.3-inch OLED, 120Hz"},{"name":"Camera","value":"Triple 50MP"},{"name":"Battery","value":"4870mAh"}]'::jsonb, '[{"name":"Green","image":"google-pixel-10-pro-green.svg"},{"name":"Gray","image":"google-pixel-10-pro-gray.svg"},{"name":"Black","image":"google-pixel-10-pro-black.svg"},{"name":"White","image":"google-pixel-10-pro-white.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-10T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Green', '128GB', 789::decimal, 789::decimal, 8),
    ('Green', '256GB', 869::decimal, 869::decimal, 8),
    ('Green', '512GB', 959::decimal, 959::decimal, 8),
    ('Gray', '128GB', 789::decimal, 789::decimal, 8),
    ('Gray', '256GB', 869::decimal, 869::decimal, 8),
    ('Gray', '512GB', 959::decimal, 959::decimal, 8),
    ('Black', '128GB', 789::decimal, 789::decimal, 8),
    ('Black', '256GB', 869::decimal, 869::decimal, 8),
    ('Black', '512GB', 959::decimal, 959::decimal, 8),
    ('White', '128GB', 789::decimal, 789::decimal, 8),
    ('White', '256GB', 869::decimal, 869::decimal, 8),
    ('White', '512GB', 959::decimal, 959::decimal, 8)
) AS "v";

-- Xiaomi 15T Pro
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'xiaomi-15t-pro', 'Xiaomi 15T Pro', 'A big and very smooth 144Hz display, cameras made with Leica, and charging that fills the battery in minutes.', 'smartphones', 'Xiaomi', '', '', 'SKU-1018', 549, 48, 'Active'::"ProductStatus", 'xiaomi-15t-pro-black.svg', ARRAY['144Hz Display', 'Leica Cameras', '90W Fast Charging', 'Wireless Charging'], '{"ar":{"name":"شاومي 15T برو","description":"شاشة كبيرة وسلسة جدًا بمعدل 144 هرتز، وكاميرات بالتعاون مع لايكا، وشحن يملأ البطارية خلال دقائق.","features":["شاشة 144 هرتز","كاميرات لايكا","شحن سريع 90 واط","شحن لاسلكي"],"words":{"Black":"أسود","Gray":"رمادي","Gold":"ذهبي","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","12GB":"12 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","5500mAh":"5500 مللي أمبير","Dimensity 9400+":"دايمنستي +9400","6.83-inch AMOLED, 144Hz":"أموليد 6.83 بوصة، 144 هرتز","Triple 50MP":"ثلاثية بدقة 50 ميجابكسل"}}}'::jsonb, '[{"name":"Processor","value":"Dimensity 9400+"},{"name":"Memory","value":"12GB"},{"name":"Screen","value":"6.83-inch AMOLED, 144Hz"},{"name":"Camera","value":"Triple 50MP"},{"name":"Battery","value":"5500mAh"}]'::jsonb, '[{"name":"Black","image":"xiaomi-15t-pro-black.svg"},{"name":"Gray","image":"xiaomi-15t-pro-gray.svg"},{"name":"Gold","image":"xiaomi-15t-pro-gold.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-11T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '256GB', 549::decimal, 549::decimal, 8),
    ('Black', '512GB', 599::decimal, 599::decimal, 8),
    ('Gray', '256GB', 549::decimal, 549::decimal, 8),
    ('Gray', '512GB', 599::decimal, 599::decimal, 8),
    ('Gold', '256GB', 549::decimal, 549::decimal, 8),
    ('Gold', '512GB', 599::decimal, 599::decimal, 8)
) AS "v";

-- Redmi Note 14 Pro 5G
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'redmi-note-14-pro', 'Redmi Note 14 Pro 5G', 'A 200MP camera, a curved AMOLED display, and a strong body, for a price that fits every budget.', 'smartphones', 'Xiaomi', '', '', 'SKU-1019', 219, 80, 'Active'::"ProductStatus", 'redmi-note-14-pro-black.svg', ARRAY['200MP Camera', '120Hz AMOLED Display', 'Water & Dust Resistant', '45W Fast Charging'], '{"ar":{"name":"ريدمي نوت 14 برو الجيل الخامس","description":"كاميرا 200 ميجابكسل وشاشة أموليد منحنية وهيكل متين، بسعر يناسب كل ميزانية.","features":["كاميرا 200 ميجابكسل","شاشة أموليد 120 هرتز","مقاوم للماء والغبار","شحن سريع 45 واط"],"words":{"Black":"أسود","Green":"أخضر","Purple":"بنفسجي","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","8GB":"8 جيجابايت","Screen":"الشاشة","Camera":"الكاميرا","Battery":"البطارية","5110mAh":"5110 مللي أمبير","Dimensity 7300":"دايمنستي 7300","6.67-inch AMOLED, 120Hz":"أموليد 6.67 بوصة، 120 هرتز","Triple 200MP":"ثلاثية بدقة 200 ميجابكسل"}}}'::jsonb, '[{"name":"Processor","value":"Dimensity 7300"},{"name":"Memory","value":"8GB"},{"name":"Screen","value":"6.67-inch AMOLED, 120Hz"},{"name":"Camera","value":"Triple 200MP"},{"name":"Battery","value":"5110mAh"}]'::jsonb, '[{"name":"Black","image":"redmi-note-14-pro-black.svg"},{"name":"Green","image":"redmi-note-14-pro-green.svg"},{"name":"Purple","image":"redmi-note-14-pro-purple.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-12T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smartphones')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '256GB', 219::decimal, 219::decimal, 14),
    ('Black', '512GB', 259::decimal, 259::decimal, 14),
    ('Green', '256GB', 219::decimal, 219::decimal, 13),
    ('Green', '512GB', 259::decimal, 259::decimal, 13),
    ('Purple', '256GB', 219::decimal, 219::decimal, 13),
    ('Purple', '512GB', 259::decimal, 259::decimal, 13)
) AS "v";

-- MacBook Neo
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'macbook-neo', 'MacBook Neo', 'The most affordable MacBook, light and silent, for study, browsing, and everyday work.', 'laptops', 'Apple', '', '', 'SKU-1020', 519, 64, 'Active'::"ProductStatus", 'macbook-neo-silver.svg', ARRAY['A18 Pro Chip', 'Silent, Without a Fan', 'Aluminum Body', 'All-Day Battery'], '{"ar":{"name":"ماك بوك نيو","description":"ماك بوك الأوفر سعرًا، خفيف وصامت، للدراسة والتصفح والعمل اليومي.","features":["شريحة A18 برو","صامت بدون مروحة","هيكل من الألمنيوم","بطارية تدوم طوال اليوم"],"words":{"Silver":"فضي","Pink":"وردي","Yellow":"أصفر","Blue":"أزرق","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Memory":"الذاكرة","8GB":"8 جيجابايت","Screen":"الشاشة","Battery":"البطارية","Weight":"الوزن","1.23kg":"1.23 كغم","Apple A18 Pro":"أبل A18 برو","13-inch Liquid Retina":"ليكويد ريتنا 13 بوصة","Up to 16 hours":"حتى 16 ساعة"}}}'::jsonb, '[{"name":"Processor","value":"Apple A18 Pro"},{"name":"Memory","value":"8GB"},{"name":"Screen","value":"13-inch Liquid Retina"},{"name":"Battery","value":"Up to 16 hours"},{"name":"Weight","value":"1.23kg"}]'::jsonb, '[{"name":"Silver","image":"macbook-neo-silver.svg"},{"name":"Pink","image":"macbook-neo-pink.svg"},{"name":"Yellow","image":"macbook-neo-yellow.svg"},{"name":"Blue","image":"macbook-neo-blue.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-13T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Silver', '256GB', 519::decimal, 519::decimal, 8),
    ('Silver', '512GB', 609::decimal, 609::decimal, 8),
    ('Pink', '256GB', 519::decimal, 519::decimal, 8),
    ('Pink', '512GB', 609::decimal, 609::decimal, 8),
    ('Yellow', '256GB', 519::decimal, 519::decimal, 8),
    ('Yellow', '512GB', 609::decimal, 609::decimal, 8),
    ('Blue', '256GB', 519::decimal, 519::decimal, 8),
    ('Blue', '512GB', 609::decimal, 609::decimal, 8)
) AS "v";

-- MacBook Air 13 M5
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'macbook-air-13-m5', 'MacBook Air 13 M5', 'Thin, silent, and fast with the M5 chip. The laptop that is easy to carry and lasts the whole day.', 'laptops', 'Apple', 'MacBook Air', '13-inch', 'SKU-1021', 949, 64, 'Active'::"ProductStatus", 'macbook-air-13-m5-blue.svg', ARRAY['Apple M5 Chip', 'Silent, Without a Fan', '16GB of Memory', 'Up to 18 Hours of Battery'], '{"ar":{"name":"ماك بوك إير 13 M5","modelName":"13 بوصة","description":"نحيف وصامت وسريع مع شريحة M5. لابتوب سهل الحمل وبطاريته تدوم طوال اليوم.","features":["شريحة أبل M5","صامت بدون مروحة","ذاكرة 16 جيجابايت","بطارية حتى 18 ساعة"],"words":{"Blue":"أزرق","Black":"أسود","Gold":"ذهبي","Silver":"فضي","Storage":"سعة التخزين","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Memory":"الذاكرة","16GB":"16 جيجابايت","Screen":"الشاشة","Battery":"البطارية","Weight":"الوزن","1.24kg":"1.24 كغم","Apple M5":"أبل M5","13.6-inch Liquid Retina":"ليكويد ريتنا 13.6 بوصة","Up to 18 hours":"حتى 18 ساعة"}}}'::jsonb, '[{"name":"Processor","value":"Apple M5"},{"name":"Memory","value":"16GB"},{"name":"Screen","value":"13.6-inch Liquid Retina"},{"name":"Battery","value":"Up to 18 hours"},{"name":"Weight","value":"1.24kg"}]'::jsonb, '[{"name":"Blue","image":"macbook-air-13-m5-blue.svg"},{"name":"Black","image":"macbook-air-13-m5-black.svg"},{"name":"Gold","image":"macbook-air-13-m5-gold.svg"},{"name":"Silver","image":"macbook-air-13-m5-silver.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-14T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Blue', '512GB', 949::decimal, 949::decimal, 8),
    ('Blue', '1TB', 1119::decimal, 1119::decimal, 8),
    ('Black', '512GB', 949::decimal, 949::decimal, 8),
    ('Black', '1TB', 1119::decimal, 1119::decimal, 8),
    ('Gold', '512GB', 949::decimal, 949::decimal, 8),
    ('Gold', '1TB', 1119::decimal, 1119::decimal, 8),
    ('Silver', '512GB', 949::decimal, 949::decimal, 8),
    ('Silver', '1TB', 1119::decimal, 1119::decimal, 8)
) AS "v";

-- MacBook Air 15 M5
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'macbook-air-15-m5', 'MacBook Air 15 M5', 'More space for your work with a 15-inch display, and still thin and light like every MacBook Air.', 'laptops', 'Apple', 'MacBook Air', '15-inch', 'SKU-1022', 1129, 64, 'Active'::"ProductStatus", 'macbook-air-15-m5-black.svg', ARRAY['Apple M5 Chip', 'Large 15.3-inch Display', 'Six Speakers', 'Up to 18 Hours of Battery'], '{"ar":{"name":"ماك بوك إير 15 M5","modelName":"15 بوصة","description":"مساحة أكبر لعملك مع شاشة 15 بوصة، وما زال نحيفًا وخفيفًا مثل كل ماك بوك إير.","features":["شريحة أبل M5","شاشة كبيرة 15.3 بوصة","ستة مكبرات صوت","بطارية حتى 18 ساعة"],"words":{"Black":"أسود","Blue":"أزرق","Gold":"ذهبي","Silver":"فضي","Storage":"سعة التخزين","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Memory":"الذاكرة","16GB":"16 جيجابايت","Screen":"الشاشة","Battery":"البطارية","Weight":"الوزن","1.51kg":"1.51 كغم","Apple M5":"أبل M5","15.3-inch Liquid Retina":"ليكويد ريتنا 15.3 بوصة","Up to 18 hours":"حتى 18 ساعة"}}}'::jsonb, '[{"name":"Processor","value":"Apple M5"},{"name":"Memory","value":"16GB"},{"name":"Screen","value":"15.3-inch Liquid Retina"},{"name":"Battery","value":"Up to 18 hours"},{"name":"Weight","value":"1.51kg"}]'::jsonb, '[{"name":"Black","image":"macbook-air-15-m5-black.svg"},{"name":"Blue","image":"macbook-air-15-m5-blue.svg"},{"name":"Gold","image":"macbook-air-15-m5-gold.svg"},{"name":"Silver","image":"macbook-air-15-m5-silver.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-15T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '512GB', 1129::decimal, 1129::decimal, 8),
    ('Black', '1TB', 1299::decimal, 1299::decimal, 8),
    ('Blue', '512GB', 1129::decimal, 1129::decimal, 8),
    ('Blue', '1TB', 1299::decimal, 1299::decimal, 8),
    ('Gold', '512GB', 1129::decimal, 1129::decimal, 8),
    ('Gold', '1TB', 1299::decimal, 1299::decimal, 8),
    ('Silver', '512GB', 1129::decimal, 1129::decimal, 8),
    ('Silver', '1TB', 1299::decimal, 1299::decimal, 8)
) AS "v";

-- Dell XPS 14
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'dell-xps-14', 'Dell XPS 14', 'A premium Windows laptop with a very thin design, a sharp display, and strong performance for work.', 'laptops', 'Dell', '', '', 'SKU-1023', 1399, 18, 'Active'::"ProductStatus", 'dell-xps-14-black.svg', ARRAY['Intel Core Ultra 7', 'Thin Aluminum Design', 'Fast USB-C Charging', 'Windows 11'], '{"ar":{"name":"ديل إكس بي إس 14","description":"لابتوب ويندوز فاخر بتصميم نحيف جدًا وشاشة حادة وأداء قوي للعمل.","features":["إنتل كور ألترا 7","تصميم ألمنيوم نحيف","شحن سريع يو إس بي سي","ويندوز 11"],"words":{"Storage":"سعة التخزين","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Graphics Card":"كرت الشاشة","Memory":"الذاكرة","16GB":"16 جيجابايت","Screen":"الشاشة","Battery":"البطارية","70Wh":"70 واط ساعة","Weight":"الوزن","1.38kg":"1.38 كغم","Intel Core Ultra 7 355":"إنتل كور ألترا 7 355","Intel Graphics":"رسومات إنتل","14-inch 2K":"2K بقياس 14 بوصة"}}}'::jsonb, '[{"name":"Processor","value":"Intel Core Ultra 7 355"},{"name":"Graphics Card","value":"Intel Graphics"},{"name":"Memory","value":"16GB"},{"name":"Screen","value":"14-inch 2K"},{"name":"Battery","value":"70Wh"},{"name":"Weight","value":"1.38kg"}]'::jsonb, '[]'::jsonb, ARRAY['Storage'], '2026-11-16T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '512GB', 1399::decimal, 1399::decimal, 9),
    ('', '1TB', 1529::decimal, 1529::decimal, 9)
) AS "v";

-- Lenovo ThinkPad X1 Carbon
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'lenovo-thinkpad-x1-carbon', 'Lenovo ThinkPad X1 Carbon', 'The classic business laptop: less than one kilogram, very strong, and with the keyboard that everyone loves.', 'laptops', 'Lenovo', '', '', 'SKU-1024', 1599, 16, 'Active'::"ProductStatus", 'lenovo-thinkpad-x1-carbon-black.svg', ARRAY['Less Than 1kg', 'Strong Carbon Fiber Body', '32GB of Memory', 'Fingerprint Reader'], '{"ar":{"name":"لينوفو ثينك باد X1 كاربون","description":"لابتوب الأعمال الكلاسيكي: أقل من كيلوغرام، ومتين جدًا، وبلوحة مفاتيح يحبها الجميع.","features":["أقل من 1 كغم","هيكل متين من ألياف الكربون","ذاكرة 32 جيجابايت","قارئ بصمة"],"words":{"Storage":"سعة التخزين","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Graphics Card":"كرت الشاشة","Memory":"الذاكرة","32GB":"32 جيجابايت","Screen":"الشاشة","Battery":"البطارية","57Wh":"57 واط ساعة","Weight":"الوزن","0.99kg":"0.99 كغم","Intel Core Ultra 7 258V":"إنتل كور ألترا 7 258V","Intel Arc 140V":"إنتل آرك 140V","14-inch Full HD":"فل إتش دي 14 بوصة"}}}'::jsonb, '[{"name":"Processor","value":"Intel Core Ultra 7 258V"},{"name":"Graphics Card","value":"Intel Arc 140V"},{"name":"Memory","value":"32GB"},{"name":"Screen","value":"14-inch Full HD"},{"name":"Battery","value":"57Wh"},{"name":"Weight","value":"0.99kg"}]'::jsonb, '[]'::jsonb, ARRAY['Storage'], '2026-11-17T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '512GB', 1599::decimal, 1599::decimal, 8),
    ('', '1TB', 1729::decimal, 1729::decimal, 8)
) AS "v";

-- Lenovo IdeaPad Slim 3
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'lenovo-ideapad-slim-3', 'Lenovo IdeaPad Slim 3', 'A simple and reliable laptop for students, with a big display and a price that is easy to like.', 'laptops', 'Lenovo', '', '', 'SKU-1025', 389, 55, 'Active'::"ProductStatus", 'lenovo-ideapad-slim-3-gray.svg', ARRAY['AMD Ryzen 5 Processor', '15.6-inch Full HD Display', 'Fast Charging', 'Camera Privacy Cover'], '{"ar":{"name":"لينوفو آيديا باد سليم 3","description":"لابتوب بسيط وموثوق للطلاب، مع شاشة كبيرة وسعر مناسب.","features":["معالج إيه إم دي رايزن 5","شاشة فل إتش دي 15.6 بوصة","شحن سريع","غطاء خصوصية للكاميرا"],"words":{"Gray":"رمادي","Blue":"أزرق","Storage":"سعة التخزين","256GB":"256 جيجابايت","512GB":"512 جيجابايت","Processor":"المعالج","Graphics Card":"كرت الشاشة","Memory":"الذاكرة","8GB":"8 جيجابايت","Screen":"الشاشة","Battery":"البطارية","47Wh":"47 واط ساعة","Weight":"الوزن","1.62kg":"1.62 كغم","AMD Ryzen 5 7530U":"إيه إم دي رايزن 5 7530U","AMD Radeon":"إيه إم دي راديون","15.6-inch Full HD":"فل إتش دي 15.6 بوصة"}}}'::jsonb, '[{"name":"Processor","value":"AMD Ryzen 5 7530U"},{"name":"Graphics Card","value":"AMD Radeon"},{"name":"Memory","value":"8GB"},{"name":"Screen","value":"15.6-inch Full HD"},{"name":"Battery","value":"47Wh"},{"name":"Weight","value":"1.62kg"}]'::jsonb, '[{"name":"Gray","image":"lenovo-ideapad-slim-3-gray.svg"},{"name":"Blue","image":"lenovo-ideapad-slim-3-blue.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-18T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Gray', '256GB', 389::decimal, 389::decimal, 14),
    ('Gray', '512GB', 429::decimal, 429::decimal, 14),
    ('Blue', '256GB', 389::decimal, 389::decimal, 14),
    ('Blue', '512GB', 429::decimal, 429::decimal, 13)
) AS "v";

-- ASUS Vivobook 15
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'asus-vivobook-15', 'ASUS Vivobook 15', 'A light laptop for study and office work, with a wide view display and a comfortable keyboard with numbers.', 'laptops', 'ASUS', '', '', 'SKU-1026', 469, 35, 'Active'::"ProductStatus", 'asus-vivobook-15-blue.svg', ARRAY['Intel Core i5 Processor', '512GB SSD', 'Number Keys', '180° Hinge'], '{"ar":{"name":"أسوس فيفوبوك 15","description":"لابتوب خفيف للدراسة والعمل المكتبي، مع شاشة بزاوية رؤية واسعة ولوحة مفاتيح مريحة مع أرقام.","features":["معالج إنتل كور i5","تخزين إس إس دي 512 جيجابايت","مفاتيح أرقام","مفصل بزاوية 180 درجة"],"words":{"Blue":"أزرق","Silver":"فضي","Processor":"المعالج","Graphics Card":"كرت الشاشة","Memory":"الذاكرة","16GB":"16 جيجابايت","Screen":"الشاشة","Battery":"البطارية","42Wh":"42 واط ساعة","Weight":"الوزن","1.7kg":"1.7 كغم","Intel Core i5-1235U":"إنتل كور i5-1235U","Intel Iris Xe":"إنتل آيريس","15.6-inch Full HD":"فل إتش دي 15.6 بوصة"}}}'::jsonb, '[{"name":"Processor","value":"Intel Core i5-1235U"},{"name":"Graphics Card","value":"Intel Iris Xe"},{"name":"Memory","value":"16GB"},{"name":"Screen","value":"15.6-inch Full HD"},{"name":"Battery","value":"42Wh"},{"name":"Weight","value":"1.7kg"}]'::jsonb, '[{"name":"Blue","image":"asus-vivobook-15-blue.svg"},{"name":"Silver","image":"asus-vivobook-15-silver.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-11-19T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Blue', '', 469::decimal, 469::decimal, 18),
    ('Silver', '', 469::decimal, 469::decimal, 17)
) AS "v";

-- HP Victus 15
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'hp-victus-15', 'HP Victus 15', 'Gaming for a good price: a real graphics card, a 144Hz display, and strong cooling for long matches.', 'laptops', 'HP', '', '', 'SKU-1027', 699, 32, 'Active'::"ProductStatus", 'hp-victus-15-black.svg', ARRAY['RTX 4050 Graphics', '144Hz Display', 'Strong Cooling', 'Backlit Keyboard'], '{"ar":{"name":"إتش بي فيكتوس 15","description":"ألعاب بسعر مناسب: كرت شاشة حقيقي وشاشة 144 هرتز وتبريد قوي للمباريات الطويلة.","features":["كرت شاشة آر تي إكس 4050","شاشة 144 هرتز","تبريد قوي","لوحة مفاتيح مضيئة"],"words":{"Black":"أسود","White":"أبيض","Storage":"سعة التخزين","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Processor":"المعالج","Graphics Card":"كرت الشاشة","Memory":"الذاكرة","16GB":"16 جيجابايت","Screen":"الشاشة","Battery":"البطارية","70Wh":"70 واط ساعة","Weight":"الوزن","2.29kg":"2.29 كغم","Intel Core i5-13420H":"إنتل كور i5-13420H","NVIDIA RTX 4050":"إنفيديا آر تي إكس 4050","15.6-inch Full HD, 144Hz":"فل إتش دي 15.6 بوصة، 144 هرتز"}}}'::jsonb, '[{"name":"Processor","value":"Intel Core i5-13420H"},{"name":"Graphics Card","value":"NVIDIA RTX 4050"},{"name":"Memory","value":"16GB"},{"name":"Screen","value":"15.6-inch Full HD, 144Hz"},{"name":"Battery","value":"70Wh"},{"name":"Weight","value":"2.29kg"}]'::jsonb, '[{"name":"Black","image":"hp-victus-15-black.svg"},{"name":"White","image":"hp-victus-15-white.svg"}]'::jsonb, ARRAY['Storage'], '2026-11-20T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'laptops')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '512GB', 699::decimal, 699::decimal, 8),
    ('Black', '1TB', 769::decimal, 769::decimal, 8),
    ('White', '512GB', 699::decimal, 699::decimal, 8),
    ('White', '1TB', 769::decimal, 769::decimal, 8)
) AS "v";

-- LG C5 OLED TV
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'lg-c5-oled', 'LG C5 OLED TV', 'Perfect black, rich colors, and four fast inputs for games. One of the most loved televisions for films and gaming.', 'tvs', 'LG', '', '', 'SKU-1028', 1299, 24, 'Active'::"ProductStatus", 'lg-c5-oled.svg', ARRAY['Perfect Black', 'Four HDMI 2.1 Inputs', 'Dolby Vision & Atmos', 'Gaming up to 144Hz'], '{"ar":{"name":"تلفاز إل جي C5 أوليد","description":"أسود مثالي وألوان غنية وأربعة منافذ سريعة للألعاب. من أكثر التلفازات المحبوبة للأفلام والألعاب.","features":["أسود مثالي","أربعة منافذ إتش دي إم آي 2.1","دولبي فيجن وأتموس","ألعاب حتى 144 هرتز"],"words":{"Size":"الحجم","55 inch":"55 بوصة","65 inch":"65 بوصة","77 inch":"77 بوصة","Resolution":"الدقة","4K":"4K","Panel Type":"نوع الشاشة","OLED":"أوليد","Refresh Rate":"معدل التحديث","120Hz":"120 هرتز","System":"النظام","webOS":"ويب أو إس"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"Panel Type","value":"OLED"},{"name":"Refresh Rate","value":"120Hz"},{"name":"System","value":"webOS"}]'::jsonb, '[]'::jsonb, ARRAY['Size'], '2026-11-21T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'tvs')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '55 inch', 1299::decimal, 1299::decimal, 8),
    ('', '65 inch', 1749::decimal, 1749::decimal, 8),
    ('', '77 inch', 2399::decimal, 2399::decimal, 8)
) AS "v";

-- Sony BRAVIA 8
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'sony-bravia-8', 'Sony BRAVIA 8', 'Natural colors and sound that comes from the screen itself, from a company that knows cinema.', 'tvs', 'Sony', '', '', 'SKU-1029', 1399, 16, 'Active'::"ProductStatus", 'sony-bravia-8.svg', ARRAY['Natural Colors', 'Sound From the Screen', 'Perfect for PlayStation', 'Google TV'], '{"ar":{"name":"سوني برافيا 8","description":"ألوان طبيعية وصوت يخرج من الشاشة نفسها، من شركة تعرف السينما.","features":["ألوان طبيعية","صوت من الشاشة","مثالي لبلايستيشن","جوجل تي في"],"words":{"Size":"الحجم","55 inch":"55 بوصة","65 inch":"65 بوصة","Resolution":"الدقة","4K":"4K","Panel Type":"نوع الشاشة","OLED":"أوليد","Refresh Rate":"معدل التحديث","120Hz":"120 هرتز","System":"النظام","Google TV":"جوجل تي في"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"Panel Type","value":"OLED"},{"name":"Refresh Rate","value":"120Hz"},{"name":"System","value":"Google TV"}]'::jsonb, '[]'::jsonb, ARRAY['Size'], '2026-11-22T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'tvs')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '55 inch', 1399::decimal, 1399::decimal, 8),
    ('', '65 inch', 1899::decimal, 1899::decimal, 8)
) AS "v";

-- TCL QM7K QLED TV
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'tcl-qm7k', 'TCL QM7K QLED TV', 'Very bright pictures with Mini LED light and a smooth 144Hz panel, for half the price of an OLED.', 'tvs', 'TCL', '', '', 'SKU-1030', 649, 24, 'Active'::"ProductStatus", 'tcl-qm7k.svg', ARRAY['Mini LED Light', 'Bright in Daylight', 'Smooth 144Hz Panel', 'Google TV'], '{"ar":{"name":"تلفاز تي سي إل QM7K كيو ليد","description":"صورة ساطعة جدًا بإضاءة ميني ليد وشاشة سلسة بمعدل 144 هرتز، بنصف سعر الأوليد.","features":["إضاءة ميني ليد","ساطع في ضوء النهار","شاشة سلسة 144 هرتز","جوجل تي في"],"words":{"Size":"الحجم","55 inch":"55 بوصة","65 inch":"65 بوصة","75 inch":"75 بوصة","Resolution":"الدقة","4K":"4K","Panel Type":"نوع الشاشة","Refresh Rate":"معدل التحديث","144Hz":"144 هرتز","System":"النظام","QLED Mini LED":"كيو ليد ميني ليد","Google TV":"جوجل تي في"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"Panel Type","value":"QLED Mini LED"},{"name":"Refresh Rate","value":"144Hz"},{"name":"System","value":"Google TV"}]'::jsonb, '[]'::jsonb, ARRAY['Size'], '2026-11-23T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'tvs')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '55 inch', 649::decimal, 649::decimal, 8),
    ('', '65 inch', 849::decimal, 849::decimal, 8),
    ('', '75 inch', 1149::decimal, 1149::decimal, 8)
) AS "v";

-- Hisense U7 TV
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'hisense-u7', 'Hisense U7 TV', 'A fast television for sports and games, with a bright Mini LED panel and good sound.', 'tvs', 'Hisense', '', '', 'SKU-1031', 599, 18, 'Active'::"ProductStatus", 'hisense-u7.svg', ARRAY['Mini LED Light', 'Fast for Sports', 'Game Mode', 'Dolby Vision & Atmos'], '{"ar":{"name":"تلفاز هايسنس U7","description":"تلفاز سريع للرياضة والألعاب، مع شاشة ميني ليد ساطعة وصوت جيد.","features":["إضاءة ميني ليد","سريع للرياضة","وضع الألعاب","دولبي فيجن وأتموس"],"words":{"Size":"الحجم","55 inch":"55 بوصة","65 inch":"65 بوصة","Resolution":"الدقة","4K":"4K","Panel Type":"نوع الشاشة","Refresh Rate":"معدل التحديث","165Hz":"165 هرتز","System":"النظام","QLED Mini LED":"كيو ليد ميني ليد","Google TV":"جوجل تي في"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"Panel Type","value":"QLED Mini LED"},{"name":"Refresh Rate","value":"165Hz"},{"name":"System","value":"Google TV"}]'::jsonb, '[]'::jsonb, ARRAY['Size'], '2026-11-24T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'tvs')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '55 inch', 599::decimal, 599::decimal, 9),
    ('', '65 inch', 799::decimal, 799::decimal, 9)
) AS "v";

-- Samsung Crystal UHD TV
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-crystal-uhd', 'Samsung Crystal UHD TV', 'A simple 4K television for the family, with every streaming app and a slim design.', 'tvs', 'Samsung', '', '', 'SKU-1032', 259, 40, 'Active'::"ProductStatus", 'samsung-crystal-uhd.svg', ARRAY['Clear 4K Picture', 'Slim Design', 'All Streaming Apps', 'Voice Control'], '{"ar":{"name":"تلفاز سامسونج كريستال","description":"تلفاز 4K بسيط للعائلة، مع كل تطبيقات المشاهدة وتصميم نحيف.","features":["صورة 4K واضحة","تصميم نحيف","كل تطبيقات المشاهدة","تحكم صوتي"],"words":{"Size":"الحجم","43 inch":"43 بوصة","50 inch":"50 بوصة","55 inch":"55 بوصة","Resolution":"الدقة","4K":"4K","Panel Type":"نوع الشاشة","LED":"ليد","Refresh Rate":"معدل التحديث","60Hz":"60 هرتز","System":"النظام","Tizen":"تايزن"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"Panel Type","value":"LED"},{"name":"Refresh Rate","value":"60Hz"},{"name":"System","value":"Tizen"}]'::jsonb, '[]'::jsonb, ARRAY['Size'], '2026-11-25T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'tvs')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '43 inch', 259::decimal, 259::decimal, 14),
    ('', '50 inch', 319::decimal, 319::decimal, 13),
    ('', '55 inch', 379::decimal, 379::decimal, 13)
) AS "v";

-- Apple Watch SE 3
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'apple-watch-se-3', 'Apple Watch SE 3', 'The easy start with Apple Watch: health, sport, and messages on your wrist, now with an always-on display.', 'smart-watches', 'Apple', 'Apple Watch', 'SE 3', 'SKU-1033', 205, 50, 'Active'::"ProductStatus", 'apple-watch-se-3-black.svg', ARRAY['Always-On Display', 'Heart & Sleep Tracking', 'Fall Detection', 'Water Resistant'], '{"ar":{"name":"ساعة أبل إس إي 3","modelName":"إس إي 3","description":"البداية السهلة مع ساعة أبل: الصحة والرياضة والرسائل على معصمك، والآن بشاشة تعمل دائمًا.","features":["شاشة تعمل دائمًا","تتبع القلب والنوم","كشف السقوط","مقاومة للماء"],"words":{"Black":"أسود","Beige":"بيج","Size":"الحجم","40mm":"40 ملم","44mm":"44 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","50 meters":"50 متر","Compatibility":"التوافق","Up to 18 hours":"حتى 18 ساعة","iPhone":"آيفون"}}}'::jsonb, '[{"name":"Battery","value":"Up to 18 hours"},{"name":"Water Resistance","value":"50 meters"},{"name":"Compatibility","value":"iPhone"}]'::jsonb, '[{"name":"Black","image":"apple-watch-se-3-black.svg"},{"name":"Beige","image":"apple-watch-se-3-beige.svg"}]'::jsonb, ARRAY['Size'], '2026-11-26T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '40mm', 205::decimal, 205::decimal, 13),
    ('Black', '44mm', 229::decimal, 229::decimal, 13),
    ('Beige', '40mm', 205::decimal, 205::decimal, 12),
    ('Beige', '44mm', 229::decimal, 229::decimal, 12)
) AS "v";

-- Apple Watch Series 11
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'apple-watch-series-11', 'Apple Watch Series 11', 'A thin watch with a strong glass, a full day of battery, and alerts that help you follow your health.', 'smart-watches', 'Apple', 'Apple Watch', 'Series 11', 'SKU-1034', 329, 48, 'Active'::"ProductStatus", 'apple-watch-series-11-black.svg', ARRAY['Up to 24 Hours of Battery', 'Heart Health Alerts', 'Sleep Score', 'Fast Charging'], '{"ar":{"name":"ساعة أبل الإصدار 11","modelName":"الإصدار 11","description":"ساعة نحيفة بزجاج متين وبطارية ليوم كامل وتنبيهات تساعدك على متابعة صحتك.","features":["بطارية حتى 24 ساعة","تنبيهات صحة القلب","تقييم النوم","شحن سريع"],"words":{"Black":"أسود","Silver":"فضي","Pink":"وردي","Size":"الحجم","42mm":"42 ملم","46mm":"46 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","50 meters":"50 متر","Compatibility":"التوافق","Up to 24 hours":"حتى 24 ساعة","iPhone":"آيفون"}}}'::jsonb, '[{"name":"Battery","value":"Up to 24 hours"},{"name":"Water Resistance","value":"50 meters"},{"name":"Compatibility","value":"iPhone"}]'::jsonb, '[{"name":"Black","image":"apple-watch-series-11-black.svg"},{"name":"Silver","image":"apple-watch-series-11-silver.svg"},{"name":"Pink","image":"apple-watch-series-11-pink.svg"}]'::jsonb, ARRAY['Size'], '2026-11-27T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '42mm', 329::decimal, 329::decimal, 8),
    ('Black', '46mm', 359::decimal, 359::decimal, 8),
    ('Silver', '42mm', 329::decimal, 329::decimal, 8),
    ('Silver', '46mm', 359::decimal, 359::decimal, 8),
    ('Pink', '42mm', 329::decimal, 329::decimal, 8),
    ('Pink', '46mm', 359::decimal, 359::decimal, 8)
) AS "v";

-- Samsung Galaxy Watch8
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-watch8', 'Samsung Galaxy Watch8', 'A thin and comfortable watch for Android phones, with sleep advice and a running coach.', 'smart-watches', 'Samsung', 'Galaxy Watch', 'Watch8', 'SKU-1035', 279, 35, 'Active'::"ProductStatus", 'samsung-galaxy-watch8-gray.svg', ARRAY['Thin and Comfortable', 'Sleep Advice', 'Running Coach', 'Bright Display'], '{"ar":{"name":"سامسونج جالكسي ووتش 8","modelName":"ووتش 8","description":"ساعة نحيفة ومريحة لهواتف أندرويد، مع نصائح للنوم ومدرب للجري.","features":["نحيفة ومريحة","نصائح للنوم","مدرب للجري","شاشة ساطعة"],"words":{"Gray":"رمادي","Silver":"فضي","Size":"الحجم","40mm":"40 ملم","44mm":"44 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","50 meters":"50 متر","Compatibility":"التوافق","Up to 40 hours":"حتى 40 ساعة","Android":"أندرويد"}}}'::jsonb, '[{"name":"Battery","value":"Up to 40 hours"},{"name":"Water Resistance","value":"50 meters"},{"name":"Compatibility","value":"Android"}]'::jsonb, '[{"name":"Gray","image":"samsung-galaxy-watch8-gray.svg"},{"name":"Silver","image":"samsung-galaxy-watch8-silver.svg"}]'::jsonb, ARRAY['Size'], '2026-11-28T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Gray', '40mm', 279::decimal, 279::decimal, 9),
    ('Gray', '44mm', 309::decimal, 309::decimal, 9),
    ('Silver', '40mm', 279::decimal, 279::decimal, 9),
    ('Silver', '44mm', 309::decimal, 309::decimal, 8)
) AS "v";

-- Samsung Galaxy Watch8 Classic
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-watch8-classic', 'Samsung Galaxy Watch8 Classic', 'The rotating ring is back, with a steel case and the look of a classic watch.', 'smart-watches', 'Samsung', 'Galaxy Watch', 'Watch8 Classic', 'SKU-1036', 399, 20, 'Active'::"ProductStatus", 'samsung-galaxy-watch8-classic-black.svg', ARRAY['Rotating Ring', 'Steel Case', 'Sleep Advice', '64GB of Storage'], '{"ar":{"name":"سامسونج جالكسي ووتش 8 كلاسيك","modelName":"ووتش 8 كلاسيك","description":"الإطار الدوار يعود، مع هيكل من الفولاذ وشكل ساعة كلاسيكية.","features":["إطار دوار","هيكل من الفولاذ","نصائح للنوم","تخزين 64 جيجابايت"],"words":{"Black":"أسود","White":"أبيض","Size":"الحجم","46mm":"46 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","50 meters":"50 متر","Compatibility":"التوافق","Up to 40 hours":"حتى 40 ساعة","Android":"أندرويد"}}}'::jsonb, '[{"name":"Size","value":"46mm"},{"name":"Battery","value":"Up to 40 hours"},{"name":"Water Resistance","value":"50 meters"},{"name":"Compatibility","value":"Android"}]'::jsonb, '[{"name":"Black","image":"samsung-galaxy-watch8-classic-black.svg"},{"name":"White","image":"samsung-galaxy-watch8-classic-white.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-11-29T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '', 399::decimal, 399::decimal, 10),
    ('White', '', 399::decimal, 399::decimal, 10)
) AS "v";

-- Samsung Galaxy Watch Ultra
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-watch-ultra', 'Samsung Galaxy Watch Ultra', 'Made for mountains and long races, with a titanium case and a battery for several days.', 'smart-watches', 'Samsung', 'Galaxy Watch', 'Ultra', 'SKU-1037', 519, 24, 'Active'::"ProductStatus", 'samsung-galaxy-watch-ultra-orange.svg', ARRAY['Titanium Case', 'Precise GPS', 'Emergency Siren', 'Very Bright Display'], '{"ar":{"name":"سامسونج جالكسي ووتش ألترا","modelName":"ألترا","description":"صُنعت للجبال والسباقات الطويلة، مع هيكل من التيتانيوم وبطارية لعدة أيام.","features":["هيكل من التيتانيوم","تحديد موقع دقيق","صفارة طوارئ","شاشة ساطعة جدًا"],"words":{"Orange":"برتقالي","Blue":"أزرق","Gray":"رمادي","Size":"الحجم","47mm":"47 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","100 meters":"100 متر","Compatibility":"التوافق","Up to 60 hours":"حتى 60 ساعة","Android":"أندرويد"}}}'::jsonb, '[{"name":"Size","value":"47mm"},{"name":"Battery","value":"Up to 60 hours"},{"name":"Water Resistance","value":"100 meters"},{"name":"Compatibility","value":"Android"}]'::jsonb, '[{"name":"Orange","image":"samsung-galaxy-watch-ultra-orange.svg"},{"name":"Blue","image":"samsung-galaxy-watch-ultra-blue.svg"},{"name":"Gray","image":"samsung-galaxy-watch-ultra-gray.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-11-30T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Orange', '', 519::decimal, 519::decimal, 8),
    ('Blue', '', 519::decimal, 519::decimal, 8),
    ('Gray', '', 519::decimal, 519::decimal, 8)
) AS "v";

-- Garmin Forerunner 570
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'garmin-forerunner-570', 'Garmin Forerunner 570', 'A watch for runners, with training plans, precise routes, and a battery that lasts more than a week.', 'smart-watches', 'Garmin', '', '', 'SKU-1038', 449, 32, 'Active'::"ProductStatus", 'garmin-forerunner-570-black.svg', ARRAY['Training Plans', 'Precise Routes', 'Music Without a Phone', 'Bright AMOLED Display'], '{"ar":{"name":"جارمن فوررنر 570","description":"ساعة للعدائين، مع خطط تدريب ومسارات دقيقة وبطارية تدوم أكثر من أسبوع.","features":["خطط تدريب","مسارات دقيقة","موسيقى بدون هاتف","شاشة أموليد ساطعة"],"words":{"Black":"أسود","White":"أبيض","Size":"الحجم","42mm":"42 ملم","47mm":"47 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","50 meters":"50 متر","Compatibility":"التوافق","Up to 11 days":"حتى 11 يومًا","iPhone & Android":"آيفون وأندرويد"}}}'::jsonb, '[{"name":"Battery","value":"Up to 11 days"},{"name":"Water Resistance","value":"50 meters"},{"name":"Compatibility","value":"iPhone & Android"}]'::jsonb, '[{"name":"Black","image":"garmin-forerunner-570-black.svg"},{"name":"White","image":"garmin-forerunner-570-white.svg"}]'::jsonb, ARRAY['Size'], '2026-12-01T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '42mm', 449::decimal, 449::decimal, 8),
    ('Black', '47mm', 459::decimal, 459::decimal, 8),
    ('White', '42mm', 449::decimal, 449::decimal, 8),
    ('White', '47mm', 459::decimal, 459::decimal, 8)
) AS "v";

-- Huawei Watch GT 6
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'huawei-watch-gt-6', 'Huawei Watch GT 6', 'An elegant watch that you charge every two or three weeks, and that works with every phone.', 'smart-watches', 'Huawei', '', '', 'SKU-1039', 189, 32, 'Active'::"ProductStatus", 'huawei-watch-gt-6-black.svg', ARRAY['Very Long Battery Life', 'Elegant Design', 'More Than 100 Sports', 'Works With Every Phone'], '{"ar":{"name":"هواوي ووتش جي تي 6","description":"ساعة أنيقة تشحنها كل أسبوعين أو ثلاثة، وتعمل مع كل الهواتف.","features":["بطارية طويلة جدًا","تصميم أنيق","أكثر من 100 رياضة","تعمل مع كل الهواتف"],"words":{"Black":"أسود","Brown":"بني","Size":"الحجم","41mm":"41 ملم","46mm":"46 ملم","Battery":"البطارية","Water Resistance":"مقاومة الماء","50 meters":"50 متر","Compatibility":"التوافق","Up to 21 days":"حتى 21 يومًا","iPhone & Android":"آيفون وأندرويد"}}}'::jsonb, '[{"name":"Battery","value":"Up to 21 days"},{"name":"Water Resistance","value":"50 meters"},{"name":"Compatibility","value":"iPhone & Android"}]'::jsonb, '[{"name":"Black","image":"huawei-watch-gt-6-black.svg"},{"name":"Brown","image":"huawei-watch-gt-6-brown.svg"}]'::jsonb, ARRAY['Size'], '2026-12-02T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'smart-watches')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '41mm', 189::decimal, 189::decimal, 8),
    ('Black', '46mm', 199::decimal, 199::decimal, 8),
    ('Brown', '41mm', 189::decimal, 189::decimal, 8),
    ('Brown', '46mm', 199::decimal, 199::decimal, 8)
) AS "v";

-- AirPods 4
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'airpods-4', 'AirPods 4', 'Light and comfortable earbuds with clear sound and easy pairing with your iPhone.', 'accessories', 'Apple', 'AirPods', '4', 'SKU-1040', 95, 80, 'Active'::"ProductStatus", 'airpods-4-white.svg', ARRAY['Comfortable Open Design', 'Clear Calls', 'Up to 30 Hours With the Case', 'USB-C Charging'], '{"ar":{"name":"إيربودز 4","modelName":"4","description":"سماعات خفيفة ومريحة بصوت واضح واقتران سهل مع الآيفون.","features":["تصميم مفتوح مريح","مكالمات واضحة","حتى 30 ساعة مع العلبة","شحن يو إس بي سي"],"words":{"Connection":"الاتصال","Battery":"البطارية","Noise Cancelling":"عزل الضوضاء","No":"لا","Bluetooth 5.3":"بلوتوث 5.3","Up to 5 hours":"حتى 5 ساعة"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth 5.3"},{"name":"Battery","value":"Up to 5 hours"},{"name":"Noise Cancelling","value":"No"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-03T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- AirPods Pro 3
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'airpods-pro-3', 'AirPods Pro 3', 'The strongest noise cancelling in earbuds from Apple, with heart rate tracking and live translation.', 'accessories', 'Apple', 'AirPods', 'Pro 3', 'SKU-1041', 189, 60, 'Active'::"ProductStatus", 'airpods-pro-3-white.svg', ARRAY['Strong Noise Cancelling', 'Heart Rate Tracking', 'Live Translation', 'Water & Sweat Resistant'], '{"ar":{"name":"إيربودز برو 3","modelName":"برو 3","description":"أقوى عزل للضوضاء في سماعات أبل الصغيرة، مع قياس نبض القلب وترجمة فورية.","features":["عزل قوي للضوضاء","قياس نبض القلب","ترجمة فورية","مقاومة للماء والعرق"],"words":{"Connection":"الاتصال","Battery":"البطارية","Noise Cancelling":"عزل الضوضاء","Yes":"نعم","Bluetooth 5.3":"بلوتوث 5.3","Up to 8 hours":"حتى 8 ساعة"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth 5.3"},{"name":"Battery","value":"Up to 8 hours"},{"name":"Noise Cancelling","value":"Yes"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-04T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- AirPods Max
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'airpods-max', 'AirPods Max', 'Over-ear headphones with rich sound, a metal body, and soft cushions for long listening.', 'accessories', 'Apple', 'AirPods', 'Max', 'SKU-1042', 419, 32, 'Active'::"ProductStatus", 'airpods-max-black.svg', ARRAY['Rich, Detailed Sound', 'Strong Noise Cancelling', 'Metal Body', 'Spatial Audio'], '{"ar":{"name":"إيربودز ماكس","modelName":"ماكس","description":"سماعات رأس بصوت غني وهيكل معدني ووسائد ناعمة للاستماع الطويل.","features":["صوت غني بالتفاصيل","عزل قوي للضوضاء","هيكل معدني","صوت مكاني"],"words":{"Black":"أسود","Blue":"أزرق","Purple":"بنفسجي","Orange":"برتقالي","Connection":"الاتصال","Battery":"البطارية","Noise Cancelling":"عزل الضوضاء","Yes":"نعم","Bluetooth 5.0":"بلوتوث 5.0","Up to 20 hours":"حتى 20 ساعة"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth 5.0"},{"name":"Battery","value":"Up to 20 hours"},{"name":"Noise Cancelling","value":"Yes"}]'::jsonb, '[{"name":"Black","image":"airpods-max-black.svg"},{"name":"Blue","image":"airpods-max-blue.svg"},{"name":"Purple","image":"airpods-max-purple.svg"},{"name":"Orange","image":"airpods-max-orange.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-12-05T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '', 419::decimal, 419::decimal, 8),
    ('Blue', '', 419::decimal, 419::decimal, 8),
    ('Purple', '', 419::decimal, 419::decimal, 8),
    ('Orange', '', 419::decimal, 419::decimal, 8)
) AS "v";

-- Samsung Galaxy Buds3 Pro
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'samsung-galaxy-buds3-pro', 'Samsung Galaxy Buds3 Pro', 'Clear sound for Galaxy phones, with smart noise cancelling that changes with the place.', 'accessories', 'Samsung', '', '', 'SKU-1043', 179, 45, 'Active'::"ProductStatus", 'samsung-galaxy-buds3-pro-silver.svg', ARRAY['Smart Noise Cancelling', 'High Quality Sound', 'Up to 30 Hours With the Case', 'Water Resistant'], '{"ar":{"name":"سامسونج جالكسي بدز 3 برو","description":"صوت واضح لهواتف جالكسي، مع عزل ذكي للضوضاء يتغير حسب المكان.","features":["عزل ذكي للضوضاء","صوت عالي الجودة","حتى 30 ساعة مع العلبة","مقاومة للماء"],"words":{"Silver":"فضي","White":"أبيض","Connection":"الاتصال","Battery":"البطارية","Noise Cancelling":"عزل الضوضاء","Yes":"نعم","Bluetooth 5.4":"بلوتوث 5.4","Up to 7 hours":"حتى 7 ساعة"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth 5.4"},{"name":"Battery","value":"Up to 7 hours"},{"name":"Noise Cancelling","value":"Yes"}]'::jsonb, '[{"name":"Silver","image":"samsung-galaxy-buds3-pro-silver.svg"},{"name":"White","image":"samsung-galaxy-buds3-pro-white.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-12-06T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Silver', '', 179::decimal, 179::decimal, 23),
    ('White', '', 179::decimal, 179::decimal, 22)
) AS "v";

-- JBL Flip 7
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'jbl-flip-7', 'JBL Flip 7', 'A small speaker with a big sound, that does not fear water, dust, or falling.', 'accessories', 'JBL', '', '', 'SKU-1044', 109, 60, 'Active'::"ProductStatus", 'jbl-flip-7-red.svg', ARRAY['Strong Bass', 'Water & Dust Proof', 'Easy to Carry', 'Connects to More Speakers'], '{"ar":{"name":"جي بي إل فليب 7","description":"مكبر صوت صغير بصوت كبير، لا يخاف من الماء أو الغبار أو السقوط.","features":["جهير قوي","مضاد للماء والغبار","سهل الحمل","يتصل بمكبرات أخرى"],"words":{"Red":"أحمر","Black":"أسود","Blue":"أزرق","Pink":"وردي","Connection":"الاتصال","Battery":"البطارية","Bluetooth 5.4":"بلوتوث 5.4","Up to 14 hours":"حتى 14 ساعة"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth 5.4"},{"name":"Battery","value":"Up to 14 hours"}]'::jsonb, '[{"name":"Red","image":"jbl-flip-7-red.svg"},{"name":"Black","image":"jbl-flip-7-black.svg"},{"name":"Blue","image":"jbl-flip-7-blue.svg"},{"name":"Pink","image":"jbl-flip-7-pink.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-12-07T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Red', '', 109::decimal, 109::decimal, 15),
    ('Black', '', 109::decimal, 109::decimal, 15),
    ('Blue', '', 109::decimal, 109::decimal, 15),
    ('Pink', '', 109::decimal, 109::decimal, 15)
) AS "v";

-- Logitech MX Master 4
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'logitech-mx-master-4', 'Logitech MX Master 4', 'The comfortable mouse for work, with a very fast wheel and buttons that you program yourself.', 'accessories', 'Logitech', '', '', 'SKU-1045', 95, 40, 'Active'::"ProductStatus", 'logitech-mx-master-4-black.svg', ARRAY['Comfortable Shape', 'Very Fast Wheel', 'Quiet Clicks', 'Works With Three Devices'], '{"ar":{"name":"لوجيتك إم إكس ماستر 4","description":"الفأرة المريحة للعمل، مع عجلة سريعة جدًا وأزرار تبرمجها بنفسك.","features":["شكل مريح","عجلة سريعة جدًا","نقرات هادئة","تعمل مع ثلاثة أجهزة"],"words":{"Black":"أسود","Gray":"رمادي","Connection":"الاتصال","Battery":"البطارية","Bluetooth & USB":"بلوتوث ويو إس بي","Up to 70 days":"حتى 70 يومًا"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth & USB"},{"name":"Battery","value":"Up to 70 days"}]'::jsonb, '[{"name":"Black","image":"logitech-mx-master-4-black.svg"},{"name":"Gray","image":"logitech-mx-master-4-gray.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-12-08T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '', 95::decimal, 95::decimal, 20),
    ('Gray', '', 95::decimal, 95::decimal, 20)
) AS "v";

-- Keychron K2 Keyboard
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'keychron-k2', 'Keychron K2 Keyboard', 'A small mechanical keyboard for writing and coding, for Windows and Mac.', 'accessories', 'Keychron', '', '', 'SKU-1046', 69, 30, 'Active'::"ProductStatus", 'keychron-k2-gray.svg', ARRAY['Mechanical Keys', 'Backlight', 'Windows and Mac', 'Wireless or Cable'], '{"ar":{"name":"لوحة مفاتيح كيكرون K2","description":"لوحة مفاتيح ميكانيكية صغيرة للكتابة والبرمجة، لويندوز وماك.","features":["مفاتيح ميكانيكية","إضاءة خلفية","ويندوز وماك","لاسلكية أو بسلك"],"words":{"Connection":"الاتصال","Battery":"البطارية","4000mAh":"4000 مللي أمبير","Bluetooth & USB-C":"بلوتوث ويو إس بي سي"}}}'::jsonb, '[{"name":"Connection","value":"Bluetooth & USB-C"},{"name":"Battery","value":"4000mAh"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-09T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- Anker Power Bank 20,000
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'anker-power-bank-20000', 'Anker Power Bank 20,000', 'Charges your phone four times, and can charge a laptop too, with a screen that shows what is left.', 'accessories', 'Anker', '', '', 'SKU-1047', 39, 100, 'Active'::"ProductStatus", 'anker-power-bank-20000-black.svg', ARRAY['Charges a Phone Four Times', 'Fast USB-C Charging', 'Battery Screen', 'Charges Three Devices'], '{"ar":{"name":"باور بانك أنكر 20,000","description":"يشحن هاتفك أربع مرات، ويشحن اللابتوب أيضًا، مع شاشة تعرض ما تبقى.","features":["يشحن الهاتف أربع مرات","شحن سريع يو إس بي سي","شاشة للبطارية","يشحن ثلاثة أجهزة"],"words":{"Black":"أسود","White":"أبيض","Blue":"أزرق","Connection":"الاتصال","Battery":"البطارية","20000mAh":"20000 مللي أمبير","USB-C & USB":"يو إس بي سي ويو إس بي"}}}'::jsonb, '[{"name":"Connection","value":"USB-C & USB"},{"name":"Battery","value":"20000mAh"}]'::jsonb, '[{"name":"Black","image":"anker-power-bank-20000-black.svg"},{"name":"White","image":"anker-power-bank-20000-white.svg"},{"name":"Blue","image":"anker-power-bank-20000-blue.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-12-10T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'accessories')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('Black', '', 39::decimal, 39::decimal, 34),
    ('White', '', 39::decimal, 39::decimal, 33),
    ('Blue', '', 39::decimal, 39::decimal, 33)
) AS "v";

-- PlayStation 5
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'playstation-5', 'PlayStation 5', 'Fast loading, a controller that you feel, and a big library of games to choose from.', 'gaming', 'Sony', 'PlayStation 5', 'PS5', 'SKU-1048', 469, 40, 'Active'::"ProductStatus", 'playstation-5-white.svg', ARRAY['1TB SSD', 'Disc Drive', 'Plays PS4 Games', 'DualSense Controller'], '{"ar":{"name":"بلايستيشن 5","modelName":"بلايستيشن 5","description":"تحميل سريع ويد تحكم تشعر بها ومكتبة كبيرة من الألعاب للاختيار.","features":["تخزين إس إس دي 1 تيرابايت","مشغل أقراص","يشغل ألعاب بلايستيشن 4","يد تحكم دوال سينس"],"words":{"Resolution":"الدقة","4K":"4K","In the Box":"محتويات العلبة","Console, controller, cables":"الجهاز ويد تحكم وأسلاك"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"In the Box","value":"Console, controller, cables"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-11T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- PlayStation 5 Pro
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'playstation-5-pro', 'PlayStation 5 Pro', 'The strongest PlayStation 5, for sharper pictures and smoother games on a 4K television.', 'gaming', 'Sony', 'PlayStation 5', 'PS5 Pro', 'SKU-1049', 649, 15, 'Active'::"ProductStatus", 'playstation-5-pro-white.svg', ARRAY['Stronger Graphics', '2TB SSD', 'Sharper Picture With AI', 'DualSense Controller'], '{"ar":{"name":"بلايستيشن 5 برو","modelName":"بلايستيشن 5 برو","description":"أقوى بلايستيشن 5، لصورة أوضح وألعاب أكثر سلاسة على تلفاز 4K.","features":["رسومات أقوى","تخزين إس إس دي 2 تيرابايت","صورة أوضح بالذكاء الاصطناعي","يد تحكم دوال سينس"],"words":{"Resolution":"الدقة","4K":"4K","In the Box":"محتويات العلبة","Console, controller, cables":"الجهاز ويد تحكم وأسلاك"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"In the Box","value":"Console, controller, cables"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-12T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- Xbox Series X
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'xbox-series-x', 'Xbox Series X', 'The strongest Xbox, quiet and fast, and it plays games from four generations.', 'gaming', 'Microsoft', '', '', 'SKU-1050', 579, 20, 'Active'::"ProductStatus", 'xbox-series-x-black.svg', ARRAY['1TB SSD', '4K Games up to 120Hz', 'Four Generations of Games', 'Quiet Cooling'], '{"ar":{"name":"إكس بوكس سيريس إكس","description":"أقوى إكس بوكس، هادئ وسريع، ويشغل ألعابًا من أربعة أجيال.","features":["تخزين إس إس دي 1 تيرابايت","ألعاب 4K حتى 120 هرتز","ألعاب من أربعة أجيال","تبريد هادئ"],"words":{"Resolution":"الدقة","4K":"4K","In the Box":"محتويات العلبة","Console, controller, cables":"الجهاز ويد تحكم وأسلاك"}}}'::jsonb, '[{"name":"Resolution","value":"4K"},{"name":"In the Box","value":"Console, controller, cables"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-13T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- Nintendo Switch 2
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'nintendo-switch-2', 'Nintendo Switch 2', 'Play on the television or in your hands, with a bigger display and magnetic controllers.', 'gaming', 'Nintendo', '', '', 'SKU-1051', 379, 35, 'Active'::"ProductStatus", 'nintendo-switch-2-black.svg', ARRAY['7.9-inch 120Hz Display', '256GB of Storage', 'Magnetic Controllers', 'Television and Handheld'], '{"ar":{"name":"نينتندو سويتش 2","description":"العب على التلفاز أو بين يديك، مع شاشة أكبر ويدي تحكم مغناطيسيتين.","features":["شاشة 7.9 بوصة 120 هرتز","تخزين 256 جيجابايت","يدا تحكم مغناطيسيتان","على التلفاز وفي اليد"],"words":{"Resolution":"الدقة","In the Box":"محتويات العلبة","4K on the television":"4K على التلفاز","Console, dock, two controllers":"الجهاز وقاعدة ويدا تحكم"}}}'::jsonb, '[{"name":"Resolution","value":"4K on the television"},{"name":"In the Box","value":"Console, dock, two controllers"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-14T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";

-- Steam Deck OLED
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'steam-deck-oled', 'Steam Deck OLED', 'Your computer games everywhere, on a handheld console with a beautiful OLED display.', 'gaming', 'Valve', '', '', 'SKU-1052', 589, 16, 'Active'::"ProductStatus", 'steam-deck-oled-black.svg', ARRAY['7.4-inch OLED Display', 'Plays Computer Games', 'Up to 12 Hours of Battery', 'Carrying Case'], '{"ar":{"name":"ستيم ديك أوليد","description":"ألعاب الكمبيوتر معك في كل مكان، على جهاز محمول بشاشة أوليد جميلة.","features":["شاشة أوليد 7.4 بوصة","يشغل ألعاب الكمبيوتر","بطارية حتى 12 ساعة","حقيبة حمل"],"words":{"Storage":"سعة التخزين","512GB":"512 جيجابايت","1TB":"1 تيرابايت","Resolution":"الدقة","1280 × 800":"1280 × 800","In the Box":"محتويات العلبة","Console, charger, case":"الجهاز وشاحن وحقيبة"}}}'::jsonb, '[{"name":"Resolution","value":"1280 × 800"},{"name":"In the Box","value":"Console, charger, case"}]'::jsonb, '[]'::jsonb, ARRAY['Storage'], '2026-12-15T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('', '512GB', 589::decimal, 589::decimal, 8),
    ('', '1TB', 709::decimal, 709::decimal, 8)
) AS "v";

-- DualSense Controller
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'dualsense-controller', 'DualSense Controller', 'The controller of PlayStation 5, with triggers that push back and vibration that you feel in every step.', 'gaming', 'Sony', '', '', 'SKU-1053', 59, 70, 'Active'::"ProductStatus", 'dualsense-controller-white.svg', ARRAY['Adaptive Triggers', 'Real Vibration', 'Built-in Microphone', 'Works With Computers'], '{"ar":{"name":"يد تحكم دوال سينس","description":"يد تحكم بلايستيشن 5، مع أزرار تقاوم إصبعك واهتزاز تشعر به في كل خطوة.","features":["أزرار متكيفة","اهتزاز واقعي","ميكروفون مدمج","تعمل مع الكمبيوتر"],"words":{"White":"أبيض","Black":"أسود","Red":"أحمر","Purple":"بنفسجي","In the Box":"محتويات العلبة","Controller":"يد تحكم"}}}'::jsonb, '[{"name":"In the Box","value":"Controller"}]'::jsonb, '[{"name":"White","image":"dualsense-controller-white.svg"},{"name":"Black","image":"dualsense-controller-black.svg"},{"name":"Red","image":"dualsense-controller-red.svg"},{"name":"Purple","image":"dualsense-controller-purple.svg"}]'::jsonb, ARRAY[]::TEXT[], '2026-12-16T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "stock")
SELECT "new"."id", "v".* FROM "new", (VALUES
    ('White', '', 59::decimal, 59::decimal, 18),
    ('Black', '', 59::decimal, 59::decimal, 18),
    ('Red', '', 59::decimal, 59::decimal, 17),
    ('Purple', '', 59::decimal, 59::decimal, 17)
) AS "v";

-- Meta Quest 3
WITH "new" AS (
    INSERT INTO "Product" ("id", "name", "description", "categoryId", "brand", "modelGroup", "modelName", "sku", "price", "stock", "status", "image", "features", "translations", "specifications", "colors", "optionNames", "createdAt")
    SELECT 'meta-quest-3', 'Meta Quest 3', 'Virtual and mixed reality without a computer or cables, for games, sport, and films.', 'gaming', 'Meta', '', '', 'SKU-1054', 399, 16, 'Active'::"ProductStatus", 'meta-quest-3-white.svg', ARRAY['No Computer Needed', 'Mixed Reality in Color', '512GB of Storage', 'Two Controllers'], '{"ar":{"name":"ميتا كويست 3","description":"واقع افتراضي ومختلط بدون كمبيوتر أو أسلاك، للألعاب والرياضة والأفلام.","features":["لا يحتاج إلى كمبيوتر","واقع مختلط بالألوان","تخزين 512 جيجابايت","يدا تحكم"],"words":{"Resolution":"الدقة","In the Box":"محتويات العلبة","2064 × 2208 for each eye":"2064 × 2208 لكل عين","Headset, two controllers, charger":"النظارة ويدا تحكم وشاحن"}}}'::jsonb, '[{"name":"Resolution","value":"2064 × 2208 for each eye"},{"name":"In the Box","value":"Headset, two controllers, charger"}]'::jsonb, '[]'::jsonb, ARRAY[]::TEXT[], '2026-12-17T00:00:00'::timestamp
    WHERE EXISTS (SELECT 1 FROM "Category" WHERE "id" = 'gaming')
    ON CONFLICT DO NOTHING
    RETURNING "id"
)
SELECT count(*) FROM "new";
