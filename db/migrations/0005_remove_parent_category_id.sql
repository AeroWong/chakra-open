-- Remove parent_category_id from book_categories table
-- Drop the foreign key constraint first
ALTER TABLE "book_categories" DROP CONSTRAINT IF EXISTS "book_categories_parent_category_id_book_categories_id_fk";

-- Drop the parent_category_id column
ALTER TABLE "book_categories" DROP COLUMN IF EXISTS "parent_category_id";


