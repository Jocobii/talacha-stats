"use client";

/**
 * features/entitlements/model/useEntitlementMutations.ts
 *
 * Conceder / quitar módulos (solo owner). NO usa React Query: el dato vive en
 * el Server Component y `router.refresh()` lo vuelve a pedir, así no hay caché
 * de cliente que quede vieja (arquitectura §5.3).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, type ApiResult } from "@/shared/api/client";
import { notify } from "@/shared/lib/notify";

/** Body del PUT: fechas como ISO string (JSON). Mismo contrato que SetEntitlementSchema. */
export type EntitlementFormBody = {
	effect: "grant" | "revoke";
	source: "manual" | "pilot" | "trial";
	endsAt: string | null;
	note: string | null;
};

const entitlementUrl = (organizationId: string, featureKey: string) =>
	`/api/organizations/${organizationId}/entitlements/${featureKey}`;

export function useEntitlementMutations(organizationId: string) {
	const router = useRouter();
	const [pendingKey, setPendingKey] = useState<string | null>(null);

	async function run(
		featureKey: string,
		request: () => Promise<ApiResult<unknown>>,
		successMessage: string,
	): Promise<boolean> {
		setPendingKey(featureKey);
		try {
			const result = await request();
			if (!result.ok) {
				notify.error(result.error);
				return false;
			}
			notify.success(successMessage);
			router.refresh();
			return true;
		} catch (networkError) {
			console.error("[useEntitlementMutations]", networkError);
			notify.error("Error de red. Intenta de nuevo.");
			return false;
		} finally {
			setPendingKey(null);
		}
	}

	const save = (featureKey: string, body: EntitlementFormBody) =>
		run(
			featureKey,
			() => apiFetch(entitlementUrl(organizationId, featureKey), { method: "PUT", body }),
			body.effect === "revoke" ? "Módulo revocado." : "Módulo guardado.",
		);

	const remove = (featureKey: string) =>
		run(
			featureKey,
			() => apiFetch(entitlementUrl(organizationId, featureKey), { method: "DELETE" }),
			"Módulo quitado.",
		);

	return { pendingKey, save, remove };
}
