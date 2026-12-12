import { isCoreFeature, isFeatureKey, type FeatureKey } from "@/shared/entitlements";
import type { EntitlementMutationFailure } from "../types";

export type FeatureKeyCheck = { ok: true; key: FeatureKey } | EntitlementMutationFailure;

/** Reglas 1–2: la key existe en el catálogo y no es core (red de seguridad, BUSINESS-MODEL §2). */
export function validateFeatureKey(featureKey: string): FeatureKeyCheck {
	if (!isFeatureKey(featureKey)) {
		return { ok: false, code: "UNKNOWN_FEATURE", message: "Módulo desconocido." };
	}
	if (isCoreFeature(featureKey)) {
		return {
			ok: false,
			code: "CORE_FEATURE",
			message: "Las funciones base siempre están incluidas.",
		};
	}
	return { ok: true, key: featureKey };
}
