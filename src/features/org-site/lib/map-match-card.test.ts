import { describe, expect, it } from "vitest";
import { mapResultMatch, mapUpcomingMatch } from "./map-match-card";
import type { OrgFeedMatch } from "@/entities/organization";

function buildMatch(overrides: Partial<OrgFeedMatch> = {}): OrgFeedMatch {
	return {
		matchId: "m1",
		leagueName: "Varonil Libre — Temporada 2026",
		leagueSlug: "varonil-libre",
		homeTeamId: "h1",
		homeTeamName: "tigres del valle",
		homeTeamColor: "#112233",
		awayTeamId: "a1",
		awayTeamName: "unidos fc",
		awayTeamColor: null,
		venueName: "Cancha Central",
		kickoffAt: "2026-03-10T02:40:00Z",
		matchDate: "2026-03-09",
		homeScore: null,
		awayScore: null,
		status: "scheduled",
		matchdayNumber: 5,
		isMakeup: false,
		...overrides,
	};
}

describe("mapUpcomingMatch", () => {
	it("arma el leagueLabel 'Liga corta · J{n}' usando el texto antes de ' — '", () => {
		const view = mapUpcomingMatch(buildMatch());
		expect(view.leagueLabel).toBe("Varonil Libre · J5");
	});

	it("usa 'Recuperación' en vez del número de jornada si isMakeup", () => {
		const view = mapUpcomingMatch(buildMatch({ isMakeup: true }));
		expect(view.leagueLabel).toBe("Varonil Libre · Recuperación");
	});

	it("omite el sufijo si no hay jornada ni es recuperación", () => {
		const view = mapUpcomingMatch(buildMatch({ matchdayNumber: null }));
		expect(view.leagueLabel).toBe("Varonil Libre");
	});

	it("titleCasea los nombres de equipo y conserva el color (o null)", () => {
		const view = mapUpcomingMatch(buildMatch());
		expect(view.home).toEqual({ id: "h1", name: "Tigres del Valle", color: "#112233" });
		expect(view.away).toEqual({ id: "a1", name: "Unidos Fc", color: null });
	});

	it("leagueHref es null si no hay slug", () => {
		const view = mapUpcomingMatch(buildMatch({ leagueSlug: null }));
		expect(view.leagueHref).toBeNull();
	});
});

describe("mapResultMatch", () => {
	it("resuelve outcome home/away/draw por marcador", () => {
		expect(
			mapResultMatch(buildMatch({ status: "played", homeScore: 3, awayScore: 1 })).outcome,
		).toBe("home");
		expect(
			mapResultMatch(buildMatch({ status: "played", homeScore: 0, awayScore: 2 })).outcome,
		).toBe("away");
		expect(
			mapResultMatch(buildMatch({ status: "played", homeScore: 1, awayScore: 1 })).outcome,
		).toBe("draw");
	});

	it("noteKey es 'walkover' si el status es walkover, sin importar el marcador", () => {
		const view = mapResultMatch(
			buildMatch({ status: "walkover_home", homeScore: 3, awayScore: 0 }),
		);
		expect(view.isWalkover).toBe(true);
		expect(view.noteKey).toBe("walkover");
	});

	it("noteKey es 'draw' en empate y 'final' en victoria, cuando no es walkover", () => {
		expect(
			mapResultMatch(buildMatch({ status: "played", homeScore: 2, awayScore: 2 })).noteKey,
		).toBe("draw");
		expect(
			mapResultMatch(buildMatch({ status: "played", homeScore: 2, awayScore: 0 })).noteKey,
		).toBe("final");
	});
});
