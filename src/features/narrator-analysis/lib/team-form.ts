/**
 * features/narrator-analysis/lib/team-form.ts
 * Forma reciente de un equipo (últimos 5 y racha). Puro. Espera los partidos
 * ya ordenados del más reciente al más antiguo.
 */

import type { TeamStreak } from "@/entities/narrator/model";
import type { BaseMatch } from "../types";

export type FormResult = "W" | "D" | "L";

export function getLast5(teamId: string, matches: BaseMatch[]): FormResult[] {
	return matches
		.filter((m) => m.homeTeamId === teamId || m.awayTeamId === teamId)
		.slice(0, 5)
		.map((m) => {
			const isHome = m.homeTeamId === teamId;
			const goalsFor = isHome ? m.homeScore : m.awayScore;
			const goalsAgainst = isHome ? m.awayScore : m.homeScore;
			if (goalsFor > goalsAgainst) return "W";
			return goalsFor === goalsAgainst ? "D" : "L";
		});
}

/** Racha vigente dentro de los últimos 5; solo cuenta si son 2 o más seguidos. */
export function calcStreak(last5: FormResult[]): TeamStreak | null {
	const [current] = last5;
	if (!current) return null;

	const count = last5.findIndex((r) => r !== current);
	const length = count === -1 ? last5.length : count;
	return length >= 2 ? { type: current, count: length } : null;
}
