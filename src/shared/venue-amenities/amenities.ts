/**
 * shared/venue-amenities/amenities.ts
 *
 * Catálogo CERRADO de amenidades de una cancha (docs/org-site-servicios/F5). La DB guarda
 * solo el id (`venues.amenities text[]`); el catálogo vive en código, igual que los íconos
 * de servicios. Puro y client-safe: sin JSX, sin DB.
 *
 * `VENUE_AMENITY_LABELS` es el texto del ADMIN (hoy solo en español). El sitio público
 * (F6) resuelve las etiquetas por i18n (`org.venueAmenities.<id>`).
 */

export const VENUE_AMENITY_IDS = [
	"lighting",
	"parking",
	"restrooms",
	"lockers",
	"bleachers",
	"cafeteria",
	"covered",
] as const;

export type VenueAmenityId = (typeof VENUE_AMENITY_IDS)[number];

/** Tope por cancha; lo comparten el schema Zod y el CHECK de la DB. */
export const MAX_VENUE_AMENITIES = 8;

export const VENUE_AMENITY_LABELS: Record<VenueAmenityId, string> = {
	lighting: "Iluminación",
	parking: "Estacionamiento",
	restrooms: "Baños",
	lockers: "Vestidores",
	bleachers: "Gradas",
	cafeteria: "Cafetería",
	covered: "Techada",
};

export function isVenueAmenityId(value: string): value is VenueAmenityId {
	return (VENUE_AMENITY_IDS as readonly string[]).includes(value);
}

/** Valores guardados (texto libre en DB) → ids válidos, sin repetidos y en el mismo orden. */
export function toVenueAmenityIds(values: readonly string[]): VenueAmenityId[] {
	const valid = values.filter(isVenueAmenityId);
	return [...new Set(valid)];
}
