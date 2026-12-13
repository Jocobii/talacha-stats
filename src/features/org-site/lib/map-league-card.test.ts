import { describe, expect, it } from "vitest";
import { mapLeagueCard } from "./map-league-card";
import type { OrgLeagueCardDto } from "@/entities/organization";

function buildLeague(overrides: Partial<OrgLeagueCardDto> = {}): OrgLeagueCardDto {
	return {
		id: "l1",
		slug: "varonil-libre",
		name: "varonil libre",
		category: "libre",
		dayOfWeek: "miercoles",
		season: "2026-A",
		teamsCount: 12,
		lastJornada: 5,
		leader: {
			teamId: "t1",
			teamName: "tigres fc",
			teamColor: "#112233",
			points: 15,
			wins: 5,
			draws: 0,
			losses: 1,
			played: 6,
		},
		topScorer: {
			playerId: "p1",
			fullName: "juan perez",
			goals: 8,
			teamId: "t1",
			teamColor: "#112233",
		},
		status: "regular",
		registrationCutoffMatchday: 2,
		...overrides,
	};
}

describe("mapLeagueCard", () => {
	it("arma chips [categoría, día con acento, temporada]", () => {
		const view = mapLeagueCard(buildLeague());
		expect(view.chips).toEqual(["Libre", "Miércoles", "2026-A"]);
	});

	it("omite la categoría del chip si viene null", () => {
		const view = mapLeagueCard(buildLeague({ category: null }));
		expect(view.chips).toEqual(["Miércoles", "2026-A"]);
	});

	it("arma los links table/scorers/matchday con el slug", () => {
		const view = mapLeagueCard(buildLeague());
		expect(view.links).toEqual({
			table: "/varonil-libre?tab=tabla",
			scorers: "/varonil-libre?tab=goleadores",
			matchday: "/varonil-libre?tab=jornada",
			analysis: "/varonil-libre/analisis",
		});
	});

	it("href y links son null si no hay slug", () => {
		const view = mapLeagueCard(buildLeague({ slug: null }));
		expect(view.href).toBeNull();
		expect(view.links).toBeNull();
	});

	it("leader y topScorer son null cuando vienen null", () => {
		const view = mapLeagueCard(buildLeague({ leader: null, topScorer: null }));
		expect(view.leader).toBeNull();
		expect(view.topScorer).toBeNull();
	});

	it("status conserva la key y el cutoffMatchday", () => {
		const view = mapLeagueCard(
			buildLeague({ status: "registration_open", registrationCutoffMatchday: 3 }),
		);
		expect(view.status).toEqual({ key: "registration_open", cutoffMatchday: 3 });
	});

	it("expone lastJornada (no el cutoff) como jornada actual", () => {
		const view = mapLeagueCard(buildLeague({ lastJornada: 7, registrationCutoffMatchday: 3 }));
		expect(view.lastJornada).toBe(7);
	});

	it("topScorer conserva el equipo para pintar su avatar", () => {
		const view = mapLeagueCard(buildLeague());
		expect(view.topScorer).toEqual({
			fullName: "Juan Perez",
			goals: 8,
			teamId: "t1",
			teamColor: "#112233",
		});
	});
});
