import "server-only";

/**
 * features/org-site/lib/load-site-contact.ts
 *
 * SOLO SERVER. Una sola lectura de `organization_contact` para el home (hero y
 * rentas). Proyecta únicamente lo que el sitio público puede usar: nunca
 * teléfono ni email. El número de WhatsApp solo se devuelve si la organización
 * tiene `site.whatsapp_cta`; sin el módulo, ni siquiera sale del loader.
 * Reemplaza a `load-rental-whatsapp.ts` (que exigía además `site.venue_rentals`:
 * ese filtro ahora vive en `resolveRentals` de `get-org-home-view.ts`).
 */

import { findOrgContactByOrgId } from "@/entities/organization";
import type { OrgSiteFeatures } from "../types";
import { EMPTY_SITE_CONTACT, type SiteContact } from "./site-contact";

export async function loadSiteContact(
	organizationId: string,
	features: OrgSiteFeatures,
): Promise<SiteContact> {
	const contact = await findOrgContactByOrgId(organizationId);
	if (!contact) return EMPTY_SITE_CONTACT;

	return {
		whatsapp: features.whatsappCta ? (contact.whatsapp ?? null) : null,
		about: contact.about ?? null,
		mapsUrl: contact.mapsUrl ?? null,
		businessHours: contact.businessHours ?? null,
		facebookUrl: contact.facebookUrl ?? null,
		instagramUrl: contact.instagramUrl ?? null,
		tiktokUrl: contact.tiktokUrl ?? null,
	};
}
