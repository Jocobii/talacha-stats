import { describe, it, expect } from "vitest";
import { SupportRequestSchema } from "./support-form-schema";

describe("SupportRequestSchema", () => {
	it("acepta un tema del catálogo y un mensaje válido", () => {
		const result = SupportRequestSchema.safeParse({
			topic: "sorteo",
			message: "  El sorteo no respeta los descansos  ",
			fromPath: "/admin/organizacion/sorteo",
		});

		expect(result.success).toBe(true);
		// El mensaje se recorta.
		expect(result.data?.message).toBe("El sorteo no respeta los descansos");
	});

	it("rechaza un mensaje demasiado corto", () => {
		const result = SupportRequestSchema.safeParse({ topic: "general", message: "ayuda" });
		expect(result.success).toBe(false);
	});

	it("rechaza un mensaje que solo tiene espacios", () => {
		const result = SupportRequestSchema.safeParse({ topic: "general", message: "            " });
		expect(result.success).toBe(false);
	});

	it("rechaza un mensaje demasiado largo", () => {
		const result = SupportRequestSchema.safeParse({ topic: "general", message: "a".repeat(2001) });
		expect(result.success).toBe(false);
	});

	it("rechaza un tema fuera del catálogo", () => {
		const result = SupportRequestSchema.safeParse({
			topic: "facturacion",
			message: "Mensaje de prueba largo",
		});
		expect(result.success).toBe(false);
	});
});
