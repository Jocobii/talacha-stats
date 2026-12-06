/**
 * entities/search/model.ts
 *
 * Tipos client-safe del buscador universal por organización
 * (docs/UNIVERSAL-SEARCH.md). Sin `rule` todavía: no existe columna de texto
 * libre de reglamento en el schema (§8.3 del doc) — se agrega cuando exista.
 */

export type SearchHitKind = "team" | "league" | "player" | "suspension" | "venue";

type BaseHit = {
	id: string;
	title: string;
	subtitle: string | null;
	url: string;
	score: number;
	/** Solo para `player` (docs/UNIVERSAL-SEARCH.md, pedido de Jocobi dic 2026):
	 * cantidad de equipos ACTIVOS a los que pertenece en esta org. `null` para
	 * el resto de los kinds. 1 equipo -> `subtitle` ya trae su nombre; más de
	 * uno -> el cliente muestra el conteo en vez del nombre de un solo equipo. */
	teamCount: number | null;
};

export type TeamSearchHit = BaseHit & { kind: "team" };
export type LeagueSearchHit = BaseHit & { kind: "league" };
export type PlayerSearchHit = BaseHit & { kind: "player" };
export type SuspensionSearchHit = BaseHit & { kind: "suspension" };
export type VenueSearchHit = BaseHit & { kind: "venue" };

export type SearchHit =
	TeamSearchHit | LeagueSearchHit | PlayerSearchHit | SuspensionSearchHit | VenueSearchHit;
