CREATE TABLE "site_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"icon" text DEFAULT 'star' NOT NULL,
	"price_label" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_site_service_lengths" CHECK (char_length("site_services"."title") BETWEEN 2 AND 80 AND ("site_services"."description" IS NULL OR char_length("site_services"."description") <= 280) AND ("site_services"."price_label" IS NULL OR char_length("site_services"."price_label") <= 40))
);
--> statement-breakpoint
ALTER TABLE "site_services" ADD CONSTRAINT "site_services_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "site_services_org_sort_idx" ON "site_services" USING btree ("organization_id","sort_order");