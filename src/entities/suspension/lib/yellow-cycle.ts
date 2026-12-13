/**
 * entities/suspension/lib/yellow-cycle.ts
 *
 * Regla de acumulación de amarillas — fuente única para el motor de disciplina
 * (`features/discipline`) y el análisis pre-partido. Vive en `entities/` porque
 * una feature no puede importar otra (§3.1).
 *
 * Regla: cada `threshold` amarillas acumuladas en la liga generan una
 * suspensión (un "ciclo"). `priorCycles` es el conteo de suspensiones
 * `yellow_accumulation` ya creadas — aunque se hayan levantado, perdonar la
 * sanción no des-cruza el umbral.
 */

export type YellowCycleInput = {
	/** Amarillas del jugador en toda la liga (solo partidos `played`). */
	totalYellows: number;
	/** Suspensiones `yellow_accumulation` ya creadas, de cualquier status. */
	priorCycles: number;
	/** `league_config.yellow_threshold`. */
	threshold: number;
};

export type YellowCycle = {
	/** Amarillas del ciclo en curso (las que aún no han sancionado). */
	yellowsInCycle: number;
	/**
	 * Amarillas que faltan para la próxima suspensión. `null` si el umbral no es
	 * válido (la liga no lleva acumulación). Nunca es 0 salvo que ya haya ciclos
	 * por sancionar.
	 */
	toNextSuspension: number | null;
	/** Suspensiones que el motor debe crear ahora (>1 si cruzó varios múltiplos). */
	cyclesToIssue: number;
};

export function computeYellowCycle({
	totalYellows,
	priorCycles,
	threshold,
}: YellowCycleInput): YellowCycle {
	if (!Number.isInteger(threshold) || threshold < 1) {
		return { yellowsInCycle: 0, toNextSuspension: null, cyclesToIssue: 0 };
	}

	const reachedCycles = Math.floor(totalYellows / threshold);
	const cyclesToIssue = Math.max(0, reachedCycles - priorCycles);
	const yellowsInCycle = Math.max(0, totalYellows - priorCycles * threshold);
	const toNextSuspension = Math.max(0, (priorCycles + 1) * threshold - totalYellows);

	return { yellowsInCycle, toNextSuspension, cyclesToIssue };
}
