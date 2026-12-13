/**
 * entities/site-service/queries.ts
 *
 * Acceso a datos del catálogo de servicios de una org (F3). Toda operación sobre
 * una fila exige organization_id + id: un servicio de otra org nunca se toca.
 * Solo datos crudos; límites y reglas viven en features/site-services.
 */

import { and, asc, count, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { siteServices, type NewSiteService, type SiteService } from "@/db/schema";

export type SiteServiceValues = Omit<
	NewSiteService,
	"id" | "organizationId" | "sortOrder" | "createdAt" | "updatedAt"
>;

/** Todos los servicios de la org (activos y pausados), en orden de aparición. */
export async function listSiteServices(organizationId: string): Promise<SiteService[]> {
	return db
		.select()
		.from(siteServices)
		.where(eq(siteServices.organizationId, organizationId))
		.orderBy(asc(siteServices.sortOrder), asc(siteServices.createdAt));
}

export async function countSiteServices(organizationId: string): Promise<number> {
	const [row] = await db
		.select({ total: count() })
		.from(siteServices)
		.where(eq(siteServices.organizationId, organizationId));
	return row?.total ?? 0;
}

/** Inserta al final de la lista (sort_order = máximo + 1). */
export async function insertSiteService(
	organizationId: string,
	values: SiteServiceValues,
): Promise<SiteService> {
	const [last] = await db
		.select({ top: max(siteServices.sortOrder) })
		.from(siteServices)
		.where(eq(siteServices.organizationId, organizationId));
	const [row] = await db
		.insert(siteServices)
		.values({ ...values, organizationId, sortOrder: (last?.top ?? 0) + 1 })
		.returning();
	return row;
}

export async function updateSiteService(
	organizationId: string,
	serviceId: string,
	values: SiteServiceValues,
): Promise<SiteService | null> {
	const [row] = await db
		.update(siteServices)
		.set({ ...values, updatedAt: new Date() })
		.where(and(eq(siteServices.organizationId, organizationId), eq(siteServices.id, serviceId)))
		.returning();
	return row ?? null;
}

export async function deleteSiteService(
	organizationId: string,
	serviceId: string,
): Promise<boolean> {
	const rows = await db
		.delete(siteServices)
		.where(and(eq(siteServices.organizationId, organizationId), eq(siteServices.id, serviceId)))
		.returning({ id: siteServices.id });
	return rows.length > 0;
}

/** Servicios visibles en el sitio público, en orden de aparición. */
export async function listActiveSiteServices(organizationId: string): Promise<SiteService[]> {
	return db
		.select()
		.from(siteServices)
		.where(and(eq(siteServices.organizationId, organizationId), eq(siteServices.isActive, true)))
		.orderBy(asc(siteServices.sortOrder), asc(siteServices.createdAt));
}

export async function countActiveSiteServices(organizationId: string): Promise<number> {
	const [row] = await db
		.select({ total: count() })
		.from(siteServices)
		.where(and(eq(siteServices.organizationId, organizationId), eq(siteServices.isActive, true)));
	return row?.total ?? 0;
}
