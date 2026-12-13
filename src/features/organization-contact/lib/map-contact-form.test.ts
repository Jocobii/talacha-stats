import { describe, expect, it } from "vitest";
import type { OrganizationContact } from "@/db/schema";
import { EMPTY_CONTACT_FORM, mapContactToForm } from "./map-contact-form";

const row: OrganizationContact = {
	id: "c1",
	organizationId: "o1",
	whatsapp: "526641234567",
	phone: null,
	email: "liga@correo.com",
	facebookUrl: null,
	instagramUrl: "https://instagram.com/miliga",
	tiktokUrl: null,
	mapsUrl: null,
	about: "Fut 7 desde 2015",
	businessHours: null,
	updatedAt: new Date("2026-12-12T00:00:00Z"),
};

describe("mapContactToForm", () => {
	it("sin fila → formulario vacío", () => {
		expect(mapContactToForm(null)).toEqual(EMPTY_CONTACT_FORM);
	});

	it("formatea teléfonos y convierte null en cadena vacía", () => {
		const form = mapContactToForm(row);
		expect(form.whatsapp).toBe("664 123 4567");
		expect(form.phone).toBe("");
		expect(form.instagramUrl).toBe("https://instagram.com/miliga");
		expect(form.businessHours).toBe("");
	});
});
