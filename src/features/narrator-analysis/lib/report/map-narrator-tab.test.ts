import { describe, it, expect } from "vitest";
import { mapNarratorTab } from "./map-narrator-tab";
import { analysis, player } from "./report-fixtures";

const keys = (a: ReturnType<typeof analysis>) =>
	mapNarratorTab(a).groups.flatMap((g) => g.items.map((i) => i.key));

describe("mapNarratorTab · esenciales", () => {
	it("favorito claro cuando la diferencia supera 10 puntos", () => {
		expect(mapNarratorTab(analysis()).essentials.favorite).toEqual({ side: "a", pct: 52 });
	});
	it("parejo cuando la diferencia es ≤ 10", () => {
		const a = analysis(
			{},
			{},
			{ winProbability: { aWinPct: 40, drawPct: 20, bWinPct: 40, method: "modelo" } },
		);
		expect(mapNarratorTab(a).essentials.favorite).toEqual({ side: "even" });
	});
	it("sin datos: parejo y lowData", () => {
		const a = analysis(
			{},
			{},
			{ winProbability: { aWinPct: 60, drawPct: 10, bWinPct: 30, method: "sin_datos" } },
		);
		const e = mapNarratorTab(a).essentials;
		expect(e.favorite).toEqual({ side: "even" });
		expect(e.lowData).toBe(true);
	});
	it("oculta la predicción si hasData es false", () => {
		const base = analysis();
		const a = { ...base, matchPrediction: { ...base.matchPrediction, hasData: false } };
		expect(mapNarratorTab(a).essentials.prediction).toBeNull();
	});
	it("h2h sin duelos previos no tiene último", () => {
		expect(mapNarratorTab(analysis()).essentials.h2h.last).toBeNull();
	});
});

describe("mapNarratorTab · guion", () => {
	it("apertura: favorito + tabla; sin H2H no hay frase de duelo", () => {
		const k = keys(analysis());
		expect(k).toContain("script.opening.favorite");
		expect(k).toContain("script.opening.table");
		expect(k.some((x) => x.includes("h2h"))).toBe(false);
	});
	it("líder en juego usa la frase de líder", () => {
		expect(keys(analysis({ position: 1 }))).toContain("script.opening.leader");
	});
	it("sin posiciones no hay frase de tabla", () => {
		const k = keys(analysis({ position: null }));
		expect(k).not.toContain("script.opening.table");
		expect(k).not.toContain("script.opening.leader");
	});
	it("h2h: ganó el equipo con más goles; empate usa su propia llave", () => {
		const win = analysis(
			{},
			{},
			{
				headToHead: {
					total: 1,
					aWins: 1,
					draws: 0,
					bWins: 0,
					lastMatch: { date: "d", aGoals: 9, bGoals: 5, result: "" },
				},
			},
		);
		const m = mapNarratorTab(win).groups[0].items.find((i) => i.key === "script.opening.h2hWin");
		expect(m?.values).toMatchObject({ winner: "Aguilas", x: 9, y: 5, n: 1 });
		const draw = analysis(
			{},
			{},
			{
				headToHead: {
					total: 2,
					aWins: 0,
					draws: 2,
					bWins: 0,
					lastMatch: { date: "d", aGoals: 1, bGoals: 1, result: "" },
				},
			},
		);
		expect(keys(draw)).toContain("script.opening.h2hDraw");
	});
	it("forma: racha ≥ 2 tiene prioridad sobre 'viene de ganar'", () => {
		// B sin racha ni victoria reciente, para que su propia frase no ensucie la aserción.
		const k = keys(analysis({ currentStreak: { type: "W", count: 3 } }, { last5: ["D", "D"] }));
		expect(k).toContain("script.form.streak");
		expect(k).not.toContain("script.form.justWon");
	});
	it("forma: sin racha, viene de ganar / perder según last5[0]", () => {
		const k = keys(analysis({ last5: ["W", "L"] }, { last5: ["L", "W"] }));
		expect(k).toContain("script.form.justWon");
		expect(k).toContain("script.form.justLost");
	});
	it("forma: last5 con menos de 2 partidos no genera frase de momento", () => {
		const k = keys(analysis({ last5: ["W"] }, { last5: [] }));
		expect(k).not.toContain("script.form.justWon");
	});
	it("equipo sin partidos no tiene récord; invicto requiere 3 partidos", () => {
		const k = keys(
			analysis(
				{ record: { wins: 0, draws: 0, losses: 0, played: 0 } },
				{ record: { wins: 3, draws: 0, losses: 0, played: 3 } },
			),
		);
		expect(k.filter((x) => x === "script.form.record")).toHaveLength(1);
		expect(k.filter((x) => x === "script.form.unbeaten")).toHaveLength(1);
	});
	it("sin ningún dato de forma se omite el grupo", () => {
		const a = analysis(
			{ record: { wins: 0, draws: 0, losses: 0, played: 0 }, last5: [] },
			{ record: { wins: 0, draws: 0, losses: 0, played: 0 }, last5: [] },
		);
		expect(mapNarratorTab(a).groups.map((g) => g.id)).toEqual(["opening"]);
	});
});

