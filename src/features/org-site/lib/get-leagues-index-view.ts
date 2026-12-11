import "server-only";

/**
 * features/org-site/lib/get-leagues-index-view.ts — loader del índice `/ligas`.
 */

import { getOrgFinishedLeagues, getOrgLeagueCards } from "@/entities/organization";
import type { LeaguesIndexView } from "../types";
import { mapLeagueCard } from "./map-league-card";
import { mapLeaguesIndex } from "./map-leagues-index";

export async function getLeaguesIndexView(orgId: string): Promise<LeaguesIndexView> {
	const [cards, finished] = await Promise.all([
		getOrgLeagueCards(orgId),
		getOrgFinishedLeagues(orgId),
	]);
	return mapLeaguesIndex(cards.map(mapLeagueCard), finished);
}
