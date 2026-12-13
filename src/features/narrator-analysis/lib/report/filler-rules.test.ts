import { describe, it, expect } from "vitest";
import type { MatchContext, TeamContext } from "../../types";
import { fillerMessages as fillerFor } from "./filler-rules";
import { SIDES } from "./report-helpers";
import { analysis } from "./report-fixtures";

const tc = (over: Partial<TeamContext> = {}): TeamContext => ({
	played: 5,
	scoringStreak: 0,
	cleanSheets: 1,
	cleanSheetStreak: 0,
	bestWin: null,
	worstLoss: null,
	avgTotalGoals: 4,
	scorersCount: 4,
	scorer: null,
	pointsBehindLeader: 0,
	...over,
});

const ctx = (
	a: Partial<TeamContext> = {},
	b: Partial<TeamContext> = {},
	over: Partial<MatchContext> = {},
): MatchContext => ({
	leagueMatches: 20,
	leagueAvgGoals: 4,
	a: tc(a),
	b: tc(b),
	...over,
});

/** Frases de ambos equipos juntas (cada regla se prueba con el mismo contexto en A y B). */
const fillerMessages = (a: ReturnType<typeof analysis>, c: MatchContext) =>
	SIDES.flatMap((side) => fillerFor(a, c, side));
const keys = (c: MatchContext) => fillerMessages(analysis(), c).map((m) => m.key);

describe("fillerMessages · datos mínimos", () => {
	it("un equipo promedio sin nada destacable no genera frases", () => {
		expect(keys(ctx())).toEqual([]);
	});
});

describe("fillerMessages · goleador", () => {
	const scorer = { player: "Mario", goals: 7, rank: 1, gapToLeader: 0 };
	it("líder del goleo", () => {
		expect(keys(ctx({ scorer }))).toContain("script.filler.scorerLeader");
	});
	it("segundo lugar con diferencia al líder", () => {
		const m = fillerMessages(
			analysis(),
			ctx({ scorer: { ...scorer, rank: 2, gapToLeader: 2 } }),
		).find((x) => x.key === "script.filler.scorerRank");
		expect(m?.values).toEqual({ player: "Mario", rank: 2, gap: 2 });
	});
	it("fuera del top no se menciona", () => {
		expect(keys(ctx({ scorer: { ...scorer, rank: 4, gapToLeader: 3 } }))).not.toContain(
			"script.filler.scorerRank",
		);
	});
	it("pocos goles no se mencionan aunque lidere", () => {
		expect(keys(ctx({ scorer: { ...scorer, goals: 2 } }))).toEqual([]);
	});
	it("hito: faltan 1 o 2 goles para el siguiente múltiplo de 5", () => {
		const m = fillerMessages(analysis(), ctx({ scorer: { ...scorer, goals: 8, rank: 6 } })).find(
			(x) => x.key === "script.filler.milestone",
		);
		expect(m?.values).toEqual({ player: "Mario", n: 2, goal: 10 });
	});
	it("hito: con goles en múltiplo de 5 apunta al siguiente, solo si está cerca", () => {
		expect(keys(ctx({ scorer: { ...scorer, goals: 5, rank: 6 } }))).not.toContain(
			"script.filler.milestone",
		);
	});
});

describe("fillerMessages · rachas y resultados", () => {
	it("anotó en todos sus partidos", () => {
		expect(keys(ctx({ scoringStreak: 5 }))).toContain("script.filler.scoringAlways");
	});
	it("racha anotando sin cubrir todos los partidos", () => {
		expect(keys(ctx({ scoringStreak: 4 }))).toContain("script.filler.scoringStreak");
	});
	it("nunca dejó la portería en cero", () => {
		expect(keys(ctx({ cleanSheets: 0 }))).toContain("script.filler.noCleanSheet");
	});
	it("racha de porterías en cero", () => {
		expect(keys(ctx({ cleanSheetStreak: 2 }))).toContain("script.filler.cleanSheetStreak");
	});
	it("mejor victoria y peor derrota", () => {
		const out = keys(
			ctx({
				bestWin: { goalsFor: 5, goalsAgainst: 1, opponent: "Lobos" },
				worstLoss: { goalsFor: 0, goalsAgainst: 4, opponent: "Tecos" },
			}),
		);
		expect(out).toEqual(
			expect.arrayContaining(["script.filler.bestWin", "script.filler.worstLoss"]),
		);
	});
});

describe("fillerMessages · promedio, goleadores y liderato", () => {
	it("partidos con muchos goles frente al promedio de la liga", () => {
		expect(keys(ctx({ avgTotalGoals: 6 }))).toContain("script.filler.avgHigh");
	});
	it("partidos con pocos goles", () => {
		expect(keys(ctx({ avgTotalGoals: 2 }))).toContain("script.filler.avgLow");
	});
	it("repartición de goles: muchos o pocos goleadores", () => {
		expect(keys(ctx({ scorersCount: 6 }))).toContain("script.filler.manyScorers");
		expect(keys(ctx({ scorersCount: 2 }))).toContain("script.filler.fewScorers");
		expect(keys(ctx({ scorersCount: 0 }))).not.toContain("script.filler.fewScorers");
	});
	it("a pocos puntos del líder; líder o muy lejos no", () => {
		expect(keys(ctx({ pointsBehindLeader: 2 }))).toContain("script.filler.leaderGap");
		expect(keys(ctx({ pointsBehindLeader: 0 }))).not.toContain("script.filler.leaderGap");
		expect(keys(ctx({ pointsBehindLeader: 9 }))).not.toContain("script.filler.leaderGap");
	});
});

describe("fillerMessages · tolerancia de inicio de temporada", () => {
	const early = {
		played: 2,
		scoringStreak: 2,
		cleanSheets: 0,
		cleanSheetStreak: 2,
		scorersCount: 6,
		pointsBehindLeader: 2,
		avgTotalGoals: 9,
	};
	it("con 2 partidos jugados ninguna regla por equipo se activa", () => {
		const scorer = { player: "Mario", goals: 6, rank: 1, gapToLeader: 0 };
		const c = ctx(
			{ ...early, scorer, bestWin: { goalsFor: 6, goalsAgainst: 0, opponent: "X" } },
			early,
		);
		expect(keys(c)).toEqual([]);
	});
	it("el promedio de la liga necesita suficientes partidos de la liga", () => {
		expect(keys(ctx({ avgTotalGoals: 6 }, {}, { leagueMatches: 3 }))).not.toContain(
			"script.filler.avgHigh",
		);
	});
	it("sin partidos en la liga el promedio no aparece", () => {
		expect(keys(ctx({ avgTotalGoals: 6 }, {}, { leagueMatches: 0, leagueAvgGoals: null }))).toEqual(
			[],
		);
	});
});
