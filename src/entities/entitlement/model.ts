/**
 * entities/entitlement/model.ts
 *
 * Tipos de fila de organization_entitlements, inferidos del schema Drizzle (§4.1).
 * El catálogo de features y el cálculo viven en shared/entitlements.
 * El schema Zod de entrada (client-safe) vive en features/entitlements/model.
 */

import type { organizationEntitlements } from "@/db/schema";

export type OrganizationEntitlement = typeof organizationEntitlements.$inferSelect;
export type NewOrganizationEntitlement = typeof organizationEntitlements.$inferInsert;

/** Fila completa para la pantalla del owner (todas, vigentes o no). */
export type OrgEntitlementRowDto = Pick<
	OrganizationEntitlement,
	"featureKey" | "effect" | "source" | "startsAt" | "endsAt" | "note" | "updatedAt"
>;
