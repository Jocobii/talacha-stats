/**
 * features/entitlements/resolve.ts
 *
 * Resuelve los entitlements de una organización en el servidor, en cada request.
 * `cache()` de React solo deduplica DENTRO de un render; la siguiente request
 * vuelve a leer la DB (nunca cachés entre requests, ver arquitectura §4 y §7).
 *
 * Fail-closed: si la query falla, la promesa rechaza y nadie obtiene acceso.
 */

import { cache } from "react";
import { loadActiveEntitlementRows } from "@/entities/entitlement";
import { computeEntitlements, type EntitlementSet } from "@/shared/entitlements";

export const getOrgEntitlements = cache(async (organizationId: string): Promise<EntitlementSet> => {
	const rows = await loadActiveEntitlementRows(organizationId, new Date());
	return computeEntitlements(rows);
});
