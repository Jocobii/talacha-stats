/**
 * PUT / DELETE /api/organizations/[id]/services/[serviceId]
 * Edita o elimina un servicio. Siempre acotado a la org de la URL: un serviceId
 * de otra organización responde 404, nunca se toca.
 */

import { ServiceFormSchema } from "@/features/site-services/model/service-schema";
import { removeService, updateService } from "@/features/site-services/service-actions";
import { apiError, apiSuccess } from "@/types";
import { rejectServicesWrite } from "../access";

type RouteContext = { params: Promise<{ id: string; serviceId: string }> };

const NOT_FOUND = "Servicio no encontrado";

export async function PUT(request: Request, { params }: RouteContext) {
	const { id, serviceId } = await params;
	const rejected = await rejectServicesWrite(request, id);
	if (rejected) return rejected;

	const body = await request.json().catch(() => null);
	const parsed = ServiceFormSchema.safeParse(body);
	if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Datos inválidos", 400);

	try {
		if (!(await updateService(id, serviceId, parsed.data))) return apiError(NOT_FOUND, 404);
		return apiSuccess({ id: serviceId });
	} catch (caughtError) {
		console.error("updateService failed", caughtError);
		return apiError("No se pudo guardar el servicio.", 500);
	}
}

export async function DELETE(request: Request, { params }: RouteContext) {
	const { id, serviceId } = await params;
	const rejected = await rejectServicesWrite(request, id);
	if (rejected) return rejected;

	try {
		if (!(await removeService(id, serviceId))) return apiError(NOT_FOUND, 404);
		return apiSuccess({ id: serviceId });
	} catch (caughtError) {
		console.error("removeService failed", caughtError);
		return apiError("No se pudo eliminar el servicio.", 500);
	}
}
