/**
 * features/entitlements/remove-entitlement.ts
 *
 * Quitar un módulo = borrar la fila: la org vuelve al default (addon apagado).
 * Idempotente: si no hay fila, responde ok SIN registrar evento.
 */

import { db } from "@/db";
import {
	deleteEntitlementRow,
	findEntitlementRow,
	insertEntitlementEvent,
	organizationExists,
} from "./lib/entitlement-writes";
import { validateFeatureKey } from "./lib/validate-feature-key";
import type { EntitlementMutationResult } from "./types";

export async function removeEntitlement(
	organizationId: string,
	featureKey: string,
	actorUserId: string,
): Promise<EntitlementMutationResult> {
	const check = validateFeatureKey(featureKey);
	if (!check.ok) return check;

	return db.transaction(async (tx) => {
		if (!(await organizationExists(tx, organizationId))) {
			return { ok: false, code: "ORG_NOT_FOUND", message: "Organización no encontrada." };
		}
		const before = await findEntitlementRow(tx, organizationId, check.key);
		if (!before) return { ok: true };

		await deleteEntitlementRow(tx, organizationId, check.key);
		await insertEntitlementEvent(tx, {
			organizationId,
			featureKey: check.key,
			action: "removed",
			before,
			after: null,
			actorUserId,
		});
		return { ok: true };
	});
}
