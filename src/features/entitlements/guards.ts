/**
 * features/entitlements/guards.ts
 *
 * Compuertas por módulo. NO revisan permisos del usuario (canManageOrganization):
 * el entitlement es de la org; el permiso es otra capa y se evalúa antes.
 * Si el resolvedor falla, el error se propaga (fail-closed).
 */

import { notFound } from "next/navigation";
import type { FeatureKey } from "@/shared/entitlements";
import { FEATURE_NOT_ENTITLED_CODE, FEATURE_NOT_ENTITLED_MESSAGE } from "./constants";
import { getOrgEntitlements } from "./resolve";

export type FeatureGate =
	{ ok: true } | { ok: false; code: typeof FEATURE_NOT_ENTITLED_CODE; message: string };

export async function requireFeature(
	organizationId: string,
	feature: FeatureKey,
): Promise<FeatureGate> {
	const entitlements = await getOrgEntitlements(organizationId);
	if (entitlements.has(feature)) return { ok: true };
	return { ok: false, code: FEATURE_NOT_ENTITLED_CODE, message: FEATURE_NOT_ENTITLED_MESSAGE };
}

export async function hasFeature(organizationId: string, feature: FeatureKey): Promise<boolean> {
	return (await requireFeature(organizationId, feature)).ok;
}

/** Para pages del hub de un addon: sin entitlement → 404 (decisión §11.2: oculto, no bloqueado). */
export async function requireOrgFeatureOrNotFound(
	organizationId: string,
	feature: FeatureKey,
): Promise<void> {
	if (!(await hasFeature(organizationId, feature))) notFound();
}
