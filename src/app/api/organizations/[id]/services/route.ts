/**
 * POST /api/organizations/[id]/services — crea un servicio del catálogo.
 * Controlador delgado (§3.2): compuerta → Zod → feature. Addon `site.services`.
 */

import { SERVICE_LIMIT_REACHED_CODE } from "@/features/site-services/constants";
import { ServiceFormSchema } from "@/features/site-services/model/service-schema";
import { createService } from "@/features/site-services/service-actions";
import { apiError, apiSuccess } from "@/types";
import { rejectServicesWrite } from "./access";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
	const { id } = await params;
	const rejected = await rejectServicesWrite(request, id);
	if (rejected) return rejected;

	const body = await request.json().catch(() => null);
	const parsed = ServiceFormSchema.safeParse(body);
	if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Datos inválidos", 400);

	try {
		const created = await createService(id, parsed.data);
		if (!created.ok) return apiError(created.message, 409, { code: SERVICE_LIMIT_REACHED_CODE });
		return apiSuccess({ id: created.id });
	} catch (caughtError) {
		console.error("createService failed", caughtError);
		return apiError("No se pudo crear el servicio. ¿Está aplicada la migración?", 500);
	}
}
