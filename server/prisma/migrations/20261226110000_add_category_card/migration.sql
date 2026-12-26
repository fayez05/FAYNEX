-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "description" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "image" TEXT NOT NULL DEFAULT '';

-- The first categories had their picture and text inside the pages
UPDATE "Category" SET "image" = 'phones.jpg', "description" = 'Explore our latest smartphones.' WHERE "id" = 'smartphones';
UPDATE "Category" SET "image" = 'laptops.jpg', "description" = 'Powerful laptops for work and gaming.' WHERE "id" = 'laptops';
UPDATE "Category" SET "image" = 'tv.jpg', "description" = 'Enjoy stunning picture and immersive entertainment.' WHERE "id" = 'tvs';
UPDATE "Category" SET "image" = 'smartwatch.jpg', "description" = 'Stay connected wherever you go.' WHERE "id" = 'smart-watches';
UPDATE "Category" SET "image" = 'accessories.jpg', "description" = 'Find useful accessories for your devices.' WHERE "id" = 'accessories';
UPDATE "Category" SET "image" = 'gaming.jpg', "description" = 'Discover consoles and gaming devices.' WHERE "id" = 'gaming';
