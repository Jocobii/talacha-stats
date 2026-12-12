import "server-only";

/**
 * features/org-site/lib/get-org-home-view.ts
 *
 * SOLO SERVER — toca la BD (entities/organization, entities/organization-
 * config). Sí se re-exporta desde index.ts (a diferencia de
 * features/organization-rules/rules.ts): este loader es la entrada pública
 * del slice para los Server Components del home (§7.4 del plan).
 *
 * `fetchOrgHomeData` (un solo Promise.all) + `mapOrgHomeView` separados
 * para respetar el límite de 20 líneas por función (§3.5 AGENTS.md).
 */

import {
	getOrgPublicCounts,
	getOrgMatchesToday,
	getOrgUpcomingMatches,
	getOrgRecentResults,
	getOrgTopScorers,
	getOrgLeagueCards,
	getOrgPublicVenues,
	type PublicOrganization,
	type OrgPublicCounts,
	type OrgFeedMatch,
	type OrgTopScorer,
	type OrgLeagueCardDto,
	type OrgPublicVenueDto,
} from "@/entities/organization";
import { getPublicOrganizationRules } from "@/entities/organization-config/queries";
import type { PublicOrgRulesDto } from "@/entities/organization-config";
import type { OrgHomeView, OrgSiteFeatures } from "../types";
import { ORG_SITE_LIMITS } from "../constants";
import { mapOrgHero } from "./map-org-hero";
import { mapMatchesSection } from "./map-matches-section";
import { mapOrgStories } from "./map-stories";
import { mapWallOfFame } from "./map-wall-of-fame";
import { mapLeagueCard } from "./map-league-card";
import { mapVenueCard } from "./map-venue-card";
import { mapRules } from "./map-rules";

type OrgHomeRawData = {
	counts: OrgPublicCounts;
	today: OrgFeedMatch[];
	upcoming: OrgFeedMatch[];
	recent: OrgFeedMatch[];
	topScorers: OrgTopScorer[];
	leagueCards: OrgLeagueCardDto[];
	venues: OrgPublicVenueDto[];
	rules: PublicOrgRulesDto;
};

async function fetchOrgHomeData(org: PublicOrganization): Promise<OrgHomeRawData> {
	const [counts, today, upcoming, recent, topScorers, leagueCards, venues, rules] =
		await Promise.all([
			getOrgPublicCounts(org.id),
			getOrgMatchesToday(org.id, ORG_SITE_LIMITS.today),
			getOrgUpcomingMatches(org.id, ORG_SITE_LIMITS.upcoming),
			getOrgRecentResults(org.id, ORG_SITE_LIMITS.recent),
			getOrgTopScorers(org.id, ORG_SITE_LIMITS.topScorers),
			getOrgLeagueCards(org.id),
			getOrgPublicVenues(org.id),
			getPublicOrganizationRules(org.id),
		]);

	return { counts, today, upcoming, recent, topScorers, leagueCards, venues, rules };
}

/** Mismo criterio que `resolveRankingHref` en `org/[slug]/page.tsx`: con 1
 * liga, el ranking agregado y el de esa liga son lo mismo. No se reusa ese
 * helper (vive en app/, features no puede importar de app — FSD). */
function resolveRankingHref(leagueCards: { slug: string | null }[]): string {
	if (leagueCards.length === 1 && leagueCards[0].slug) return `/${leagueCards[0].slug}?tab=tabla`;
	return "/ranking";
}

function mapOrgHomeView(
	org: PublicOrganization,
	data: OrgHomeRawData,
	features: OrgSiteFeatures,
): OrgHomeView {
	return {
		features,
		hero: mapOrgHero({
			name: org.name,
			city: org.city,
			logoUrl: org.logoUrl,
			status: org.status,
			counts: data.counts,
			hasResults: data.recent.length > 0,
		}),
		matches: mapMatchesSection({ today: data.today, upcoming: data.upcoming, recent: data.recent }),
		stories: mapOrgStories(data.leagueCards),
		wallOfFame: mapWallOfFame(data.topScorers),
		leagues: data.leagueCards.map(mapLeagueCard),
		venues: data.venues.map(mapVenueCard),
		rules: mapRules(data.rules),
		rankingHref: resolveRankingHref(data.leagueCards),
	};
}

/** Entrada pública del slice: un Promise.all con todo lo que necesita el
 * home del subdominio, mapeado a `OrgHomeView` con los mappers puros de
 * este mismo folder (§7.4 del plan). */
export async function getOrgHomeView(
	org: PublicOrganization,
	features: OrgSiteFeatures,
): Promise<OrgHomeView> {
	const data = await fetchOrgHomeData(org);
	return mapOrgHomeView(org, data, features);
}
