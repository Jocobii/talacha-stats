/**
 * PUT /api/organizations/[id]/contact — contacto público de la organización.
 * Controlador delgado (§3.2): auth → Zod → entities. Lo edita el organizer de
 * ESA organización o el owner. Es módulo core: no requiere entitlement.
 */

import { upsertOrgContact } from "@/entities/organization";
import { mapContactToForm } from "@/features/organization-contact/lib/map-contact-form";
import { ContactFormSchema } from "@/features/organization-contact/model/contact-schema";
import { getSessionUserFromRequest, type SessionUser } from "@/shared/lib/auth";
import { apiError, apiSuccess } from "@/types";

type RouteContext = { params: Promise<{ id: string }> };

function canManageOrgContact(user: SessionUser, organizationId: string): boolean {
	return user.role === "owner" || user.organizationId === organizationId;
}

export async function PUT(request: Request, { params }: RouteContext) {
	const user = await getSessionUserFromRequest(request);
	if (!user) return apiError("No autenticado", 401);

	const { id } = await params;
	if (!canManageOrgContact(user, id)) return apiError("Sin permiso", 403);

	const body = await request.json().catch(() => null);
	const parsed = ContactFormSchema.safeParse(body);
	if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Datos inválidos", 400);

	try {
		const saved = await upsertOrgContact(id, parsed.data);
		return apiSuccess(mapContactToForm(saved));
	} catch (caughtError) {
		console.error("upsertOrgContact failed", caughtError);
		return apiError("No se pudo guardar el contacto. ¿Está aplicada la migración?", 500);
	}
}
