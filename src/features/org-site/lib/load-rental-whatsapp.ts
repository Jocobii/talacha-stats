import "server-only";

/**
 * SOLO SERVER. Número de WhatsApp para los botones "Rentar": solo se lee si la org tiene
 * `site.venue_rentals` Y `site.whatsapp_cta`. Sin ambos, el número no viaja al cliente.
 */

import { findOrgContactByOrgId } from "@/entities/organization";
import type { OrgSiteFeatures } from "../types";

export async function loadRentalWhatsapp(
	organizationId: string,
	features: OrgSiteFeatures,
): Promise<string | null> {
	if (!features.venueRentals || !features.whatsappCta) return null;
	const contact = await findOrgContactByOrgId(organizationId);
	return contact?.whatsapp ?? null;
}
