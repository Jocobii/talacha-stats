/**
 * features/org-site/lib/map-hero-search-suggestions.ts
 *
 * Atajos del buscador del hero: equipos que juegan hoy y, si faltan, los de los próximos
 * partidos, en ese orden y sin repetir. Datos reales: sin partidos no hay atajos.
 */

import { ORG_SITE_LIMITS } from "../constants";
import type { MatchesSectionView } from "../types";

export function mapHeroSearchSuggestions(matches: MatchesSectionView): string[] {
	const names = new Set<string>();
	for (const match of [...matches.today, ...matches.upcoming]) {
		for (const team of [match.home, match.away]) {
			const name = team.name.trim();
			if (name) names.add(name);
		}
	}
	return [...names].slice(0, ORG_SITE_LIMITS.heroSearchSuggestions);
}
