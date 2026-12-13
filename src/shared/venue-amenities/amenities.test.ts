import { describe, expect, it } from "vitest";
import {
	MAX_VENUE_AMENITIES,
	VENUE_AMENITY_IDS,
	VENUE_AMENITY_LABELS,
	isVenueAmenityId,
	toVenueAmenityIds,
} from "./amenities";

describe("catálogo de amenidades de cancha", () => {
	it("ids únicos, cada uno con etiqueta, y caben en el tope", () => {
		expect(new Set(VENUE_AMENITY_IDS).size).toBe(VENUE_AMENITY_IDS.length);
		expect(VENUE_AMENITY_IDS.length).toBeLessThanOrEqual(MAX_VENUE_AMENITIES);
		for (const id of VENUE_AMENITY_IDS) expect(VENUE_AMENITY_LABELS[id].length).toBeGreaterThan(0);
	});

	it("isVenueAmenityId distingue ids válidos", () => {
		expect(isVenueAmenityId("lighting")).toBe(true);
		expect(isVenueAmenityId("jacuzzi")).toBe(false);
	});

	it("toVenueAmenityIds descarta desconocidos y repetidos conservando el orden", () => {
		expect(toVenueAmenityIds(["parking", "jacuzzi", "lighting", "parking"])).toEqual([
			"parking",
			"lighting",
		]);
		expect(toVenueAmenityIds([])).toEqual([]);
	});
});
