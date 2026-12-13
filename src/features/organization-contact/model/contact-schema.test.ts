import { describe, expect, it } from "vitest";
import { EMPTY_CONTACT_FORM } from "../lib/map-contact-form";
import { ContactFormSchema } from "./contact-schema";

const parse = (patch: Partial<typeof EMPTY_CONTACT_FORM>) =>
	ContactFormSchema.safeParse({ ...EMPTY_CONTACT_FORM, ...patch });

describe("ContactFormSchema", () => {
	it("todo vacío es válido y queda en null", () => {
		const result = parse({});
		expect(result.success).toBe(true);
		if (result.success) expect(Object.values(result.data).every((v) => v === null)).toBe(true);
	});

	it("normaliza el WhatsApp a 52 + 10 dígitos", () => {
		const result = parse({ whatsapp: "664 123 4567" });
		expect(result.success && result.data.whatsapp).toBe("526641234567");
	});

	it("rechaza un WhatsApp incompleto con mensaje claro", () => {
		const result = parse({ whatsapp: "664 123" });
		expect(result.success).toBe(false);
		if (!result.success) expect(result.error.issues[0]?.path[0]).toBe("whatsapp");
	});

	it("correo: minúsculas y validación", () => {
		const ok = parse({ email: " Liga@Correo.COM " });
		expect(ok.success && ok.data.email).toBe("liga@correo.com");
		expect(parse({ email: "no-es-correo" }).success).toBe(false);
	});

	it("redes: solo https y del dominio correcto", () => {
		expect(parse({ instagramUrl: "https://instagram.com/miliga" }).success).toBe(true);
		expect(parse({ instagramUrl: "https://facebook.com/miliga" }).success).toBe(false);
		expect(parse({ facebookUrl: "http://facebook.com/miliga" }).success).toBe(false);
		expect(parse({ mapsUrl: "https://maps.app.goo.gl/abc123" }).success).toBe(true);
	});

	it("límites de texto", () => {
		expect(parse({ about: "a".repeat(281) }).success).toBe(false);
		expect(parse({ businessHours: "a".repeat(121) }).success).toBe(false);
		expect(parse({ about: "a".repeat(280) }).success).toBe(true);
	});
});
