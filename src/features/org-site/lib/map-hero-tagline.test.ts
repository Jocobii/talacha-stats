import { describe, expect, it } from "vitest";
import { mapHeroTagline } from "./map-hero-tagline";
import { buildLeagueDto } from "./league-dto.fixture";

const BASE = { city: "Tijuana", venues: 4 };

describe("mapHeroTagline", () => {
	it("usa el «Acerca de» cuando existe (sin espacios de más)", () => {
		const view = mapHeroTagline({ ...BASE, about: "  Ligas para todos.  ", leagues: [] });
		expect(view).toEqual({ kind: "about", text: "Ligas para todos." });
	});

	it("un «Acerca de» en blanco cuenta como vacío", () => {
		const view = mapHeroTagline({ ...BASE, about: "   ", leagues: [buildLeagueDto()] });
		expect(view?.kind).toBe("generated");
	});

	it("sin «Acerca de» y sin ligas → null", () => {
		expect(mapHeroTagline({ ...BASE, about: null, leagues: [] })).toBeNull();
	});

	it("genera con categorías únicas y días ordenados de lunes a domingo", () => {
		const view = mapHeroTagline({
			...BASE,
			about: null,
			leagues: [
				buildLeagueDto({ id: "a", category: "libre", dayOfWeek: "domingo" }),
				buildLeagueDto({ id: "b", category: "femenil", dayOfWeek: "martes" }),
				buildLeagueDto({ id: "c", category: "Libre", dayOfWeek: "martes" }),
			],
		});

		expect(view).toEqual({
			kind: "generated",
			categories: ["Libre", "Femenil"],
			days: ["martes", "domingo"],
			city: "Tijuana",
			venues: 4,
		});
	});

	it("ignora categorías vacías y topa en 3", () => {
		const view = mapHeroTagline({
			...BASE,
			about: null,
			leagues: [
				buildLeagueDto({ id: "1", category: null }),
				buildLeagueDto({ id: "2", category: "libre" }),
				buildLeagueDto({ id: "3", category: "femenil" }),
				buildLeagueDto({ id: "4", category: "mixto" }),
				buildLeagueDto({ id: "5", category: "veteranos" }),
			],
		});

		expect(view?.kind === "generated" && view.categories).toEqual(["Libre", "Femenil", "Mixto"]);
	});
});