describe("mapNarratorTab · amenazas, simulador y datos curiosos", () => {
	it("amenaza = primer goleador de cada equipo; vacío si no hay", () => {
		expect(mapNarratorTab(analysis()).threats).toEqual([]);
		const t = mapNarratorTab(
			analysis({
				topScoringThreats: [player({ fullName: "Mario", goals: 13, goalsPerMatch: 3.25 })],
			}),
		).threats;
		expect(t).toEqual([{ side: "a", name: "Mario", goals: 13, perMatch: 3.25 }]);
	});
	it("simulador: null → null, sube/baja/se mantiene", () => {
		const rows = mapNarratorTab(analysis()).stakes.rows;
		expect(rows[0]).toMatchObject({
			win: { kind: "up", position: 3 },
			draw: { kind: "stay" },
			loss: { kind: "down", position: 5 },
		});
		expect(rows[1].draw).toBeNull();
	});
	it("mensajes: sube si gana; 'no cambia' solo si todo es igual", () => {
		const msgs = mapNarratorTab(analysis()).stakes.messages.map((m) => m.key);
		expect(msgs).toContain("stakes.climb");
		const safe = analysis(
			{},
			{},
			{
				positionSimulator: {
					teamA: { currentPoints: 1, currentPosition: 4, ifWin: 4, ifDraw: 4, ifLoss: 4 },
					teamB: { currentPoints: 1, currentPosition: 6, ifWin: 6, ifDraw: 6, ifLoss: 6 },
				},
			},
		);
		expect(mapNarratorTab(safe).stakes.messages.map((m) => m.key)).toEqual([
			"stakes.safe",
			"stakes.safe",
		]);
	});
	it("sin datos curiosos aplicables → lista vacía", () => {
		expect(mapNarratorTab(analysis()).facts).toEqual([]);
	});
	it("dato de mala defensa: mejor ataque vs peor defensa", () => {
		const f = mapNarratorTab(
			analysis({ attackRank: 1 }, { defenseRank: 9, avgGoalsAgainst: 4.25 }),
		).facts;
		expect(f[0]).toMatchObject({ value: "4.3", message: { key: "facts.badDefense" } });
	});
	it("goleador dominante y diferencia de gol; máximo 3 datos", () => {
		const scorer = player({ fullName: "Mario", goals: 5 });
		const a = analysis(
			{ attackRank: 1, topScorer: scorer, goalDiff: 12, roster: [scorer, player({ goals: 1 })] },
			{ defenseRank: 10, goalsFor: 3 },
		);
		const f = mapNarratorTab(a).facts;
		expect(f.length).toBeLessThanOrEqual(3);
		expect(f.map((x) => x.message.key)).toEqual(
			expect.arrayContaining(["facts.badDefense", "facts.scorerShare", "facts.twoScorers"]),
		);
	});
	it("los suspendidos no cuentan para 'dos goleadores' ni peligro", () => {
		const susp = player({
			goals: 9,
			suspension: { reason: "red_card", label: "Roja" },
			dangerRating: "ALTO",
		});
		const f = mapNarratorTab(
			analysis({ roster: [susp, player({ goals: 1, dangerRating: "ALTO" })] }, { goalsFor: 2 }),
		).facts;
		expect(f.map((x) => x.message.key)).not.toContain("facts.twoScorers");
		expect(f.map((x) => x.message.key)).not.toContain("facts.dangerCount");
	});
	it("no incluye asistencias, bajas ni tarjetas en ninguna salida", () => {
		const out = JSON.stringify(
			mapNarratorTab(
				analysis({
					suspended: [player()],
					cardRisk: [{ player: "x", yellowsInCycle: 1, threshold: 2, redCards: 0, note: "" }],
				}),
			),
		);
		expect(out).not.toMatch(/asist|suspen|cardRisk|amarill/i);
	});
});

