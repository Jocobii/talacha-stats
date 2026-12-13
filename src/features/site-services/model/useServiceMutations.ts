"use client";

/**
 * features/site-services/model/useServiceMutations.ts
 *
 * Crear / editar / quitar servicios. Sin React Query: el dato vive en el Server
 * Component y `router.refresh()` lo vuelve a pedir (no hay caché de cliente que
 * quede vieja). Si el servidor dice que el módulo ya no está habilitado, también
 * se refresca: la pestaña desaparece sola (receta de entitlements, AGENTS.md).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, type ApiResult } from "@/shared/api/client";
import { isFeatureNotEntitled } from "@/shared/api/feature-errors";
import { notify } from "@/shared/lib/notify";
import { siteServiceUrl, siteServicesUrl } from "../constants";
import type { ServiceFormValues } from "../types";

export function useServiceMutations(organizationId: string) {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	async function run(request: () => Promise<ApiResult<unknown>>, success: string) {
		setPending(true);
		try {
			const result = await request();
			if (!result.ok) {
				if (isFeatureNotEntitled(result)) router.refresh();
				notify.error(result.error);
				return false;
			}
			notify.success(success);
			router.refresh();
			return true;
		} catch (networkError) {
			console.error("[useServiceMutations]", networkError);
			notify.error("Error de red. Intenta de nuevo.");
			return false;
		} finally {
			setPending(false);
		}
	}

	const create = (body: ServiceFormValues) =>
		run(
			() => apiFetch(siteServicesUrl(organizationId), { method: "POST", body }),
			"Servicio creado.",
		);

	const update = (serviceId: string, body: ServiceFormValues) =>
		run(
			() => apiFetch(siteServiceUrl(organizationId, serviceId), { method: "PUT", body }),
			"Servicio guardado.",
		);

	const remove = (serviceId: string) =>
		run(
			() => apiFetch(siteServiceUrl(organizationId, serviceId), { method: "DELETE" }),
			"Servicio eliminado.",
		);

	return { pending, create, update, remove };
}
