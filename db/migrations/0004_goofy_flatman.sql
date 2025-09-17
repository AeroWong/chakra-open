ALTER TABLE "books" RENAME COLUMN "description_url" TO "description";--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "cover_image_url" varchar(500);