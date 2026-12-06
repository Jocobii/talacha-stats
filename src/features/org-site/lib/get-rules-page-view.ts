import "server-only";

/**
 * features/org-site/lib/get-rules-page-view.ts
 *
 * SOLO SERVER — entrada pública del slice para `/reglamento` (Fase 6,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.2). Reusa `getPublicOrganizationRules`
 * (entities/organization-config) + `mapRules` (ya usado por el home, §7.4) —
 * mismo `RulesView`, sin mapper nuevo: la página solo necesita el reglamento,
 * no el resto de `OrgHomeView`, así que no pasa por `getOrgHomeView`.
 */

import { getPublicOrganizationRules } from "@/entities/organization-config/queries";
import type { RulesView } from "../types";
import { mapRules } from "./map-rules";

export async function getRulesPageView(organizationId: string): Promise<RulesView> {
	const rules = await getPublicOrganizationRules(organizationId);
	return mapRules(rules);
}
