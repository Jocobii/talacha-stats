import { describe, expect, it } from "vitest";
import { mapHeroLeagues } from "./map-hero-leagues";
import { buildLeagueDto } from "./league-dto.fixture";

describe("mapHeroLeagues", () => {
	it("pone primero las de inscripción abierta y luego ordena lunes→domingo", () => {
		const { leagues } = mapHeroLeagues([
			buildLeagueDto({ id: "jue", name: "liga jueves", dayOfWeek: "jueves" }),
			buildLeagueDto({ id: "dom", name: "liga domingo", status: "registration_open" }),
			buildLeagueDto({ id: "lun", name: "liga lunes", dayOfWeek: "lunes" }),
		]);

		expect(leagues.map((l) => l.id)).toEqual(["dom", "lun", "jue"]);
		expect(leagues[0].registrationOpen).toBe(true);
	});

	it("desempata por nombre dentro del mismo día", () => {
		const { leagues } = mapHeroLeagues([
			buildLeagueDto({ id: "b", name: "liga b", dayOfWeek: "martes" }),
			buildLeagueDto({ id: "a", name: "liga a", dayOfWeek: "martes" }),
		]);
		expect(leagues.map((l) => l.id)).toEqual(["a", "b"]);
	});

	it("recorta a 4 y avisa que hay más", () => {
		const days = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado"] as const;
		const cards = days.map((dayOfWeek, i) => buildLeagueDto({ id: `l${i}`, dayOfWeek }));
		const result = mapHeroLeagues(cards);

		expect(result.leagues).toHaveLength(4);
		expect(result.hasMore).toBe(true);
	});

	it("con 4 o menos no hay 'más'", () => {
		const cards = ["lunes", "martes", "jueves", "viernes"].map((dayOfWeek, i) =>
			buildLeagueDto({ id: `l${i}`, dayOfWeek }),
		);
		expect(mapHeroLeagues(cards).hasMore).toBe(false);
	});

	it("omite ligas con día desconocido", () => {
		const { leagues } = mapHeroLeagues([
			buildLeagueDto({ id: "ok" }),
			buildLeagueDto({ id: "mal", dayOfWeek: "someday" }),
		]);
		expect(leagues.map((l) => l.id)).toEqual(["ok"]);
	});

	it("mapea nombre, categoría, href y corte", () => {
		const [league] = mapHeroLeagues([
			buildLeagueDto({
				status: "registration_open",
				registrationCutoffMatchday: 3,
				category: "femenil",
			}),
		]).leagues;

		expect(league).toMatchObject({
			name: "Liga Domingo",
			category: "Femenil",
			href: "/liga-domingo",
			day: "domingo",
			teamsCount: 10,
			registrationOpen: true,
			cutoffMatchday: 3,
		});
	});

	it("href null sin slug y categoría null sin categoría", () => {
		const [league] = mapHeroLeagues([buildLeagueDto({ slug: null, category: null })]).leagues;
		expect(league.href).toBeNull();
		expect(league.category).toBeNull();
	});
});
