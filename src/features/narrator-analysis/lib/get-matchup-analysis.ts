/**
 * features/narrator-analysis/lib/get-matchup-analysis.ts
 *
 * Análisis pre-partido de un par de equipos de una liga: base de la liga →
 * adapter → motor puro, con caché de dos niveles (`analysis-cache.ts`).
 * Es el ÚNICO punto de entrada del flujo BD (página, export PNG/PDF y API).
 * SOLO servidor.
 */

import type { NarratorAnalysis } from "@/entities/narrator/model";
import { getCachedMatchupAnalysis } from "./analysis-cache";

export async function getMatchupAnalysis(
	leagueId: string,
	teamAId: string,
	teamBId: string,
): Promise<NarratorAnalysis | null> {
	if (teamAId === teamBId) return null;
	return getCachedMatchupAnalysis(leagueId, teamAId, teamBId);
}
