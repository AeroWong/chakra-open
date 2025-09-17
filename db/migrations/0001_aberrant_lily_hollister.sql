ALTER TABLE "people" ADD COLUMN "bio" text;--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "profile_image_url" varchar(500);--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "social_links" jsonb;--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;