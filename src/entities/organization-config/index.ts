/**
 * entities/organization-config/index.ts
 * Exportaciones públicas — SOLO model.ts (client-safe). queries.ts importa
 * @/db y es SOLO server — se importa por ruta directa:
 * `@/entities/organization-config/queries` (mismo patrón que league-config).
 */
export {
	UpdateOrganizationConfigSchema,
	type NewOrganizationConfig,
	type OrganizationConfig,
	type OrganizationConfigDto,
	type UpdateOrganizationConfigInput,
	type PublicOrgRulesDto,
} from "./model";

// Constante client-safe (sin DB) — sitio público (docs/ORG-SITE-
// IMPLEMENTATION-PLAN.md §6.6) y cualquier UI de disciplina/cédula.
export { BLUE_CARD_TEMP_DURATION_MINUTES } from "./constants";
