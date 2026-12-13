/**
 * entities/narrator/cache.ts
 *
 * Tag e invalidación de la caché del análisis pre-partido (docs/ANALISIS-PREPARTIDO-V2.md §4.4).
 * Todo lo cacheado de una liga (base L1 y combinaciones L2) comparte UN tag, así
 * que cualquier cambio que afecte el análisis lo expira de golpe.
 *
 * SOLO servidor. Se llama desde `features/` y `app/`, DESPUÉS del commit — nunca
 * dentro de una tx (si la tx hace rollback no hay nada que invalidar) ni desde
 * `entities/` (una entidad no importa a otra, §3.1).
 */

import { revalidateTag } from "next/cache";

/** Red de seguridad si algún punto de escritura olvidó invalidar. Igual que el resto de cachés del repo. */
export const LEAGUE_ANALYSIS_REVALIDATE_SECONDS = 600;

export function leagueAnalysisTag(leagueId: string): string {
	return `analysis:league:${leagueId}`;
}

/**
 * Expira inmediato (no stale-while-revalidate): el narrador abre el análisis
 * justo al cerrar la cédula y no debe ver el dato anterior.
 *
 * Nunca lanza: una escritura de negocio no debe fallar por la caché (fuera de un
 * request — scripts, simulador — `revalidateTag` no tiene contexto y tira).
 */
export function invalidateLeagueAnalysis(leagueId: string): void {
	try {
		revalidateTag(leagueAnalysisTag(leagueId), { expire: 0 });
	} catch (error) {
		console.error("[analysis-cache] no se pudo invalidar", leagueId, error);
	}
}

export function invalidateLeaguesAnalysis(leagueIds: readonly string[]): void {
	for (const leagueId of new Set(leagueIds)) invalidateLeagueAnalysis(leagueId);
}
