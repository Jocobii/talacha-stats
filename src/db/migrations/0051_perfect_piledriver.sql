CREATE TABLE "organization_entitlements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"feature_key" text NOT NULL,
	"effect" text NOT NULL,
	"source" text NOT NULL,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ends_at" timestamp with time zone,
	"note" text,
	"granted_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_org_entitlements_org_feature" UNIQUE("organization_id","feature_key"),
	CONSTRAINT "chk_entitlement_effect" CHECK ("organization_entitlements"."effect" IN ('grant','revoke')),
	CONSTRAINT "chk_entitlement_source" CHECK ("organization_entitlements"."source" IN ('manual','pilot','trial')),
	CONSTRAINT "chk_entitlement_dates" CHECK ("organization_entitlements"."ends_at" IS NULL OR "organization_entitlements"."ends_at" > "organization_entitlements"."starts_at")
);
--> statement-breakpoint
ALTER TABLE "match_events" DROP CONSTRAINT "match_events_legacy_player_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "player_profiles" DROP CONSTRAINT "player_profiles_claimed_player_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "player_registrations" DROP CONSTRAINT "player_registrations_legacy_player_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "player_season_stats" DROP CONSTRAINT "player_season_stats_legacy_player_id_players_id_fk";
--> statement-breakpoint
DROP INDEX "events_legacy_player_idx";--> statement-breakpoint
DROP INDEX "idx_player_profiles_claimed";--> statement-breakpoint
DROP INDEX "registrations_legacy_player_idx";--> statement-breakpoint
DROP INDEX "pss_legacy_player_idx";--> statement-breakpoint
ALTER TABLE "organization_entitlements" ADD CONSTRAINT "organization_entitlements_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_entitlements" ADD CONSTRAINT "organization_entitlements_granted_by_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_events" DROP COLUMN "legacy_player_id";--> statement-breakpoint
ALTER TABLE "player_profiles" DROP COLUMN "claimed_player_id";--> statement-breakpoint
ALTER TABLE "player_registrations" DROP COLUMN "legacy_player_id";--> statement-breakpoint
ALTER TABLE "player_season_stats" DROP COLUMN "legacy_player_id";