describe("mapNarratorTab · para llenar pausas", () => {
	it("sin contexto de liga no hay grupo filler", () => {
		expect(keys(analysis()).filter((k) => k.startsWith("script.filler"))).toEqual([]);
	});
	it("con contexto, el grupo filler va al final solo si hay frases", () => {
		const ctx = {
			leagueMatches: 20,
			leagueAvgGoals: 4,
			a: {
				played: 5,
				scoringStreak: 5,
				cleanSheets: 1,
				cleanSheetStreak: 0,
				bestWin: null,
				worstLoss: null,
				avgTotalGoals: 4,
				scorersCount: 4,
				scorer: null,
				pointsBehindLeader: 0,
			},
			b: {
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
			},
		};
		const k = mapNarratorTab(analysis(), ctx).groups.flatMap((g) => g.items.map((i) => i.key));
		expect(k).toContain("script.filler.scoringAlways");
	});
});

describe("mapNarratorTab · ranking de ataque y defensa en «cómo llegan»", () => {
	const ranks = (a: ReturnType<typeof analysis>) =>
		mapNarratorTab(a)
			.groups.flatMap((g) => g.items)
			.filter((i) => i.key === "script.form.ranks");
	it("una frase por equipo con su lugar y promedios", () => {
		const a = analysis({
			attackRank: 2,
			defenseRank: 7,
			totalTeams: 10,
			avgGoalsFor: 4.25,
			avgGoalsAgainst: 3,
		});
		const out = ranks(a);
		expect(out).toHaveLength(2);
		expect(out[0].values).toEqual({
			team: "Aguilas",
			attack: 2,
			defense: 7,
			total: 10,
			gf: "4.3",
			ga: "3.0",
		});
	});
	it("sin ranking no se muestra para ese equipo", () => {
		expect(ranks(analysis({ attackRank: null }))).toHaveLength(1);
	});
	it("con menos partidos que la tolerancia no se muestra", () => {
		const record = { wins: 1, draws: 0, losses: 1, played: 2 };
		expect(ranks(analysis({ record }, { record }))).toEqual([]);
	});
});

describe("mapNarratorTab · separación por equipo", () => {
	it("el duelo va primero y luego una tarjeta por equipo, A antes que B", () => {
		const g = mapNarratorTab(analysis()).groups;
		expect(g.map((x) => x.id)).toEqual(["opening", "team", "team"]);
		const teams = g.flatMap((x) => (x.id === "team" ? [{ side: x.side, team: x.team }] : []));
		expect(teams).toEqual([
			{ side: "a", team: "Aguilas" },
			{ side: "b", team: "Tecos" },
		]);
	});
	it("cada tarjeta solo trae frases de su propio equipo", () => {
		const g = mapNarratorTab(analysis()).groups.filter((x) => x.id === "team");
		const owners = g.map((x) => new Set(x.items.map((i) => i.values.team)));
		expect([...owners[0]]).toEqual(["Aguilas"]);
		expect([...owners[1]]).toEqual(["Tecos"]);
	});
	it("un equipo sin datos no genera tarjeta vacía", () => {
		const empty = { record: { wins: 0, draws: 0, losses: 0, played: 0 }, last5: [] };
		const g = mapNarratorTab(analysis({}, empty)).groups.filter((x) => x.id === "team");
		expect(g).toHaveLength(1);
	});
});
