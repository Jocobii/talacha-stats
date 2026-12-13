/**
 * features/narrator-analysis/lib/analysis-cache.ts
 *
 * Caché de dos niveles del análisis pre-partido (docs/ANALISIS-PREPARTIDO-V2.md §4.4):
 *  - L1 `getCachedLeagueAnalysisBase`: todo lo de la liga, una vez; sirve a
 *    cualquier par de equipos.
 *  - L2 `getCachedMatchupAnalysis`: el reporte de una combinación A→B ya pedida.
 * Ambos comparten el tag de la liga (`invalidateLeagueAnalysis`) y caducan solos
 * a los 10 min como red de seguridad.
 *
 * `todayIso` va en la key porque la vigencia de las suspensiones por tiempo
 * cambia de día sin que nadie escriba. Es la fecha UTC: la misma que usa
 * `getPublicActiveSuspensions` para decidir quién sigue sancionado — si la key
 * usara otra zona, la caché podría servir un día de más o de menos.
 *
 * `unstable_cache` guarda JSON: el valor no puede llevar Map/Set/Date.
 */

import { unstable_cache } from "next/cache";
import type { NarratorAnalysis } from "@/entities/narrator/model";
import { LEAGUE_ANALYSIS_REVALIDATE_SECONDS, leagueAnalysisTag } from "@/entities/narrator/cache";
import { computeNarratorAnalysis } from "../analysis";
import type { LeagueAnalysisBase } from "../types";
import { buildInputFromDb } from "./build-input-from-db";
import { getLeagueAnalysisBase } from "./get-league-analysis-base";

export function analysisCacheDay(now: Date = new Date()): string {
	return now.toISOString().slice(0, 10);
}

/** L1 — base de la liga. `null` si la liga no existe. */
export function getCachedLeagueAnalysisBase(leagueId: string): Promise<LeagueAnalysisBase | null> {
	return unstable_cache(
		() => getLeagueAnalysisBase(leagueId),
		["analysis-base", leagueId, analysisCacheDay()],
		{ tags: [leagueAnalysisTag(leagueId)], revalidate: LEAGUE_ANALYSIS_REVALIDATE_SECONDS },
	)();
}

/**
 * L2 — reporte de una combinación. El orden A/B importa (el reporte no es
 * simétrico: colores, textos), así que no se normaliza la key.
 */
export function getCachedMatchupAnalysis(
	leagueId: string,
	teamAId: string,
	teamBId: string,
): Promise<NarratorAnalysis | null> {
	return unstable_cache(
		async () => {
			const base = await getCachedLeagueAnalysisBase(leagueId);
			if (!base) return null;
			const input = buildInputFromDb(base, teamAId, teamBId);
			return input ? computeNarratorAnalysis(input) : null;
		},
		["analysis-matchup", leagueId, teamAId, teamBId, analysisCacheDay()],
		{ tags: [leagueAnalysisTag(leagueId)], revalidate: LEAGUE_ANALYSIS_REVALIDATE_SECONDS },
	)();
}
