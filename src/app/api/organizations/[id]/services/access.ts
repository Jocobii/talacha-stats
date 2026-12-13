/**
 * Compuerta común de escritura del catálogo de servicios (F3).
 * Vive en app/ porque combina features distintas (entitlements + site-services),
 * y una feature no puede importar a otra (AGENTS.md §1).
 *
 * Orden fijo: sesión → permiso del usuario → entitlement de la org.
 * puede = entitlement(org) ∧ permission(user); el servidor decide en cada request.
 */

import { requireFeature } from "@/features/entitlements";
import { getSessionUserFromRequest } from "@/shared/lib/auth";
import { apiError } from "@/types";

/** null = autorizado. Cualquier Response = rechazo listo para devolver. */
export async function rejectServicesWrite(
	request: Request,
	organizationId: string,
): Promise<Response | null> {
	const user = await getSessionUserFromRequest(request);
	if (!user) return apiError("No autenticado", 401);

	const canManage = user.role === "owner" || user.organizationId === organizationId;
	if (!canManage) return apiError("Sin permiso", 403);

	const gate = await requireFeature(organizationId, "site.services");
	if (!gate.ok) return apiError(gate.message, 403, { code: gate.code });
	return null;
}
