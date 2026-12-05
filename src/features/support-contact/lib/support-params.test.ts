import { describe, it, expect } from "vitest";
import { parseSupportParams } from "./support-params";

describe("parseSupportParams", () => {
	it("acepta una ruta interna de /admin y un tema del catálogo", () => {
		const result = parseSupportParams({
			from: "/admin/leagues/liga-1/reglamento",
			topic: "reglamento",
		});

		expect(result).toEqual({
			fromPath: "/admin/leagues/liga-1/reglamento",
			topic: "reglamento",
		});
	});

	it("cae a los defaults cuando no vienen params", () => {
		const result = parseSupportParams({});

		expect(result).toEqual({ fromPath: "/admin/soporte", topic: "general" });
	});

	it("descarta una URL externa en from y usa el default", () => {
		const result = parseSupportParams({ from: "https://evil.example.com" });

		expect(result.fromPath).toBe("/admin/soporte");
	});

	it("descarta una ruta protocol-relative (//) en from", () => {
		const result = parseSupportParams({ from: "//evil.example.com/admin" });

		expect(result.fromPath).toBe("/admin/soporte");
	});

	it("descarta una ruta que no empieza con /admin", () => {
		const result = parseSupportParams({ from: "/login" });

		expect(result.fromPath).toBe("/admin/soporte");
	});

	it("descarta un from demasiado largo", () => {
		const tooLong = "/admin/" + "a".repeat(250);
		const result = parseSupportParams({ from: tooLong });

		expect(result.fromPath).toBe("/admin/soporte");
	});

	it("cae a 'general' cuando el tema no está en el catálogo", () => {
		const result = parseSupportParams({ topic: "facturacion" });

		expect(result.topic).toBe("general");
	});

	it("toma el primer valor cuando el param llega como arreglo", () => {
		const result = parseSupportParams({
			from: ["/admin/players", "/admin/teams"],
			topic: ["cedula", "sorteo"],
		});

		expect(result).toEqual({ fromPath: "/admin/players", topic: "cedula" });
	});
});
