import { describe, it, expect } from "vitest";
import { resolveMatchupSelection } from "./resolve-matchup-selection";
import type { LeagueAnalysisBase } from "../types";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const OUT = "33333333-3333-4333-8333-333333333333";

function base(withMatches = true): LeagueAnalysisBase {
	const row = (teamId: string, teamName: string) => ({
		teamId,
		teamName,
		played: 1,
		wins: 0,
		draws: 0,
		losses: 0,
		goalsFor: 0,
		goalsAgainst: 0,
		points: 0,
	});
	return {
		league: { id: "l1", name: "liga", season: "2026" },
		yellowThreshold: 5,
		standings: [row(B, "tiburones"), row(A, "aguilas")],
		matches: withMatches
			? [
					{
						homeTeamId: A,
						awayTeamId: B,
						homeScore: 1,
						awayScore: 0,
						matchDate: "2026-01-01",
						jornada: 1,
					},
				]
			: [],
		lastMatchday: 1,
		roster: [],
		cycles: [],
		suspensions: [],
	};
}

describe("resolveMatchupSelection", () => {
	it("sin partidos en-app la liga está vacía", () => {
		expect(resolveMatchupSelection(base(false), A, B)).toEqual({ kind: "empty" });
	});

	it("sin parámetros muestra el selector sin aviso, equipos en orden de tabla", () => {
		const r = resolveMatchupSelection(base(), undefined, undefined);
		expect(r).toMatchObject({ kind: "select", notice: null, teamA: "", teamB: "" });
		if (r.kind === "select") {
			expect(r.teams.map((t) => t.name)).toEqual(["tiburones", "aguilas"]);
			expect(r.teams[0]).toMatchObject({ position: 1, points: 0, played: 1 });
			expect(r.teams[1].position).toBe(2);
		}
	});

	it("con solo un equipo sigue en el selector sin aviso", () => {
		expect(resolveMatchupSelection(base(), A, undefined)).toMatchObject({
			kind: "select",
			notice: null,
			teamA: A,
		});
	});

	it("el mismo equipo dos veces avisa", () => {
		expect(resolveMatchupSelection(base(), A, A)).toMatchObject({
			kind: "select",
			notice: "sameTeam",
		});
	});

	it("un equipo de otra liga avisa y no es error", () => {
		expect(resolveMatchupSelection(base(), A, OUT)).toMatchObject({
			kind: "select",
			notice: "invalidTeam",
		});
	});

	it("un valor que no es uuid se trata como enlace roto", () => {
		expect(resolveMatchupSelection(base(), "no-es-uuid", B)).toMatchObject({
			kind: "select",
			notice: "invalidTeam",
		});
	});

	it("dos equipos válidos y distintos dan el reporte", () => {
		expect(resolveMatchupSelection(base(), A, B)).toMatchObject({
			kind: "report",
			teamA: A,
			teamB: B,
		});
	});
});
