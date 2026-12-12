/**
 * entities/entitlement/queries.ts
 * Acceso de LECTURA a DB para organization_entitlements.
 * Las escrituras llegan en E3 (features/entitlements/grant.ts).
 *
 * La vigencia (starts_at / ends_at) se filtra en el WHERE, nunca en memoria
 * (§17): así un trial vencido se apaga solo, sin cron.
 */

import { and, eq, gt, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { organizationEntitlements } from "@/db/schema";
import type { ActiveEntitlementRow } from "@/shared/entitlements";

/** Filas vigentes de la org en el instante `now`. Sin filas → [] (solo core). */
export async function loadActiveEntitlementRows(
	organizationId: string,
	now: Date,
): Promise<ActiveEntitlementRow[]> {
	return db
		.select({
			featureKey: organizationEntitlements.featureKey,
			effect: organizationEntitlements.effect,
		})
		.from(organizationEntitlements)
		.where(
			and(
				eq(organizationEntitlements.organizationId, organizationId),
				lte(organizationEntitlements.startsAt, now),
				or(isNull(organizationEntitlements.endsAt), gt(organizationEntitlements.endsAt, now)),
			),
		);
}
