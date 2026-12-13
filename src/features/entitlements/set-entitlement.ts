/**
 * features/entitlements/set-entitlement.ts
 *
 * Conceder / revocar / editar la vigencia de un módulo (§3.4: una transacción
 * escribe la fila y su evento de auditoría). Solo se llama desde rutas owner-only.
 */

import { db } from "@/db";
import {
	findEntitlementRow,
	insertEntitlementEvent,
	organizationExists,
	upsertEntitlementRow,
} from "./lib/entitlement-writes";
import { validateFeatureKey } from "./lib/validate-feature-key";
import type { SetEntitlementInput } from "./model/set-entitlement-schema";
import type { EntitlementMutationResult } from "./types";

const ORG_NOT_FOUND: EntitlementMutationResult = {
	ok: false,
	code: "ORG_NOT_FOUND",
	message: "Organización no encontrada.",
};

const INVALID_DATES: EntitlementMutationResult = {
	ok: false,
	code: "INVALID_DATES",
	message: "La fecha de fin debe ser posterior a la de inicio.",
};

export async function setEntitlement(
	organizationId: string,
	featureKey: string,
	input: SetEntitlementInput,
	actorUserId: string,
): Promise<EntitlementMutationResult> {
	const check = validateFeatureKey(featureKey);
	if (!check.ok) return check;

	return db.transaction(async (tx) => {
		if (!(await organizationExists(tx, organizationId))) return ORG_NOT_FOUND;

		const before = await findEntitlementRow(tx, organizationId, check.key);
		const effectiveStart = input.startsAt ?? before?.startsAt ?? new Date();
		if (input.endsAt && input.endsAt <= effectiveStart) return INVALID_DATES;

		const after = await upsertEntitlementRow(tx, {
			organizationId,
			featureKey: check.key,
			input,
			startsAt: input.startsAt,
			actorUserId,
		});
		await insertEntitlementEvent(tx, {
			organizationId,
			featureKey: check.key,
			action: "set",
			before,
			after,
			actorUserId,
		});
		return { ok: true };
	});
}
