import "server-only";

/**
 * features/org-site/lib/get-org-services-view.ts
 *
 * SOLO SERVER. Servicios públicos de la org. Sin el módulo `site.services` no se
 * consulta nada; sin `site.whatsapp_cta` tampoco se lee el contacto: el número no
 * viaja al cliente de una org que no lo tiene (docs/ENTITLEMENTS-Y-PERMISOS.md).
 */

import { findOrgContactByOrgId } from "@/entities/organization";
import { listActiveSiteServices } from "@/entities/site-service";
import type { OrgSiteFeatures, ServiceCardView } from "../types";
import { mapServiceCards } from "./map-service-cards";

export async function getOrgServicesView(
	organizationId: string,
	features: OrgSiteFeatures,
	messageFor: (title: string) => string,
): Promise<ServiceCardView[]> {
	if (!features.services) return [];
	const [rows, contact] = await Promise.all([
		listActiveSiteServices(organizationId),
		features.whatsappCta ? findOrgContactByOrgId(organizationId) : Promise.resolve(null),
	]);
	return mapServiceCards(rows, contact?.whatsapp ?? null, messageFor);
}
