/**
 * features/narrator-analysis/lib/resolve-matchup-selection.ts
 *
 * Decide qué muestra la página de análisis de una liga según su base de datos y
 * los equipos del URL (`?a=&b=`). PURO: sin red ni `@/db`. Un URL inválido nunca
 * es 404 — cae al selector con un aviso (docs/ANALISIS-PREPARTIDO-V2.md §4.5).
 */

import { z } from "zod";
import type { LeagueAnalysisBase, TeamOption } from "../types";

const uuid = z.string().uuid();

export type SelectionNotice = "sameTeam" | "invalidTeam" | null;

export type MatchupSelection =
	/** La liga aún no tiene ningún partido en-app: no hay nada que analizar. */
	| { kind: "empty" }
	| { kind: "select"; teams: TeamOption[]; teamA: string; teamB: string; notice: SelectionNotice }
	| { kind: "report"; teams: TeamOption[]; teamA: string; teamB: string };

export function listTeamOptions(base: LeagueAnalysisBase): TeamOption[] {
	// `standings` ya viene en orden de tabla: la posición es índice + 1.
	return base.standings.map((s, i) => ({
		id: s.teamId,
		name: s.teamName,
		position: i + 1,
		points: s.points,
		played: s.played,
	}));
}

export function resolveMatchupSelection(
	base: LeagueAnalysisBase,
	rawA: string | undefined,
	rawB: string | undefined,
): MatchupSelection {
	if (base.matches.length === 0) return { kind: "empty" };

	const teams = listTeamOptions(base);
	const teamA = uuid.safeParse(rawA).success ? (rawA as string) : "";
	const teamB = uuid.safeParse(rawB).success ? (rawB as string) : "";
	const select = (notice: SelectionNotice): MatchupSelection => ({
		kind: "select",
		teams,
		teamA,
		teamB,
		notice,
	});

	// Falta uno (o no era un uuid): es el estado normal del formulario, sin aviso.
	if (!teamA || !teamB)
		return select(rawA || rawB ? invalidIfMalformed(rawA, rawB, teamA, teamB) : null);
	if (teamA === teamB) return select("sameTeam");

	const ids = new Set(teams.map((t) => t.id));
	if (!ids.has(teamA) || !ids.has(teamB)) return select("invalidTeam");

	return { kind: "report", teams, teamA, teamB };
}

/** Un valor que vino en el URL pero no es uuid es un enlace roto; uno ausente, no. */
function invalidIfMalformed(
	rawA: string | undefined,
	rawB: string | undefined,
	teamA: string,
	teamB: string,
): SelectionNotice {
	const brokenA = Boolean(rawA) && !teamA;
	const brokenB = Boolean(rawB) && !teamB;
	return brokenA || brokenB ? "invalidTeam" : null;
}
