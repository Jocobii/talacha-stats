import { describe, expect, it } from "vitest";
import { buildRentalPatch, hasRentalFields } from "./build-rental-patch";

describe("buildRentalPatch", () => {
	it("sin campos de renta devuelve un patch vacío", () => {
		expect(buildRentalPatch({})).toEqual({});
	});

	it("convierte el precio a texto con 2 decimales (numeric de Postgres)", () => {
		expect(buildRentalPatch({ pricePerHour: 600 })).toEqual({ pricePerHour: "600.00" });
	});

	it("pricePerHour null limpia el precio", () => {
		expect(buildRentalPatch({ pricePerHour: null })).toEqual({ pricePerHour: null });
	});

	it("isRentable false se respeta (no se confunde con ausente)", () => {
		expect(buildRentalPatch({ isRentable: false })).toEqual({ isRentable: false });
	});

	it("colapsa amenidades repetidas", () => {
		const patch = buildRentalPatch({ amenities: ["lighting", "parking", "lighting"] });
		expect(patch.amenities).toEqual(["lighting", "parking"]);
	});

	it("amenidades [] vacía la lista", () => {
		expect(buildRentalPatch({ amenities: [] })).toEqual({ amenities: [] });
	});
});

describe("hasRentalFields", () => {
	it("es false sin ningún campo de renta", () => {
		expect(hasRentalFields({})).toBe(false);
	});

	it("es true con cualquiera de los tres, incluso con valores 'vacíos'", () => {
		expect(hasRentalFields({ isRentable: false })).toBe(true);
		expect(hasRentalFields({ pricePerHour: null })).toBe(true);
		expect(hasRentalFields({ amenities: [] })).toBe(true);
	});
});
