import "server-only";

/**
 * features/org-site/lib/get-league-page-view.ts
 *
 * SOLO SERVER — loader de la página pública de una liga (mockup B1/B2 +
 * selector E3). Un solo `Promise.all` (`fetchLeaguePageData`) + mapeo puro
 * (`mapLeaguePageView`), mismo patrón que `get-org-home-view.ts`. Goleadores
 * se piden YA paginados/filtrados (`searchTopScorers`, §17.3 AGENTS.md).
 */

import {
	getLatestStandings,
	getLeagueZones,
	getOrgLeagueCards,
	getOrgPublicVenues,
	getPublicLeagueBrackets,
	getPublicLeagueHeader,
	getPublicMatchdays,
	searchTopScorers,
} from "@/entities/organization";
import { getPublicActiveSuspensions } from "@/entities/suspension/queries";
import type { LeaguePageView, ScorerRowView } from "../league-page-types";
import { mapLeagueCard } from "./map-league-card";
import { mapLeagueSwitcher } from "./map-league-switcher";
import { mapStandingsRows, mapZoneLegend } from "./map-standings";
import { mapMatchdays } from "./map-matchdays";
import { mapBracket } from "./map-brackets";
import { mapSuspension } from "./map-suspensions";
import { mapScorerRows } from "./map-scorer-rows";
import { pickLeagueVenue } from "./pick-league-venue";

export type LeaguePageParams = {
	orgId: string;
	league: { id: string; schedulingEnabled: boolean };
	scorers: { q: string; page: number; pageSize: number };
};

export type LeaguePageResult = {
	view: LeaguePageView | null;
	scorers: { rows: ScorerRowView[]; total: number };
};

async function fetchLeaguePageData({ orgId, league, scorers }: LeaguePageParams) {
	const [standings, zones, matchdays, brackets, suspensions, cards, venues, scorerPage] =
		await Promise.all([
			getLatestStandings(league.id),
			getLeagueZones(league.id),
			league.schedulingEnabled ? getPublicMatchdays(league.id) : Promise.resolve([]),
			getPublicLeagueBrackets(league.id),
			getPublicActiveSuspensions(league.id),
			getOrgLeagueCards(orgId),
			getOrgPublicVenues(orgId),
			searchTopScorers(league.id, scorers),
		]);
	return {
		standings: standings.standings,
		zones,
		matchdays,
		brackets,
		suspensions,
		cards,
		venues,
		scorerPage,
	};
}

type LeaguePageData = Awaited<ReturnType<typeof fetchLeaguePageData>>;

function mapLeaguePageView(
	data: LeaguePageData,
	headerDto: LeaguePageView["header"],
	leagueId: string,
): LeaguePageView {
	return {
		header: headerDto,
		switcher: mapLeagueSwitcher(data.cards, leagueId),
		standings: mapStandingsRows(data.standings, data.zones),
		zoneLegend: mapZoneLegend(data.zones, data.standings.length),
		matchdays: mapMatchdays(data.matchdays),
		brackets: data.brackets.map(mapBracket),
		suspensions: data.suspensions.map(mapSuspension),
		venue: pickLeagueVenue(data.venues, leagueId),
	};
}

export async function getLeaguePageView(params: LeaguePageParams): Promise<LeaguePageResult> {
	const data = await fetchLeaguePageData(params);
	const { page, pageSize } = params.scorers;
	const scorers = {
		rows: mapScorerRows(data.scorerPage.rows, page, pageSize),
		total: data.scorerPage.total,
	};
	// La liga actual ya viene en las tarjetas si está activa; si está terminada,
	// su encabezado se pide aparte (mismo DTO, §6.4 del plan).
	const dto =
		data.cards.find((c) => c.id === params.league.id) ??
		(await getPublicLeagueHeader(params.league.id));
	const view = dto ? mapLeaguePageView(data, mapLeagueCard(dto), params.league.id) : null;
	return { view, scorers };
}
