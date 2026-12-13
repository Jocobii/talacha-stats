/**
 * Textos de la tarjeta de cancha del sitio público (home y /canchas). Resueltos en el
 * servidor con i18n (`org.site.venues.*`, `org.venueAmenities.*`) y pasados como props.
 */

import type { getTranslations } from "next-intl/server";
import type { VenueCardLabels } from "@/features/org-site";
import { VENUE_AMENITY_IDS, type VenueAmenityId } from "@/shared/venue-amenities/amenities";

type Translator = Awaited<ReturnType<typeof getTranslations>>;

export function buildVenueCardLabels(t: Translator): VenueCardLabels {
	const amenities = Object.fromEntries(
		VENUE_AMENITY_IDS.map((id) => [id, t(`venueAmenities.${id}`)]),
	) as Record<VenueAmenityId, string>;

	return {
		capacity: (count: number) => t("site.venues.capacity", { count }),
		playedHere: t("site.venues.playedHere"),
		rental: {
			priceFrom: (price: string) => t("site.venues.priceFrom", { price }),
			rent: t("site.venues.rent"),
			askPrice: t("site.venues.askPrice"),
			amenities,
		},
	};
}
