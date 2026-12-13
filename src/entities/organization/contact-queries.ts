/**
 * entities/organization/contact-queries.ts
 *
 * Acceso a datos del contacto público de una organización (1:1, F1).
 * Solo lectura/escritura cruda: la validación vive en features/organization-contact.
 */

import { db } from "@/db";
import {
	organizationContact,
	type NewOrganizationContact,
	type OrganizationContact,
} from "@/db/schema";
import { eq } from "drizzle-orm";

export type OrgContactValues = Omit<NewOrganizationContact, "id" | "organizationId" | "updatedAt">;

/** Contacto por id de organización. null = nunca configurado. */
export async function findOrgContactByOrgId(
	organizationId: string,
): Promise<OrganizationContact | null> {
	const row = await db.query.organizationContact.findFirst({
		where: eq(organizationContact.organizationId, organizationId),
	});
	return row ?? null;
}

/** Crea o actualiza el contacto (1:1 — upsert por organization_id). */
export async function upsertOrgContact(
	organizationId: string,
	values: OrgContactValues,
): Promise<OrganizationContact> {
	const [row] = await db
		.insert(organizationContact)
		.values({ ...values, organizationId })
		.onConflictDoUpdate({
			target: organizationContact.organizationId,
			set: { ...values, updatedAt: new Date() },
		})
		.returning();
	return row;
}
