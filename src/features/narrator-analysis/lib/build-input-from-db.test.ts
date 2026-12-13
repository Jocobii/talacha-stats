import { describe, it, expect } from "vitest";
import { buildInputFromDb } from "./build-input-from-db";
import { computeNarratorAnalysis } from "../analysis";
import type { LeagueAnalysisBase } from "../types";

function base(over: Partial<LeagueAnalysisBase> = {}): LeagueAnalysisBase {
	return {
		league: { id: "l1", name: "liga lunes", season: "Apertura 2026" },
		yellowThreshold: 5,
		standings: [
			{
				teamId: "a",
				teamName: "aguilas",
				played: 2,
				wins: 2,
				draws: 0,
				losses: 0,
				goalsFor: 5,
				goalsAgainst: 1,
				points: 6,
			},
			{
				teamId: "b",
				teamName: "tiburones",
				played: 2,
				wins: 0,
				draws: 1,
				losses: 1,
				goalsFor: 2,
				goalsAgainst: 4,
				points: 1,
			},
		],
		matches: [
			{
				homeTeamId: "a",
				awayTeamId: "b",
				homeScore: 3,
				awayScore: 0,
				matchDate: "2026-03-02",
				jornada: 2,
			},
			{
				homeTeamId: "b",
				awayTeamId: "a",
				homeScore: 2,
				awayScore: 2,
				matchDate: "2026-02-23",
				jornada: 1,
			},
		],
		lastMatchday: 2,
		roster: [
			{
				teamId: "a",
				playerId: "p1",
				fullName: "ana",
				goals: 4,
				assists: 0,
				yellowCards: 4,
				redCards: 0,
				matchesPlayed: 2,
			},
			{
				teamId: "a",
				playerId: "p2",
				fullName: "beto",
				goals: 1,
				assists: 2,
				yellowCards: 10,
				redCards: 0,
				matchesPlayed: 2,
			},
			{
				teamId: "b",
				playerId: "p3",
				fullName: "cris",
				goals: 2,
				assists: 0,
				yellowCards: 0,
				redCards: 1,
				matchesPlayed: 2,
			},
		],
		cycles: [
			{ playerId: "p1", totalYellows: 4, priorCycles: 0 },
			{ playerId: "p2", totalYellows: 10, priorCycles: 2 },
		],
		suspensions: [],
		...over,
	};
}

describe("buildInputFromDb", () => {
	it("devuelve null si algún equipo no está en la tabla de la liga", () => {
		expect(buildInputFromDb(base(), "a", "otra-liga")).toBeNull();
	});

	it("toma posición y récord de la tabla en-app", () => {
		const input = buildInputFromDb(base(), "a", "b")!;
		expect(input.teamA.position).toBe(1);
		expect(input.teamB.position).toBe(2);
		expect(input.teamA.record).toEqual({ wins: 2, draws: 0, losses: 0, played: 2 });
	});

	it("calcula forma y racha desde los partidos ya ordenados", () => {
		const input = buildInputFromDb(base(), "a", "b")!;
		expect(input.teamA.last5).toEqual(["W", "D"]);
		expect(input.teamA.currentStreak).toBeNull();
	});

	it("calcula el ciclo de amarillas con el umbral de la liga", () => {
		const { teamA } = buildInputFromDb(base(), "a", "b")!;
		const ana = teamA.roster.find((p) => p.playerId === "p1")!;
		expect(ana.yellowsInCycle).toBe(4);
		expect(ana.yellowsToSuspension).toBe(1);
	});

	it("quien ya cumplió sus ciclos (10 amarillas, 2 ciclos, umbral 5) empieza de cero", () => {
		const { teamA } = buildInputFromDb(base(), "a", "b")!;
		const beto = teamA.roster.find((p) => p.playerId === "p2")!;
		expect(beto.yellowsInCycle).toBe(0);
		expect(beto.yellowsToSuspension).toBe(5);
	});

	it("marca al suspendido, dando prioridad a la roja sobre la acumulación", () => {
		const input = buildInputFromDb(
			base({
				suspensions: [
					{ playerId: "p1", reason: "yellow_accumulation" },
					{ playerId: "p1", reason: "red_card" },
				],
			}),
			"a",
			"b",
		)!;
		expect(input.teamA.roster.find((p) => p.playerId === "p1")!.suspension).toEqual({
			reason: "red_card",
			label: "Roja directa",
		});
	});

	it("ordena el roster por contribuciones, luego goles, luego nombre", () => {
		const { teamA } = buildInputFromDb(base(), "a", "b")!;
		expect(teamA.roster.map((p) => p.fullName)).toEqual(["ana", "beto"]);
	});

	it("de punta a punta: un jugador en riesgo y un suspendido llegan al reporte", () => {
		const input = buildInputFromDb(
			base({ suspensions: [{ playerId: "p2", reason: "manual" }] }),
			"a",
			"b",
		)!;
		const { teamA } = computeNarratorAnalysis(input);
		expect(teamA.cardRisk.map((r) => r.player)).toEqual(["ana"]);
		expect(teamA.cardRisk[0].threshold).toBe(5);
		expect(teamA.suspended.map((p) => p.fullName)).toEqual(["beto"]);
	});

	it("el H2H cuenta los partidos del par con el marcador ya resuelto", () => {
		const { headToHead } = computeNarratorAnalysis(buildInputFromDb(base(), "a", "b")!);
		expect(headToHead.total).toBe(2);
		expect(headToHead.aWins).toBe(1);
		expect(headToHead.draws).toBe(1);
	});
});
