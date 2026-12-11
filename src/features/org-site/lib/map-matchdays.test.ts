import { describe, expect, it } from "vitest";
import type { PublicMatchday, PublicMatchInfo } from "@/entities/organization";
import { mapMatchRow, mapMatchdays } from "./map-matchdays";

function match(overrides: Partial<PublicMatchInfo> = {}): PublicMatchInfo {
	return {
		matchId: "m1",
		homeTeamId: "h",
		homeTeamName: "tigres del valle",
		homeTeamColor: "#f59e0b",
		awayTeamId: "a",
		awayTeamName: "unidos fc",
		awayTeamColor: null,
		venueName: "cancha pipila",
		kickoffAt: "2026-12-03T03:40:00.000Z",
		homeScore: 3,
		awayScore: 2,
		status: "played",
		isMakeup: false,
		makeupFromMatchday: null,
		...overrides,
	};
}

function matchday(id: string, number: number, matches: PublicMatchInfo[]): PublicMatchday {
	return {
		id,
		number,
		phase: "regular",
		scheduledDate: "2026-12-02",
		status: "published",
		matches,
		recentlyUpdated: false,
		lastConfirmedAt: null,
	};
}

describe("mapMatchRow", () => {
	it("marcador, perdedor, hora local y nombres en title case", () => {
		const row = mapMatchRow(match(), "2026-12-02");
		expect(row.time).toBe("19:40");
		expect(row.home).toMatchObject({
			score: 3,
			isLoser: false,
			team: { name: "Tigres del Valle" },
		});
		expect(row.away).toMatchObject({ score: 2, isLoser: true });
		expect(row.isWalkover).toBe(false);
	});

	it("W.O. cuenta 3-0 para el ganador", () => {
		const row = mapMatchRow(match({ status: "walkover_away", homeScore: null }), "2026-12-02");
		expect([row.home.score, row.away.score]).toEqual([0, 3]);
		expect(row.isWalkover).toBe(true);
	});

	it("partido sin jugar no tiene marcador ni perdedor", () => {
		const row = mapMatchRow(match({ status: "scheduled", homeScore: null }), "2026-12-02");
		expect(row.home).toMatchObject({ score: null, isLoser: false });
		expect(row.away.score).toBeNull();
	});

	it("recuperación: jornada original y fecha del partido", () => {
		const row = mapMatchRow(match({ isMakeup: true, makeupFromMatchday: 3 }), "2026-12-02");
		expect(row.makeup).toEqual({ fromMatchday: 3, dateLabel: "Mié 2 dic" });
	});
});

describe("mapMatchdays", () => {
	const played = matchday("j5", 5, [match(), match({ matchId: "m2", homeScore: 1, awayScore: 1 })]);
	const upcoming = matchday("j6", 6, [
		match({ status: "scheduled", homeScore: null, awayScore: null }),
	]);

	it("abre en la última jugada y marca la próxima", () => {
		const view = mapMatchdays([played, upcoming]);
		expect(view.defaultIndex).toBe(0);
		expect(view.nextIndex).toBe(1);
		expect(view.items[1].isNext).toBe(true);
	});

	it("suma goles, cuenta partidos y separa recuperaciones", () => {
		const md = matchday("j5", 5, [match(), match({ matchId: "r", isMakeup: true })]);
		const [item] = mapMatchdays([md]).items;
		expect(item).toMatchObject({ goals: 10, matchCount: 1, dateLabel: "Mié 2 dic" });
		expect(item.makeups).toHaveLength(1);
	});

	it("cancha común o null si varía", () => {
		const mixed = matchday("x", 1, [match(), match({ matchId: "m2", venueName: "el llano" })]);
		const view = mapMatchdays([played, mixed]);
		expect(view.items[0].venueLabel).toBe("Cancha Pipila");
		expect(view.items[1].venueLabel).toBeNull();
	});

	it("sin jugadas abre en la próxima; sin jornadas no hay próxima", () => {
		expect(mapMatchdays([upcoming]).defaultIndex).toBe(0);
		expect(mapMatchdays([])).toEqual({ items: [], defaultIndex: 0, nextIndex: null });
	});
});
