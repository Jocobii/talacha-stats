/**
 * entities/entitlement/model.ts
 *
 * Tipos de fila de organization_entitlements, inferidos del schema Drizzle (§4.1).
 * El catálogo de features y el cálculo viven en shared/entitlements.
 */

import type { organizationEntitlements } from "@/db/schema";

export type OrganizationEntitlement = typeof organizationEntitlements.$inferSelect;
export type NewOrganizationEntitlement = typeof organizationEntitlements.$inferInsert;
