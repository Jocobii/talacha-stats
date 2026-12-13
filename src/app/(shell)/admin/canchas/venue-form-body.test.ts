import { describe, expect, it } from "vitest";
import type { FormState } from "./VenueFormFields";
import { buildVenueBody, parsePricePerHour } from "./venue-form-body";

describe("parsePricePerHour", () => {
	it("vacío → null (sin precio)", () => {
		expect(parsePricePerHour("")).toBeNull();
		expect(parsePricePerHour("   ")).toBeNull();
	});

	it("entero dentro de rango → número", () => {
		expect(parsePricePerHour("600")).toBe(600);
		expect(parsePricePerHour("1")).toBe(1);
		expect(parsePricePerHour("99999")).toBe(99999);
	});

	it("0, decimales, negativos, texto o fuera de rango → undefined (inválido)", () => {
		for (const raw of ["0", "12.5", "-3", "abc", "100000", "6 00"]) {
			expect(parsePricePerHour(raw)).toBeUndefined();
		}
	});
});

describe("buildVenueBody", () => {
	const form: FormState = {
		name: " Cancha 1 ",
		address: "",
		city: "",
		capacity: 1,
		color: "#60A5FA",
		notes: "",
		isRentable: true,
		pricePerHour: "600",
		amenities: ["lighting"],
	};

	it("sin módulo no manda campos de renta", () => {
		const body = buildVenueBody(form, { includeRental: false });
		expect(body).not.toHaveProperty("isRentable");
		expect(body).not.toHaveProperty("pricePerHour");
		expect(body).not.toHaveProperty("amenities");
		expect(body.name).toBe("Cancha 1");
	});

	it("con módulo manda renta completa", () => {
		const body = buildVenueBody(form, { includeRental: true });
		expect(body).toMatchObject({ isRentable: true, pricePerHour: 600, amenities: ["lighting"] });
	});

	it("precio vacío viaja como null para limpiar el anterior", () => {
		const body = buildVenueBody({ ...form, pricePerHour: "" }, { includeRental: true });
		expect(body).toMatchObject({ pricePerHour: null });
	});

	it("organizationId solo al crear", () => {
		expect(buildVenueBody(form, { includeRental: false, organizationId: "org-1" })).toMatchObject({
			organizationId: "org-1",
		});
		expect(buildVenueBody(form, { includeRental: false })).not.toHaveProperty("organizationId");
	});
});
