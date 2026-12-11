/**
 * features/org-site/lib/map-matches-section.ts
 *
 * Arma `MatchesSectionView` a partir de los tres feeds de partidos
 * (§7.3 del plan). `defaultTab`: "today" si hay partidos hoy, si no
 * "upcoming" si hay próximos, si no "recent".
 */

import type { OrgFeedMatch } from "@/entities/organization";
import type { MatchesSectionView, MatchesTab } from "../types";
import { mapResultMatch, mapUpcomingMatch } from "./map-match-card";

function resolveDefaultTab(today: unknown[], upcoming: unknown[]): MatchesTab {
	if (today.length > 0) return "today";
	if (upcoming.length > 0) return "upcoming";
	return "recent";
}

export function mapMatchesSection(input: {
	today: OrgFeedMatch[];
	upcoming: OrgFeedMatch[];
	recent: OrgFeedMatch[];
}): MatchesSectionView {
	const today = input.today.map(mapUpcomingMatch);
	const upcoming = input.upcoming.map(mapUpcomingMatch);
	const recent = input.recent.map(mapResultMatch);

	return {
		today,
		upcoming,
		recent,
		defaultTab: resolveDefaultTab(today, upcoming),
		isEmpty: today.length === 0 && upcoming.length === 0 && recent.length === 0,
	};
}
