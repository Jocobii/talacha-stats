import { describe, expect, it } from "vitest";
import { mapOrgWhatsappCta } from "./map-whatsapp-cta";

describe("mapOrgWhatsappCta", () => {
	it("sin número → null", () => {
		expect(mapOrgWhatsappCta({ whatsapp: null, message: "Hola" })).toBeNull();
	});

	it("número guardado → link de wa.me", () => {
		expect(mapOrgWhatsappCta({ whatsapp: "526641234567", message: "Hola" })).toEqual({
			href: "https://wa.me/526641234567?text=Hola",
		});
	});

	it("número con formato roto → null (no se arma un link inválido)", () => {
		expect(mapOrgWhatsappCta({ whatsapp: "123", message: "Hola" })).toBeNull();
	});
});
