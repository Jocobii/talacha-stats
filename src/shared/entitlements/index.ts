/**
 * shared/entitlements — catálogo de features y cálculo de entitlements por
 * organización (docs/ENTITLEMENTS-Y-PERMISOS.md). Todo el módulo es PURO y
 * client-safe: sin @/db, sin React, sin next/headers.
 */

export {
	CORE_FEATURE_KEYS,
	FEATURES,
	FEATURE_KEYS,
	getFeatureDependencies,
	isCoreFeature,
	isFeatureKey,
	type FeatureCategory,
	type FeatureDef,
	type FeatureKey,
	type FeatureTier,
} from "./features";
export {
	computeEntitlements,
	type ActiveEntitlementRow,
	type EntitlementEffect,
	type EntitlementSet,
} from "./compute";
export { FEATURE_NOT_ENTITLED_CODE, FEATURE_NOT_ENTITLED_MESSAGE } from "./errors";
