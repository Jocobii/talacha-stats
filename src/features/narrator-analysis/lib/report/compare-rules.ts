/** Filas "Tú vs ellos": valores y anchos de barra (0–100). */

import type { TeamAnalysis } from "@/entities/narrator/model";
import type { CompareRowView } from "../../types";

const FULL = 100;

function relativeWidth(value: number, a: number, b: number): number {
	return Math.round((value / Math.max(a, b, 1)) * FULL);
}

function perMatchRow(id: "goalsFor" | "goalsAgainst", mine: number, rival: number): CompareRowView {
	return {
		id,
		mine: mine.toFixed(1),
		rival: rival.toFixed(1),
		mineWidth: relativeWidth(mine, mine, rival),
		rivalWidth: relativeWidth(rival, mine, rival),
	};
}

function rankWidth(rank: number, total: number): number {
	return Math.round(((total - rank + 1) / total) * FULL);
}

/** Ranking nulo (sin datos) en cualquiera de los dos lados → la fila se oculta. */
function rankRow(
	id: "attack" | "defense",
	mine: number | null,
	rival: number | null,
	mineTotal: number,
	rivalTotal: number,
): CompareRowView | null {
	if (mine === null || rival === null) return null;
	return {
		id,
		mine: `${mine}°`,
		rival: `${rival}°`,
		mineWidth: rankWidth(mine, mineTotal),
		rivalWidth: rankWidth(rival, rivalTotal),
	};
}

function pointsRow(mine: number, rival: number): CompareRowView {
	return {
		id: "points",
		mine: String(mine),
		rival: String(rival),
		mineWidth: relativeWidth(mine, mine, rival),
		rivalWidth: relativeWidth(rival, mine, rival),
	};
}

export function buildCompareRows(me: TeamAnalysis, rival: TeamAnalysis): CompareRowView[] {
	const rows = [
		perMatchRow("goalsFor", me.avgGoalsFor, rival.avgGoalsFor),
		perMatchRow("goalsAgainst", me.avgGoalsAgainst, rival.avgGoalsAgainst),
		rankRow("attack", me.attackRank, rival.attackRank, me.totalTeams, rival.totalTeams),
		rankRow("defense", me.defenseRank, rival.defenseRank, me.totalTeams, rival.totalTeams),
		pointsRow(me.points, rival.points),
	];
	return rows.filter((r): r is CompareRowView => r !== null);
}
