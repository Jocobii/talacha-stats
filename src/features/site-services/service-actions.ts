/**
 * features/site-services/service-actions.ts
 *
 * Reglas de escritura del catálogo (solo servidor). Quién puede escribir y si el
 * módulo está habilitado se decide ANTES, en el route handler (permiso → requireFeature).
 */

import {
	countSiteServices,
	deleteSiteService,
	insertSiteService,
	updateSiteService,
} from "@/entities/site-service";
import { MAX_SITE_SERVICES, SERVICE_LIMIT_REACHED_CODE } from "./constants";
import type { ServiceValues } from "./types";

export type CreateServiceResult =
	| { ok: true; id: string }
	| { ok: false; code: typeof SERVICE_LIMIT_REACHED_CODE; message: string };

export async function createService(
	organizationId: string,
	values: ServiceValues,
): Promise<CreateServiceResult> {
	if ((await countSiteServices(organizationId)) >= MAX_SITE_SERVICES) {
		return {
			ok: false,
			code: SERVICE_LIMIT_REACHED_CODE,
			message: `Puedes tener hasta ${MAX_SITE_SERVICES} servicios. Elimina o edita uno existente.`,
		};
	}
	const row = await insertSiteService(organizationId, values);
	return { ok: true, id: row.id };
}

/** false = el servicio no existe en esa org. */
export async function updateService(
	organizationId: string,
	serviceId: string,
	values: ServiceValues,
): Promise<boolean> {
	return (await updateSiteService(organizationId, serviceId, values)) !== null;
}

export function removeService(organizationId: string, serviceId: string): Promise<boolean> {
	return deleteSiteService(organizationId, serviceId);
}
