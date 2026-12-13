import { describe, it, expect } from "vitest";
import { buildMatchContext } from "./match-context";
import type { BaseMatch, LeagueAnalysisBase } from "../types";

const A = "a";
const B = "b";
const C = "c";
const D = "d";

const row = (teamId: string, teamName: string, points: number) => ({
	teamId,
	teamName,
	played: 0,
	wins: 0,
	draws: 0,
	losses: 0,
	goalsFor: 0,
	goalsAgainst: 0,
	points,
});

const m = (home: string, away: string, hs: number, as: number): BaseMatch => ({
	homeTeamId: home,
	awayTeamId: away,
	homeScore: hs,
	awayScore: as,
	matchDate: "2026-01-01",
	jornada: 1,
});

function base(matches: BaseMatch[], over: Partial<LeagueAnalysisBase> = {}): LeagueAnalysisBase {
	return {
		league: { id: "l", name: "liga", season: "2026" },
		yellowThreshold: 5,
		standings: [
			row(C, "halcones", 9),
			row(A, "aguilas", 6),
			row(B, "tecos", 3),
			row(D, "lobos", 0),
		],
		matches,
		lastMatchday: 3,
		roster: [],
		cycles: [],
		suspensions: [],
		...over,
	};
}

describe("buildMatchContext · equipo", () => {
	it("sin partidos: todo en cero y promedio nulo", () => {
		const c = buildMatchContext(base([]), A, B);
		expect(c.leagueMatches).toBe(0);
		expect(c.leagueAvgGoals).toBeNull();
		expect(c.a).toMatchObject({
			played: 0,
			scoringStreak: 0,
			cleanSheets: 0,
			avgTotalGoals: null,
			bestWin: null,
			worstLoss: null,
		});
	});
	it("racha de gol y de portería en cero desde el partido más reciente", () => {
		const c = buildMatchContext(base([m(A, C, 2, 0), m(D, A, 0, 3), m(A, B, 0, 1)]), A, B);
		expect(c.a.scoringStreak).toBe(2);
		expect(c.a.cleanSheets).toBe(2);
		expect(c.a.cleanSheetStreak).toBe(2);
	});
	it("la racha se corta en el primer partido sin gol", () => {
		const c = buildMatchContext(base([m(A, C, 0, 1), m(D, A, 0, 3)]), A, B);
		expect(c.a.scoringStreak).toBe(0);
	});
	it("mejor victoria y peor derrota solo desde el margen mínimo", () => {
		const c = buildMatchContext(base([m(A, C, 5, 1), m(D, A, 2, 1), m(A, B, 0, 4)]), A, B);
		expect(c.a.bestWin).toEqual({ goalsFor: 5, goalsAgainst: 1, opponent: "Halcones" });
		expect(c.a.worstLoss).toEqual({ goalsFor: 0, goalsAgainst: 4, opponent: "Tecos" });
		const small = buildMatchContext(base([m(A, C, 2, 1)]), A, B);
		expect(small.a.bestWin).toBeNull();
	});
	it("promedio de goles del equipo y de la liga", () => {
		const c = buildMatchContext(base([m(A, C, 2, 2), m(D, B, 0, 0)]), A, B);
		expect(c.a.avgTotalGoals).toBe(4);
		expect(c.leagueAvgGoals).toBe(2);
	});
	it("puntos detrás del líder", () => {
		const c = buildMatchContext(base([]), A, C);
		expect(c.a.pointsBehindLeader).toBe(3);
		expect(c.b.pointsBehindLeader).toBe(0);
	});
});

describe("buildMatchContext · goleo", () => {
	const roster = (teamId: string, playerId: string, goals: number, fullName = playerId) => ({
		teamId,
		playerId,
		fullName,
		goals,
		assists: 0,
		yellowCards: 0,
		redCards: 0,
		matchesPlayed: 3,
	});
	it("lugar en el goleo de la liga, diferencia con el líder y goleadores distintos", () => {
		const r = [
			roster(A, "p1", 5, "mario gomez"),
			roster(A, "p2", 1),
			roster(B, "p3", 8),
			roster(B, "p4", 0),
		];
		const c = buildMatchContext(base([], { roster: r }), A, B);
		expect(c.a.scorer).toEqual({ player: "Mario Gomez", goals: 5, rank: 2, gapToLeader: 3 });
		expect(c.b.scorer).toMatchObject({ rank: 1, gapToLeader: 0 });
		expect(c.a.scorersCount).toBe(2);
		expect(c.b.scorersCount).toBe(1);
	});
	it("los suspendidos no cuentan como goleador a destacar", () => {
		const r = [roster(A, "p1", 9), roster(A, "p2", 3)];
		const c = buildMatchContext(
			base([], { roster: r, suspensions: [{ playerId: "p1", reason: "red_card" }] }),
			A,
			B,
		);
		expect(c.a.scorer).toMatchObject({ goals: 3, rank: 1 });
	});
	it("equipo sin goleadores → null", () => {
		expect(buildMatchContext(base([]), A, B).a.scorer).toBeNull();
	});
});
