/**
 * features/org-site/lib/map-league-card.ts
 *
 * Mapea `OrgLeagueCardDto` (entities/organization) a `LeagueCardView`
 * (§7.3 del plan). Chips: categoría (si hay) + día (con acento, DAY_LABELS)
 * + temporada.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { DayOfWeek } from "@/db/schema";
import type { OrgLeagueCardDto } from "@/entities/organization";
import type { LeagueCardView, TeamRefView } from "../types";
import { DAY_LABELS } from "../constants";

function buildChips(league: OrgLeagueCardDto): string[] {
	const dayLabel = DAY_LABELS[league.dayOfWeek as DayOfWeek] ?? titleCase(league.dayOfWeek);
	return [league.category ? titleCase(league.category) : null, dayLabel, league.season].filter(
		(chip): chip is string => Boolean(chip),
	);
}

function buildLeader(
	leader: OrgLeagueCardDto["leader"],
): { team: TeamRefView; points: number } | null {
	if (!leader) return null;
	return {
		team: { id: leader.teamId, name: titleCase(leader.teamName), color: leader.teamColor },
		points: leader.points,
	};
}

function buildLinks(slug: string | null): LeagueCardView["links"] {
	if (!slug) return null;
	return {
		table: `/${slug}?tab=tabla`,
		scorers: `/${slug}?tab=goleadores`,
		matchday: `/${slug}?tab=jornada`,
		analysis: `/${slug}/analisis`,
	};
}

export function mapLeagueCard(league: OrgLeagueCardDto): LeagueCardView {
	return {
		id: league.id,
		slug: league.slug,
		name: titleCase(league.name),
		chips: buildChips(league),
		teamsCount: league.teamsCount,
		leader: buildLeader(league.leader),
		topScorer: league.topScorer
			? {
					fullName: titleCase(league.topScorer.fullName),
					goals: league.topScorer.goals,
					teamId: league.topScorer.teamId,
					teamColor: league.topScorer.teamColor,
				}
			: null,
		lastJornada: league.lastJornada,
		status: { key: league.status, cutoffMatchday: league.registrationCutoffMatchday },
		href: league.slug ? `/${league.slug}` : null,
		links: buildLinks(league.slug),
	};
}
