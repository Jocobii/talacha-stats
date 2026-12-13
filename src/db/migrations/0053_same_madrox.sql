CREATE TABLE "organization_contact" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"whatsapp" text,
	"phone" text,
	"email" text,
	"facebook_url" text,
	"instagram_url" text,
	"tiktok_url" text,
	"maps_url" text,
	"about" text,
	"business_hours" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organization_contact_organization_id_unique" UNIQUE("organization_id"),
	CONSTRAINT "chk_org_contact_phones" CHECK (("organization_contact"."whatsapp" IS NULL OR "organization_contact"."whatsapp" ~ '^52[1-9][0-9]{9}$') AND ("organization_contact"."phone" IS NULL OR "organization_contact"."phone" ~ '^52[1-9][0-9]{9}$')),
	CONSTRAINT "chk_org_contact_urls_https" CHECK (("organization_contact"."facebook_url" IS NULL OR "organization_contact"."facebook_url" ~ '^https://') AND ("organization_contact"."instagram_url" IS NULL OR "organization_contact"."instagram_url" ~ '^https://') AND ("organization_contact"."tiktok_url" IS NULL OR "organization_contact"."tiktok_url" ~ '^https://') AND ("organization_contact"."maps_url" IS NULL OR "organization_contact"."maps_url" ~ '^https://')),
	CONSTRAINT "chk_org_contact_lengths" CHECK (("organization_contact"."about" IS NULL OR char_length("organization_contact"."about") <= 280) AND ("organization_contact"."business_hours" IS NULL OR char_length("organization_contact"."business_hours") <= 120))
);
--> statement-breakpoint
ALTER TABLE "organization_contact" ADD CONSTRAINT "organization_contact_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;