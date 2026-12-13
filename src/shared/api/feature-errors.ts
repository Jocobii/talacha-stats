import { FEATURE_NOT_ENTITLED_CODE } from "@/shared/entitlements";
import type { ApiResult } from "./client";

/** true solo si el backend rechazó la acción porque el módulo no está habilitado para la org. */
export function isFeatureNotEntitled(result: ApiResult<unknown>): boolean {
	return !result.ok && result.code === FEATURE_NOT_ENTITLED_CODE;
}
