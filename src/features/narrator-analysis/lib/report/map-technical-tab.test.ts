import { describe, it, expect } from "vitest";
import { mapTechnicalTab } from "./map-technical-tab";
import { analysis, player } from "./report-fixtures";

describe("mapTechnicalTab · perspectiva", () => {
	it("yo=a: el rival es B; yo=b: el rival es A", () => {
		const a = analysis();
		expect(mapTechnicalTab(a, "a").rival).toMatchObject({ side: "b", name: "Tecos" });
		expect(mapTechnicalTab(a, "b").rival).toMatchObject({ side: "a", name: "Aguilas" });
		expect(mapTechnicalTab(a, "b").me.name).toBe("Tecos");
	});
	it("último duelo se invierte según la perspectiva", () => {
		const a = analysis(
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
		expect(mapTechnicalTab(a, "a").lastDuel).toEqual({ mine: 9, rival: 5, record: "1-0-0" });
		expect(mapTechnicalTab(a, "b").lastDuel).toEqual({ mine: 5, rival: 9, record: "0-0-1" });
	});
	it("sin duelos previos: firstDuel y lastDuel nulo", () => {
		const v = mapTechnicalTab(analysis(), "a");
		expect(v.firstDuel).toBe(true);
		expect(v.lastDuel).toBeNull();
	});
	it("escenarios desde mi lado; null → null", () => {
		const a = analysis();
		expect(mapTechnicalTab(a, "a").stakes.win).toEqual({ kind: "up", position: 3 });
		expect(mapTechnicalTab(a, "b").stakes.draw).toBeNull();
	});
	it("forma del rival con menos de 5 partidos y vacía", () => {
		expect(mapTechnicalTab(analysis({}, { last5: ["W", "L"] }), "a").form).toEqual(["W", "L"]);
		expect(mapTechnicalTab(analysis({}, { last5: [] }), "a").form).toEqual([]);
	});
});

describe("mapTechnicalTab · claves", () => {
	const ids = (v: ReturnType<typeof mapTechnicalTab>) => v.keys.map((k) => k.id);
	it("sin reglas aplicables no hay claves", () => {
		expect(mapTechnicalTab(analysis(), "a").keys).toEqual([]);
	});
	it("rival con menos de 2 partidos no genera claves", () => {
		const v = mapTechnicalTab(
			analysis({}, { defenseRank: 10, record: { wins: 0, draws: 0, losses: 1, played: 1 } }),
			"a",
		);
		expect(v.keys).toEqual([]);
	});
	it("defensa y ataque flojos del rival", () => {
		const v = mapTechnicalTab(analysis({}, { defenseRank: 9, attackRank: 10 }), "a");
		expect(ids(v)).toEqual(["weakDefense", "weakAttack"]);
		expect(v.keys[0].body.values).toMatchObject({ rank: 9, total: 10 });
	});
	it("dependencia de un goleador (≥ 25%)", () => {
		const star = player({ fullName: "Miguel", goals: 4 });
		const v = mapTechnicalTab(analysis({}, { topScorer: star, goalsFor: 10 }), "a");
		expect(ids(v)).toEqual(["scorerDependency"]);
		expect(v.keys[0].title.values).toEqual({ player: "Miguel" });
		const small = mapTechnicalTab(
			analysis({}, { topScorer: player({ goals: 2 }), goalsFor: 10 }),
			"a",
		);
		expect(ids(small)).toEqual([]);
	});
	it("dos goleadores ≥ 40% de sus goles", () => {
		const roster = [player({ fullName: "A1", goals: 2 }), player({ fullName: "A2", goals: 2 })];
		const v = mapTechnicalTab(analysis({}, { roster, goalsFor: 10 }), "a");
		expect(ids(v)).toEqual(["twoScorers"]);
	});
	it("mal momento (≥ 3 derrotas) y racha ganadora (≥ 3)", () => {
		expect(ids(mapTechnicalTab(analysis({}, { last5: ["L", "L", "W", "L", "D"] }), "a"))).toEqual([
			"coldForm",
		]);
		expect(
			ids(mapTechnicalTab(analysis({}, { currentStreak: { type: "W", count: 4 } }), "a")),
		).toEqual(["hotForm"]);
		expect(
			ids(mapTechnicalTab(analysis({}, { currentStreak: { type: "L", count: 4 } }), "a")),
		).toEqual([]);
	});
	it("no repite al goleador: con dependencia, se omite 'dos goleadores'", () => {
		const star = player({ fullName: "A1", goals: 4 });
		const roster = [star, player({ fullName: "A2", goals: 2 })];
		const v = mapTechnicalTab(analysis({}, { topScorer: star, roster, goalsFor: 10 }), "a");
		expect(ids(v)).toEqual(["scorerDependency"]);
	});
	it("máximo 3 claves", () => {
		const v = mapTechnicalTab(
			analysis(
				{},
				{
					defenseRank: 10,
					attackRank: 10,
					topScorer: player({ goals: 5 }),
					goalsFor: 10,
					last5: ["L", "L", "L"],
				},
			),
			"a",
		);
		expect(v.keys).toHaveLength(3);
	});
});

describe("mapTechnicalTab · comparación y amenazas", () => {
	it("barras: por partido relativas al máximo; rankings por posición", () => {
		const v = mapTechnicalTab(
			analysis({ avgGoalsFor: 4, attackRank: 1 }, { avgGoalsFor: 2, attackRank: 10 }),
			"a",
		);
		const gf = v.compare.find((r) => r.id === "goalsFor")!;
		expect([gf.mineWidth, gf.rivalWidth]).toEqual([100, 50]);
		const atk = v.compare.find((r) => r.id === "attack")!;
		expect([atk.mine, atk.mineWidth, atk.rivalWidth]).toEqual(["1°", 100, 10]);
	});
	it("ranking nulo oculta la fila; cero partidos no divide entre 0", () => {
		const v = mapTechnicalTab(
			analysis({ attackRank: null, avgGoalsFor: 0, points: 0 }, { avgGoalsFor: 0, points: 0 }),
			"a",
		);
		expect(v.compare.map((r) => r.id)).not.toContain("attack");
		expect(v.compare.find((r) => r.id === "points")).toMatchObject({ mineWidth: 0, rivalWidth: 0 });
	});
	it("amenazas del rival con su % de los goles; vacío si no hay", () => {
		expect(mapTechnicalTab(analysis(), "a").threats).toEqual([]);
		const t = mapTechnicalTab(
			analysis(
				{},
				{
					goalsFor: 22,
					topScoringThreats: [
						player({ fullName: "Miguel", goals: 4, goalsPerMatch: 1.33, dangerRating: "ALTO" }),
					],
				},
			),
			"a",
		).threats;
		expect(t).toEqual([{ name: "Miguel", goals: 4, perMatch: 1.33, danger: "ALTO", sharePct: 18 }]);
	});
	it("no incluye asistencias, bajas ni tarjetas", () => {
		const out = JSON.stringify(
			mapTechnicalTab(analysis({ suspended: [player()] }, { suspended: [player()] }), "a"),
		);
		expect(out).not.toMatch(/asist|suspen|cardRisk|amarill/i);
	});
});
