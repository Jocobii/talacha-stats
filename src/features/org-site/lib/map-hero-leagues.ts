/**
 * features/org-site/lib/map-hero-leagues.ts
 *
 * Ligas del hero: primero las de inscripción abierta, luego lunes→domingo (empate
 * por nombre), recortadas a `ORG_SITE_LIMITS.heroLeagues`. Una liga con día
 * desconocido se omite (nunca se pinta un día inventado).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { OrgLeagueCardDto } from "@/entities/organization";
import { ORG_SITE_LIMITS, WEEKDAY_ORDER } from "../constants";
import type { HeroLeagueView } from "../types";

function toHeroLeague(league: OrgLeagueCardDto): HeroLeagueView | null {
	const day = WEEKDAY_ORDER.find((candidate) => candidate === league.dayOfWeek);
	if (!day) return null;
	return {
		id: league.id,
		name: titleCase(league.name),
		href: league.slug ? `/${league.slug}` : null,
		day,
		category: league.category ? titleCase(league.category) : null,
		teamsCount: league.teamsCount,
		registrationOpen: league.status === "registration_open",
		cutoffMatchday: league.registrationCutoffMatchday,
	};
}

function compareHeroLeagues(a: HeroLeagueView, b: HeroLeagueView): number {
	if (a.registrationOpen !== b.registrationOpen) return a.registrationOpen ? -1 : 1;
	const byDay = WEEKDAY_ORDER.indexOf(a.day) - WEEKDAY_ORDER.indexOf(b.day);
	return byDay !== 0 ? byDay : a.name.localeCompare(b.name, "es");
}

export function mapHeroLeagues(cards: OrgLeagueCardDto[]): {
	leagues: HeroLeagueView[];
	hasMore: boolean;
} {
	const sorted = cards
		.map(toHeroLeague)
		.filter((league): league is HeroLeagueView => league !== null)
		.sort(compareHeroLeagues);

	return {
		leagues: sorted.slice(0, ORG_SITE_LIMITS.heroLeagues),
		hasMore: sorted.length > ORG_SITE_LIMITS.heroLeagues,
	};
}
