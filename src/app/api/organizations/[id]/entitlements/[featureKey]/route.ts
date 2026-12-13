/**
 * /api/organizations/[id]/entitlements/[featureKey] — conceder / quitar módulos.
 * Controlador delgado (§3.2): auth → rol owner → Zod → feature. SOLO owner:
 * ni el organizer de esa org puede tocar sus propios módulos.
 */

import { removeEntitlement, setEntitlement } from "@/features/entitlements";
import { SetEntitlementSchema } from "@/features/entitlements/model/set-entitlement-schema";
import type { EntitlementMutationResult } from "@/features/entitlements";
import { getSessionUserFromRequest } from "@/shared/lib/auth";
import { apiError, apiSuccess } from "@/types";

type RouteContext = { params: Promise<{ id: string; featureKey: string }> };

const STATUS_BY_CODE = {
	UNKNOWN_FEATURE: 400,
	CORE_FEATURE: 400,
	INVALID_DATES: 400,
	ORG_NOT_FOUND: 404,
} as const;

function respond(result: EntitlementMutationResult) {
	if (result.ok) return apiSuccess({ ok: true });
	return apiError(result.message, STATUS_BY_CODE[result.code]);
}

export async function PUT(request: Request, { params }: RouteContext) {
	const user = await getSessionUserFromRequest(request);
	if (!user) return apiError("No autenticado", 401);
	if (user.role !== "owner") return apiError("Sin permiso", 403);

	const parsed = SetEntitlementSchema.safeParse(await request.json());
	if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Datos inválidos", 400);

	const { id, featureKey } = await params;
	try {
		return respond(await setEntitlement(id, featureKey, parsed.data, user.id));
	} catch (caughtError) {
		console.error("setEntitlement failed", caughtError);
		return apiError("No se pudo guardar el módulo", 500);
	}
}

export async function DELETE(request: Request, { params }: RouteContext) {
	const user = await getSessionUserFromRequest(request);
	if (!user) return apiError("No autenticado", 401);
	if (user.role !== "owner") return apiError("Sin permiso", 403);

	const { id, featureKey } = await params;
	try {
		return respond(await removeEntitlement(id, featureKey, user.id));
	} catch (caughtError) {
		console.error("removeEntitlement failed", caughtError);
		return apiError("No se pudo quitar el módulo", 500);
	}
}
