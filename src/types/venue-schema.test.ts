import { describe, expect, it } from "vitest";
import { CreateVenueSchema, UpdateVenueSchema } from "./index";

const BASE = { name: "Cancha Pípila", organizationId: "3f2b7c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f" };

describe("CreateVenueSchema — renta pública (F5)", () => {
	it("sin campos de renta sigue siendo válido (core.venues)", () => {
		expect(CreateVenueSchema.safeParse(BASE).success).toBe(true);
	});

	it("acepta renta completa", () => {
		const parsed = CreateVenueSchema.safeParse({
			...BASE,
			isRentable: true,
			pricePerHour: 600,
			amenities: ["lighting", "parking"],
		});
		expect(parsed.success).toBe(true);
	});

	it("rechaza precio 0, negativo, decimal o mayor a 99,999", () => {
		for (const pricePerHour of [0, -50, 600.5, 100000]) {
			expect(CreateVenueSchema.safeParse({ ...BASE, pricePerHour }).success).toBe(false);
		}
	});

	it("acepta pricePerHour null (sin precio)", () => {
		expect(CreateVenueSchema.safeParse({ ...BASE, pricePerHour: null }).success).toBe(true);
	});

	it("rechaza amenidades desconocidas o repetidas", () => {
		expect(CreateVenueSchema.safeParse({ ...BASE, amenities: ["jacuzzi"] }).success).toBe(false);
		expect(
			CreateVenueSchema.safeParse({ ...BASE, amenities: ["lighting", "lighting"] }).success,
		).toBe(false);
	});

	it("rechaza más de 8 amenidades", () => {
		const nine = Array.from({ length: 9 }, () => "lighting");
		expect(CreateVenueSchema.safeParse({ ...BASE, amenities: nine }).success).toBe(false);
	});
});

describe("UpdateVenueSchema — renta pública (F5)", () => {
	it("permite enviar solo un campo de renta", () => {
		expect(UpdateVenueSchema.safeParse({ isRentable: true }).success).toBe(true);
	});

	it("un body sin campos de renta no los inventa", () => {
		const parsed = UpdateVenueSchema.parse({ name: "Nuevo nombre" });
		expect(parsed.isRentable).toBeUndefined();
		expect(parsed.pricePerHour).toBeUndefined();
		expect(parsed.amenities).toBeUndefined();
	});
});
