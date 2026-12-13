/**
 * features/venue-management/lib/build-rental-patch.ts
 *
 * Traduce los campos de renta pública (docs/org-site-servicios/F5) a columnas de `venues`.
 * Función pura: la comparten `createVenue` y `updateVenue`. Un campo ausente (undefined)
 * no se toca; `pricePerHour: null` limpia el precio.
 */

import type { Venue } from "@/db/schema";
import type { UpdateVenueInput } from "@/types";
import { toVenueAmenityIds } from "@/shared/venue-amenities/amenities";

export type RentalFieldsInput = Pick<UpdateVenueInput, "isRentable" | "pricePerHour" | "amenities">;

export type RentalPatch = Partial<Pick<Venue, "isRentable" | "pricePerHour" | "amenities">>;

/** ¿El body toca algo de la renta pública? La ruta lo usa para exigir el módulo. */
export function hasRentalFields(input: RentalFieldsInput): boolean {
	return (
		input.isRentable !== undefined ||
		input.pricePerHour !== undefined ||
		input.amenities !== undefined
	);
}

export function buildRentalPatch(input: RentalFieldsInput): RentalPatch {
	const patch: RentalPatch = {};
	if (input.isRentable !== undefined) patch.isRentable = input.isRentable;
	if (input.pricePerHour !== undefined) {
		patch.pricePerHour = input.pricePerHour === null ? null : input.pricePerHour.toFixed(2);
	}
	if (input.amenities !== undefined) patch.amenities = toVenueAmenityIds(input.amenities);
	return patch;
}
