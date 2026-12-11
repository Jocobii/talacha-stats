/**
 * entities/organization/lib/derive-league-site-status.ts
 *
 * Lógica pura del estado de una liga para el sitio público de la
 * organización (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §6.4). Separada de
 * `queries.ts` para poder testearla sin tocar `@/db` (§20.3 AGENTS.md).
 *
 * Prioridad (la primera condición que aplica gana):
 *   1. `leagues.status = "finished"`                        → "finished"
 *   2. existe un `playoff_brackets` activo para la liga      → "playoffs"
 *   3. `registrationCutoffMatchday` definido y aún no se     → "registration_open"
 *      alcanza (`lastJornada ?? 0 < registrationCutoffMatchday`)
 *   4. no hay ninguna jornada jugada (`lastJornada == null`) → "not_started"
 *   5. nada de lo anterior                                   → "regular"
 *
 * `getOrgLeagueCards` solo consulta ligas con `status = "active"`, así que en
 * la práctica nunca le pasa `leagueStatus: "finished"` — la rama existe para
 * que esta función siga siendo correcta como pieza reutilizable y quede
 * cubierta por test (el plan la pide explícitamente, §6.4).
 */

export type LeagueSiteStatus =
	"regular" | "playoffs" | "registration_open" | "finished" | "not_started";

export type LeagueSiteStatusInput = {
	/** `leagues.status` crudo ("active" | "finished"). */
	leagueStatus: string;
	/** true si existe un `playoff_brackets` con `status = "active"` para la liga. */
	hasActiveBracket: boolean;
	registrationCutoffMatchday: number | null;
	lastJornada: number | null;
};

export function deriveLeagueSiteStatus(input: LeagueSiteStatusInput): LeagueSiteStatus {
	if (input.leagueStatus === "finished") return "finished";
	if (input.hasActiveBracket) return "playoffs";

	if (
		input.registrationCutoffMatchday != null &&
		(input.lastJornada ?? 0) < input.registrationCutoffMatchday
	) {
		return "registration_open";
	}

	if (input.lastJornada == null) return "not_started";

	return "regular";
}
