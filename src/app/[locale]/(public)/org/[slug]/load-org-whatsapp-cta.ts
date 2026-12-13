/**
 * Resuelve en el SERVIDOR el CTA de WhatsApp del sitio público de la org.
 * Sin el módulo `site.whatsapp_cta` ni siquiera se consulta el contacto: el número
 * no viaja al cliente de una org que no lo tiene (docs/ENTITLEMENTS-Y-PERMISOS.md).
 */

import { findOrgContactByOrgId } from "@/entities/organization";
import { mapOrgWhatsappCta, type OrgSiteFeatures, type OrgWhatsappCta } from "@/features/org-site";

export async function loadOrgWhatsappCta(
	organizationId: string,
	features: OrgSiteFeatures,
	message: string,
): Promise<OrgWhatsappCta | null> {
	if (!features.whatsappCta) return null;
	const contact = await findOrgContactByOrgId(organizationId);
	return mapOrgWhatsappCta({ whatsapp: contact?.whatsapp ?? null, message });
}
