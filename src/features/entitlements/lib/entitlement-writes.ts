/**
 * features/entitlements/lib/entitlement-writes.ts
 *
 * Operaciones de DB que SIEMPRE corren dentro de una transacción abierta por
 * setEntitlement / removeEntitlement (§3.4). Reciben el `tx` ya creado.
 */

import { and, eq } from "drizzle-orm";
import type { db } from "@/db";
import {
	entitlementEvents,
	organizationEntitlements,
	organizations,
	type EntitlementEventAction,
	type OrganizationEntitlement,
} from "@/db/schema";
import type { SetEntitlementInput } from "../model/set-entitlement-schema";

export type EntitlementTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function organizationExists(tx: EntitlementTx, organizationId: string) {
	const rows = await tx
		.select({ id: organizations.id })
		.from(organizations)
		.where(eq(organizations.id, organizationId))
		.limit(1);
	return rows.length > 0;
}

export async function findEntitlementRow(
	tx: EntitlementTx,
	organizationId: string,
	featureKey: string,
): Promise<OrganizationEntitlement | null> {
	const rows = await tx
		.select()
		.from(organizationEntitlements)
		.where(
			and(
				eq(organizationEntitlements.organizationId, organizationId),
				eq(organizationEntitlements.featureKey, featureKey),
			),
		)
		.limit(1);
	return rows[0] ?? null;
}

type UpsertArgs = {
	organizationId: string;
	featureKey: string;
	input: SetEntitlementInput;
	startsAt: Date | undefined;
	actorUserId: string;
};

/** Upsert por (organization_id, feature_key). Si no se manda startsAt, el update conserva el actual. */
export async function upsertEntitlementRow(tx: EntitlementTx, args: UpsertArgs) {
	const { organizationId, featureKey, input, startsAt, actorUserId } = args;
	const common = {
		effect: input.effect,
		source: input.source,
		endsAt: input.endsAt,
		note: input.note,
		grantedBy: actorUserId,
		updatedAt: new Date(),
	};
	const [row] = await tx
		.insert(organizationEntitlements)
		.values({ organizationId, featureKey, ...common, ...(startsAt ? { startsAt } : {}) })
		.onConflictDoUpdate({
			target: [organizationEntitlements.organizationId, organizationEntitlements.featureKey],
			set: { ...common, ...(startsAt ? { startsAt } : {}) },
		})
		.returning();
	return row;
}

export async function deleteEntitlementRow(
	tx: EntitlementTx,
	organizationId: string,
	featureKey: string,
) {
	await tx
		.delete(organizationEntitlements)
		.where(
			and(
				eq(organizationEntitlements.organizationId, organizationId),
				eq(organizationEntitlements.featureKey, featureKey),
			),
		);
}

type EventArgs = {
	organizationId: string;
	featureKey: string;
	action: EntitlementEventAction;
	before: OrganizationEntitlement | null;
	after: OrganizationEntitlement | null;
	actorUserId: string;
};

/** Solo inserts: la auditoría nunca se actualiza ni se borra. */
export async function insertEntitlementEvent(tx: EntitlementTx, args: EventArgs) {
	await tx.insert(entitlementEvents).values(args);
}
