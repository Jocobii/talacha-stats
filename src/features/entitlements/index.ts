export { FEATURE_NOT_ENTITLED_CODE, FEATURE_NOT_ENTITLED_MESSAGE } from "./constants";
export {
	hasFeature,
	requireFeature,
	requireOrgFeatureOrNotFound,
	type FeatureGate,
} from "./guards";
export { getOrgEntitlements } from "./resolve";
export { removeEntitlement } from "./remove-entitlement";
export { setEntitlement } from "./set-entitlement";
export type { EntitlementMutationFailureCode, EntitlementMutationResult } from "./types";
export { mapEntitlementAdminView } from "./lib/map-entitlement-admin-view";
export type {
	EntitlementAdminItem,
	EntitlementAdminView,
	EntitlementRowStatus,
} from "./lib/map-entitlement-admin-view";
