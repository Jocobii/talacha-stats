import "server-only";

/**
 * features/org-site/lib/get-org-rentals-view.ts
 *
 * SOLO SERVER. Canchas en renta para `/canchas`. Sin el módulo `site.venue_rentals` no se
 * consulta nada. Solo devuelve canchas con `is_rentable = true`.
 */

import { getOrgPublicVenues } from "@/entities/organization";
import type { OrgSiteFeatures, VenueCardView } from "../types";
import { loadRentalWhatsapp } from "./load-rental-whatsapp";
import { mapVenueCard } from "./map-venue-card";

export async function getOrgRentalsView(
	organizationId: string,
	features: OrgSiteFeatures,
	messageFor: (venueName: string) => string,
): Promise<VenueCardView[]> {
	if (!features.venueRentals) return [];
	const [venues, whatsapp] = await Promise.all([
		getOrgPublicVenues(organizationId, { includeRental: true }),
		loadRentalWhatsapp(organizationId, features),
	]);
	return venues
		.filter((venue) => venue.isRentable)
		.map((venue) => mapVenueCard(venue, { whatsapp, messageFor }));
}
