-- Recuperación de contraseña del panel admin.
-- NOTA: drizzle-kit generate también propuso DROP de columnas/FKs legacy
-- (match_events, player_profiles, player_registrations, player_season_stats)
-- que ya no están en schema.ts. Es drift previo, NO es parte de este cambio:
-- se dejó fuera a propósito (AGENTS.md §15) y debe atenderse en su propia migración.
ALTER TABLE "users" ADD COLUMN "password_reset_token_hash" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password_reset_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password_changed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_password_reset_token_hash_unique" UNIQUE("password_reset_token_hash");
