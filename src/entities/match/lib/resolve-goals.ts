/**
 * entities/match/lib/resolve-goals.ts
 *
 * Goles efectivos de un partido según su status. Fuente única para la tabla de
 * posiciones y el análisis pre-partido: si dos módulos leen el marcador por su
 * cuenta, un W.O. (que siempre vale 3-0) se cuenta distinto en cada uno.
 */

export type ResolvedGoals = { homeGoals: number; awayGoals: number };

/**
 * Los W.O. siempre reportan 3-0 al ganador, sin importar el score almacenado.
 * Cualquier otro status usa el marcador guardado (null → 0).
 */
export function resolveGoals(
	status: string,
	homeScore: number | null,
	awayScore: number | null,
): ResolvedGoals {
	if (status === "walkover_home") return { homeGoals: 3, awayGoals: 0 };
	if (status === "walkover_away") return { homeGoals: 0, awayGoals: 3 };
	return { homeGoals: homeScore ?? 0, awayGoals: awayScore ?? 0 };
}
