/**
 * features/org-site/lib/map-venue-rental.ts
 *
 * Renta pública de una cancha (F6). Devuelve null si no hay contexto de renta (módulo
 * `site.venue_rentals` apagado) o la cancha no se renta. El botón de WhatsApp solo existe
 * con número válido; el mensaje lleva el nombre de la cancha y nunca datos del visitante.
 */

import { buildWhatsappUrl } from "@/shared/lib/whatsapp";
import { toVenueAmenityIds } from "@/shared/venue-amenities/amenities";
import type { OrgPublicVenueDto } from "@/entities/organization";
import type { VenueRentalView } from "../types";
import { formatHourlyPrice } from "./format-hourly-price";

export type VenueRentalContext = {
	/** Número guardado de la org (52 + 10 dígitos) o null (sin módulo de WhatsApp / sin número). */
	whatsapp: string | null;
	/** Texto prellenado ya traducido, a partir del nombre visible de la cancha. */
	messageFor: (venueName: string) => string;
};

export function mapVenueRental(
	venue: Pick<OrgPublicVenueDto, "isRentable" | "pricePerHour" | "amenities">,
	venueName: string,
	rentals: VenueRentalContext | undefined,
): VenueRentalView | null {
	if (!rentals || !venue.isRentable) return null;
	const whatsappHref = rentals.whatsapp
		? buildWhatsappUrl(rentals.whatsapp, rentals.messageFor(venueName))
		: null;

	return {
		priceLabel: formatHourlyPrice(venue.pricePerHour),
		amenities: toVenueAmenityIds(venue.amenities),
		whatsappHref,
	};
}
