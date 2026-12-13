import { describe, expect, it } from "vitest";
import { splitHeroName } from "./split-hero-name";

describe("splitHeroName", () => {
	it("parte una palabra con mayúscula intermedia", () => {
		expect(splitHeroName("NovoFut")).toEqual({ lead: "Novo", accent: "Fut", tier: "lg" });
	});

	it("una palabra sin frontera queda en un solo tono", () => {
		expect(splitHeroName("Tijuana")).toEqual({ lead: "Tijuana", accent: null, tier: "lg" });
	});

	it("una sigla se respeta tal cual", () => {
		expect(splitHeroName("FMF")).toEqual({ lead: "FMF", accent: null, tier: "lg" });
	});

	it("una palabra toda en minúsculas se capitaliza", () => {
		expect(splitHeroName("novofut").lead).toBe("Novofut");
		expect(splitHeroName("novofut").accent).toBeNull();
	});

	it("con varias palabras, la última es el acento y el lead termina en espacio", () => {
		const view = splitHeroName("Liga Norte");
		expect(view.lead).toBe("Liga ");
		expect(view.accent).toBe("Norte");
		expect(view.tier).toBe("md");
	});

	it("normaliza espacios repetidos y de los extremos", () => {
		const view = splitHeroName("  liga   norte ");
		expect(view.lead).toBe("Liga ");
		expect(view.accent).toBe("Norte");
	});

	it("un nombre largo usa la escala chica", () => {
		const view = splitHeroName("Asociación Deportiva Municipal de Tijuana");
		expect(view.tier).toBe("sm");
		expect(view.accent).toBe("Tijuana");
	});

	it("nombre vacío no truena", () => {
		expect(splitHeroName("   ")).toEqual({ lead: "", accent: null, tier: "lg" });
	});

	it("los umbrales de escala son 8 y 14 caracteres", () => {
		expect(splitHeroName("Abcdefgh").tier).toBe("lg");
		expect(splitHeroName("Abcdefghi").tier).toBe("md");
		expect(splitHeroName("Abcdefghijklmn").tier).toBe("md");
		expect(splitHeroName("Abcdefghijklmno").tier).toBe("sm");
	});
});
