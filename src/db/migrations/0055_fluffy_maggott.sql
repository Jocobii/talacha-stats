ALTER TABLE "venues" ADD COLUMN "price_per_hour" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "venues" ADD COLUMN "amenities" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "venues" ADD COLUMN "is_rentable" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "venues" ADD CONSTRAINT "chk_venue_price_per_hour" CHECK ("venues"."price_per_hour" IS NULL OR "venues"."price_per_hour" > 0);--> statement-breakpoint
ALTER TABLE "venues" ADD CONSTRAINT "chk_venue_amenities_max" CHECK (cardinality("venues"."amenities") <= 8);