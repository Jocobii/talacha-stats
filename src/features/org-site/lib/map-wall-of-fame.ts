/**
 * features/org-site/lib/map-wall-of-fame.ts
 *
 * Mapea `OrgTopScorer[]` (ya ordenado desc por goles, entities/organization)
 * a `WallOfFameView` (§7.3 del plan). Posición = índice+1 (consecutiva, sin
 * empates compartiendo lugar — el orden de entrada manda).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { OrgTopScorer } from "@/entities/organization";
import type { ScorerView, TeamRefView, WallOfFameView } from "../types";

function buildTeamRef(scorer: OrgTopScorer): TeamRefView | null {
	if (!scorer.teamId || !scorer.teamName) return null;
	return { id: scorer.teamId, name: titleCase(scorer.teamName), color: scorer.teamColor };
}

function mapScorer(scorer: OrgTopScorer, position: number): ScorerView {
	return {
		playerId: scorer.playerId ?? "",
		fullName: titleCase(scorer.fullName),
		team: buildTeamRef(scorer),
		leagueName: scorer.leagueName ? titleCase(scorer.leagueName) : null,
		goals: scorer.goals,
		avatarUrl: scorer.avatarUrl,
		position,
		href: scorer.playerId ? `/player/${scorer.playerId}` : null,
	};
}

export function mapWallOfFame(scorers: OrgTopScorer[], seasonGoals: number): WallOfFameView {
	const mapped = scorers.map((s, i) => mapScorer(s, i + 1));

	return {
		leader: mapped[0] ?? null,
		rest: mapped.slice(1),
		isEmpty: mapped.length === 0,
		seasonGoals,
	};
}
