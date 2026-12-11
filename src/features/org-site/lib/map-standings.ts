/**
 * features/org-site/lib/map-standings.ts
 *
 * Tabla de posiciones de la página de liga (mockup B1/B2): filas con
 * diferencia de goles y color de zona por posición, y la leyenda de zonas
 * con el rango "sin clasificación" y los pases directos (bye) de liguilla.
 * Los byes replican el contrato de `features/playoffs/lib/bracket-generator`
 * (B = 2/4/8, los mejores sembrados descansan la 1ª ronda) — se replica, no
 * se importa (FSD prohíbe feature→feature, §3.1 AGENTS.md).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { PublicZone } from "@/entities/organization";
import type { StandingsRowView, ZoneLegendItemView } from "../league-page-types";

export type StandingsInputRow = {
	team: { id: string; name: string; color: string | null };
	played: number;
	wins: number;
	draws: number;
	losses: number;
	goalsFor: number;
	goalsAgainst: number;
	points: number;
};

const BRACKET_SIZES = [2, 4, 8] as const;

function zoneFor(zones: PublicZone[], position: number): PublicZone | null {
	return zones.find((z) => position >= z.fromPosition && position <= z.toPosition) ?? null;
}

export function mapStandingsRows(
	rows: StandingsInputRow[],
	zones: PublicZone[],
): StandingsRowView[] {
	return rows.map((row, idx) => ({
		position: idx + 1,
		team: { id: row.team.id, name: titleCase(row.team.name), color: row.team.color },
		played: row.played,
		wins: row.wins,
		draws: row.draws,
		losses: row.losses,
		goalsFor: row.goalsFor,
		goalsAgainst: row.goalsAgainst,
		goalDiff: row.goalsFor - row.goalsAgainst,
		points: row.points,
		zoneColor: zoneFor(zones, idx + 1)?.color ?? null,
	}));
}

/** Pases directos de una zona de `size` equipos: byes y ronda a la que llegan. */
export function computeDirectSeeds(
	size: number,
): Pick<ZoneLegendItemView, "directSeeds" | "directRound"> {
	const bracket = BRACKET_SIZES.find((b) => b >= size);
	if (!bracket || bracket === 2 || bracket === size) return { directSeeds: 0, directRound: null };
	return { directSeeds: bracket - size, directRound: bracket === 8 ? "semis" : "final" };
}

function zoneItem(zone: PublicZone): ZoneLegendItemView {
	return {
		id: zone.id,
		name: zone.name,
		from: zone.fromPosition,
		to: zone.toPosition,
		color: zone.color,
		...computeDirectSeeds(zone.toPosition - zone.fromPosition + 1),
	};
}

/** `teamsCount` = filas de la tabla; si hay posiciones debajo de la última
 * zona se agrega el rango "sin clasificación" (color null). */
export function mapZoneLegend(zones: PublicZone[], teamsCount: number): ZoneLegendItemView[] {
	if (zones.length === 0) return [];
	const items = [...zones].sort((a, b) => a.fromPosition - b.fromPosition).map(zoneItem);
	const lastTo = Math.max(...zones.map((z) => z.toPosition));
	if (teamsCount <= lastTo) return items;
	const rest = { id: "unclassified", name: "", from: lastTo + 1, to: teamsCount, color: null };
	return [...items, { ...rest, directSeeds: 0, directRound: null }];
}
