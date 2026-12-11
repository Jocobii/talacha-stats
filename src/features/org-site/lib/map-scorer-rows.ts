/**
 * features/org-site/lib/map-scorer-rows.ts
 *
 * Filas de la pestaña "Goleadores" (mockup B1/B2). Los datos ya llegan
 * paginados/filtrados desde `searchTopScorers` (nunca se filtra en memoria,
 * §17.3 AGENTS.md); aquí solo se calcula el rango absoluto de la página, el
 * nombre visible (alias entre comillas si existe) e iniciales.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { TopScorerRow } from "@/entities/organization";
import type { ScorerRowView } from "../league-page-types";
import { getPlayerInitials } from "./get-player-initials";

function toTeam(row: TopScorerRow): ScorerRowView["team"] {
	if (!row.teamId) return null;
	return { id: row.teamId, name: titleCase(row.teamName), color: row.teamColor };
}

export function mapScorerRows(
	rows: TopScorerRow[],
	page: number,
	pageSize: number,
): ScorerRowView[] {
	return rows.map((row, i) => {
		const fullName = titleCase(row.fullName);
		return {
			rank: (page - 1) * pageSize + i + 1,
			playerHref: row.playerId ? `/player/${row.playerId}` : null,
			name: row.alias ? `"${titleCase(row.alias)}"` : fullName,
			initials: getPlayerInitials(fullName),
			team: toTeam(row),
			goals: row.goals,
		};
	});
}
