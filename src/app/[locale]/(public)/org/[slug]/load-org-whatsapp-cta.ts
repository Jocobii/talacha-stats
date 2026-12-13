/**
 * Resuelve en el SERVIDOR el CTA de WhatsApp del sitio público de la org.
 * Sin el módulo `site.whatsapp_cta` ni siquiera se consulta el contacto: el número
 * no viaja al cliente de una org que no lo tiene (docs/ENTITLEMENTS-Y-PERMISOS.md).
 */

import { findOrgContactByOrgId } from "@/entities/organization";
// Import directo (no el barrel): el barrel arrastra get-org-home-view (server-only + DB)
// y este loader solo necesita el mapper puro y los tipos.
import { mapOrgWhatsappCta } from "@/features/org-site/lib/map-whatsapp-cta";
import type { OrgSiteFeatures, OrgWhatsappCta } from "@/features/org-site/types";

export async function loadOrgWhatsappCta(
	organizationId: string,
	features: OrgSiteFeatures,
	message: string,
): Promise<OrgWhatsappCta | null> {
	if (!features.whatsappCta) return null;
	const contact = await findOrgContactByOrgId(organizationId);
	return mapOrgWhatsappCta({ whatsapp: contact?.whatsapp ?? null, message });
}
