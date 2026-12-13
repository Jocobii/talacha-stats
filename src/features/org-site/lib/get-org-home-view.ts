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
	getOrgLatestResultPerLeague,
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
import type {
	MatchesSectionView,
	OrgHeroView,
	OrgHomeMessages,
	OrgHomeView,
	OrgSiteFeatures,
} from "../types";
import { ORG_SITE_LIMITS } from "../constants";
import { mapOrgHero } from "./map-org-hero";
import { mapMatchesSection } from "./map-matches-section";
import { mapOrgStories } from "./map-stories";
import { mapWallOfFame } from "./map-wall-of-fame";
import { mapLeagueCard } from "./map-league-card";
import { mapVenueCard } from "./map-venue-card";
import { mapRules } from "./map-rules";
import { loadSiteContact } from "./load-site-contact";
import type { SiteContact } from "./site-contact";
import type { VenueRentalContext } from "./map-venue-rental";

type OrgHomeRawData = {
	counts: OrgPublicCounts;
	today: OrgFeedMatch[];
	upcoming: OrgFeedMatch[];
	recent: OrgFeedMatch[];
	topScorers: OrgTopScorer[];
	leagueCards: OrgLeagueCardDto[];
	venues: OrgPublicVenueDto[];
	rules: PublicOrgRulesDto;
	/** Contacto público; `whatsapp` solo con `site.whatsapp_cta` (si no, null y el número no sale). */
	contact: SiteContact;
};

async function fetchOrgHomeData(
	org: PublicOrganization,
	features: OrgSiteFeatures,
): Promise<OrgHomeRawData> {
	const [counts, today, upcoming, recent, topScorers, leagueCards, venues, rules, contact] =
		await Promise.all([
			getOrgPublicCounts(org.id),
			getOrgMatchesToday(org.id, ORG_SITE_LIMITS.today),
			getOrgUpcomingMatches(org.id, ORG_SITE_LIMITS.upcoming),
			getOrgLatestResultPerLeague(org.id, ORG_SITE_LIMITS.recent),
			getOrgTopScorers(org.id, ORG_SITE_LIMITS.topScorers),
			getOrgLeagueCards(org.id),
			getOrgPublicVenues(org.id, { includeRental: features.venueRentals }),
			getPublicOrganizationRules(org.id),
			loadSiteContact(org.id, features),
		]);

	return {
		counts,
		today,
		upcoming,
		recent,
		topScorers,
		leagueCards,
		venues,
		rules,
		contact,
	};
}

/** Mismo criterio que `resolveRankingHref` en `org/[slug]/page.tsx`: con 1
 * liga, el ranking agregado y el de esa liga son lo mismo. No se reusa ese
 * helper (vive en app/, features no puede importar de app — FSD). */
function resolveRankingHref(leagueCards: { slug: string | null }[]): string {
	if (leagueCards.length === 1 && leagueCards[0].slug) return `/${leagueCards[0].slug}?tab=tabla`;
	return "/ranking";
}

/** Sin el módulo no hay contexto de renta: todas las tarjetas quedan como siempre.
 * `contact.whatsapp` ya es null sin `site.whatsapp_cta` (lo decide `loadSiteContact`). */
function resolveRentals(
	features: OrgSiteFeatures,
	contact: SiteContact,
	messageFor: (venueName: string) => string,
): VenueRentalContext | undefined {
	return features.venueRentals ? { whatsapp: contact.whatsapp, messageFor } : undefined;
}

function buildHero(
	org: PublicOrganization,
	data: OrgHomeRawData,
	matches: MatchesSectionView,
	messages: OrgHomeMessages,
): OrgHeroView {
	return mapOrgHero({
		name: org.name,
		city: org.city,
		logoUrl: org.logoUrl,
		status: org.status,
		counts: data.counts,
		hasResults: data.recent.length > 0,
		leagueCards: data.leagueCards,
		matches,
		contact: data.contact,
		messages,
	});
}

function mapOrgHomeView(
	org: PublicOrganization,
	data: OrgHomeRawData,
	features: OrgSiteFeatures,
	messages: OrgHomeMessages,
): OrgHomeView {
	const rentals = resolveRentals(features, data.contact, messages.rentalFor);
	const matches = mapMatchesSection({
		today: data.today,
		upcoming: data.upcoming,
		recent: data.recent,
	});

	return {
		features,
		hero: buildHero(org, data, matches, messages),
		matches,
		stories: mapOrgStories(data.leagueCards),
		wallOfFame: mapWallOfFame(data.topScorers, data.counts.seasonGoals),
		leagues: data.leagueCards.map(mapLeagueCard),
		venues: data.venues.map((venue) => mapVenueCard(venue, rentals)),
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
	messages: OrgHomeMessages,
): Promise<OrgHomeView> {
	const data = await fetchOrgHomeData(org, features);
	return mapOrgHomeView(org, data, features, messages);
}
