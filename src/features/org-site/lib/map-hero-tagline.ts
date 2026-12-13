/**
 * features/org-site/lib/map-hero-tagline.ts
 *
 * Frase descriptiva del hero. Prioridad: el «Acerca de» que capturó la organización;
 * si no, una frase generada SOLO con datos reales (categorías, días, ciudad y sedes).
 * Sin ligas ni «Acerca de» → null (no se pinta nada).
 * El texto final lo arma la UI con i18n e `Intl.ListFormat`; aquí solo datos.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { DayOfWeek } from "@/db/schema";
import type { OrgLeagueCardDto } from "@/entities/organization";
import { ORG_SITE_LIMITS, WEEKDAY_ORDER } from "../constants";
import type { HeroTaglineView } from "../types";

type Input = {
	about: string | null;
	leagues: OrgLeagueCardDto[];
	/** Ya con `titleCase`. */
	city: string;
	venues: number;
};

function uniqueCategories(leagues: OrgLeagueCardDto[]): string[] {
	const seen = new Set<string>();
	for (const league of leagues) {
		const category = league.category?.trim();
		if (category) seen.add(titleCase(category));
	}
	return [...seen].slice(0, ORG_SITE_LIMITS.heroTaglineCategories);
}

function activeDays(leagues: OrgLeagueCardDto[]): DayOfWeek[] {
	const days = new Set(leagues.map((league) => league.dayOfWeek));
	return WEEKDAY_ORDER.filter((day) => days.has(day));
}

export function mapHeroTagline({ about, leagues, city, venues }: Input): HeroTaglineView | null {
	const text = about?.trim();
	if (text) return { kind: "about", text };
	if (leagues.length === 0) return null;
	return {
		kind: "generated",
		categories: uniqueCategories(leagues),
		days: activeDays(leagues),
		city,
		venues,
	};
}
