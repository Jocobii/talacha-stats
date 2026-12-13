import "server-only";

/**
 * features/org-site/lib/get-org-rentals-view.ts
 *
 * SOLO SERVER. Canchas en renta para `/canchas`. Sin el módulo `site.venue_rentals` no se
 * consulta nada. Solo devuelve canchas con `is_rentable = true`.
 */

import { getOrgPublicVenues } from "@/entities/organization";
import type { OrgSiteFeatures, VenueCardView } from "../types";
import { loadSiteContact } from "./load-site-contact";
import { mapVenueCard } from "./map-venue-card";

/** Sin `site.whatsapp_cta` ni se lee el contacto: el número no sale de la base. */
async function loadRentalsWhatsapp(
	organizationId: string,
	features: OrgSiteFeatures,
): Promise<string | null> {
	if (!features.whatsappCta) return null;
	return (await loadSiteContact(organizationId, features)).whatsapp;
}

export async function getOrgRentalsView(
	organizationId: string,
	features: OrgSiteFeatures,
	messageFor: (venueName: string) => string,
): Promise<VenueCardView[]> {
	if (!features.venueRentals) return [];
	const [venues, whatsapp] = await Promise.all([
		getOrgPublicVenues(organizationId, { includeRental: true }),
		loadRentalsWhatsapp(organizationId, features),
	]);
	return venues
		.filter((venue) => venue.isRentable)
		.map((venue) => mapVenueCard(venue, { whatsapp, messageFor }));
}
