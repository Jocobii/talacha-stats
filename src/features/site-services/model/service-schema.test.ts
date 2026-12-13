import { describe, expect, it } from "vitest";
import { ServiceFormSchema } from "./service-schema";

const BASE = {
	title: "Escuelita infantil",
	description: "",
	icon: "graduation",
	priceLabel: "",
	isActive: true,
};
const parse = (patch: Partial<typeof BASE> = {}) =>
	ServiceFormSchema.safeParse({ ...BASE, ...patch });

describe("ServiceFormSchema", () => {
	it("vacíos opcionales quedan en null y se recorta el título", () => {
		const result = parse({ title: "  Torneos relámpago  " });
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.title).toBe("Torneos relámpago");
			expect(result.data.description).toBeNull();
			expect(result.data.priceLabel).toBeNull();
		}
	});

	it("exige título de al menos 2 caracteres", () => {
		expect(parse({ title: " a " }).success).toBe(false);
	});

	it("rechaza un ícono fuera del catálogo", () => {
		const result = parse({ icon: "rocket" });
		expect(result.success).toBe(false);
		if (!result.success) expect(result.error.issues[0]?.message).toBe("Elige un ícono.");
	});

	it("límites de longitud", () => {
		expect(parse({ title: "a".repeat(81) }).success).toBe(false);
		expect(parse({ description: "a".repeat(281) }).success).toBe(false);
		expect(parse({ priceLabel: "a".repeat(41) }).success).toBe(false);
		expect(parse({ description: "a".repeat(280), priceLabel: "a".repeat(40) }).success).toBe(true);
	});

	it("isActive debe ser booleano", () => {
		expect(ServiceFormSchema.safeParse({ ...BASE, isActive: "true" }).success).toBe(false);
	});
});
