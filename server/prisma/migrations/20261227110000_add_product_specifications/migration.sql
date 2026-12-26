-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "specifications" JSONB NOT NULL DEFAULT '[]';

-- The specifications of the first products. The admin can change them.
UPDATE "Product" SET "specifications" = '[
    { "name": "Processor", "value": "Apple A19 Pro" },
    { "name": "Memory", "value": "12GB" },
    { "name": "Screen", "value": "6.9-inch Super Retina XDR, 120Hz" },
    { "name": "Camera", "value": "Triple 48MP" },
    { "name": "Battery", "value": "Up to 39 hours of video" }
]' WHERE "id" = 'iphone-17-pro-max';

UPDATE "Product" SET "specifications" = '[
    { "name": "Processor", "value": "Octa-core" },
    { "name": "Memory", "value": "12GB" },
    { "name": "Screen", "value": "6.3-inch Dynamic AMOLED 2X, 120Hz" },
    { "name": "Camera", "value": "Triple, 50MP main" },
    { "name": "Battery", "value": "4300 mAh" }
]' WHERE "id" = 'samsung-galaxy-s26';

UPDATE "Product" SET "specifications" = '[
    { "name": "Processor", "value": "Apple M5, 10-core" },
    { "name": "Graphics Card", "value": "Apple M5, 10-core" },
    { "name": "Screen", "value": "14.2-inch Liquid Retina XDR, 120Hz" },
    { "name": "Battery", "value": "Up to 24 hours" },
    { "name": "Weight", "value": "1.55 kg" }
]' WHERE "id" = 'macbook-pro-m5';

UPDATE "Product" SET "specifications" = '[
    { "name": "Processor", "value": "Intel Core Ultra 9" },
    { "name": "Graphics Card", "value": "NVIDIA GeForce RTX 5070 Ti" },
    { "name": "Screen", "value": "16-inch 2.5K, 240Hz" },
    { "name": "Battery", "value": "90 Wh" },
    { "name": "Weight", "value": "2.5 kg" }
]' WHERE "id" = 'asus-rog-strix';

UPDATE "Product" SET "specifications" = '[
    { "name": "Size", "value": "49mm" },
    { "name": "Battery", "value": "Up to 36 hours" },
    { "name": "Water Resistance", "value": "100 meters" },
    { "name": "Compatibility", "value": "iPhone" }
]' WHERE "id" = 'apple-watch-ultra';

UPDATE "Product" SET "specifications" = '[
    { "name": "Connection", "value": "Bluetooth 5.3" },
    { "name": "Battery", "value": "Up to 30 hours" },
    { "name": "Noise Cancelling", "value": "Yes" },
    { "name": "Weight", "value": "254 g" }
]' WHERE "id" = 'sony-wh-1000xm6';

UPDATE "Product" SET "specifications" = '[
    { "name": "Storage", "value": "SSD" },
    { "name": "Resolution", "value": "4K" },
    { "name": "In the Box", "value": "Console, wireless controller, HDMI cable, power cable" }
]' WHERE "id" = 'playstation-6';

UPDATE "Product" SET "specifications" = '[
    { "name": "Resolution", "value": "4K" },
    { "name": "Panel Type", "value": "OLED" },
    { "name": "Refresh Rate", "value": "120Hz" },
    { "name": "System", "value": "Tizen" }
]' WHERE "id" = 'samsung-oled-tv';
