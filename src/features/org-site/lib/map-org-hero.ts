/**
 * features/org-site/lib/map-org-hero.ts
 *
 * Arma `OrgHeroView` (§7.3 del plan + H1 del hero). `isEmpty` = sin resultados
 * jugados todavía (home de temporada que no ha arrancado) Y sin goles acumulados —
 * ambas condiciones porque una organización puede tener un walkover ya
 * jugado (hasResults true) sin que eso cuente como "temporada arrancada"
 * desde el punto de vista futbolístico, pero alcanza con cualquiera de las
 * dos señales para considerar que YA hay algo que mostrar.
 *
 * Las secciones nuevas (wordmark, frase, ligas, píldora, CTA, datos prácticos)
 * se delegan a mappers puros: este archivo solo compone.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { OrgLeagueCardDto, OrgPublicCounts } from "@/entities/organization";
import type { MatchesSectionView, OrgHeroView, OrgHomeMessages } from "../types";
import { mapHeroCta } from "./map-hero-cta";
import { mapHeroInfo } from "./map-hero-info";
import { mapHeroLeagues } from "./map-hero-leagues";
import { mapHeroLive } from "./map-hero-live";
import { mapHeroSearchSuggestions } from "./map-hero-search-suggestions";
import { mapHeroTagline } from "./map-hero-tagline";
import { splitHeroName } from "./split-hero-name";
import type { SiteContact } from "./site-contact";

const NAME_STOPWORDS = new Set(["de", "del", "la", "los", "las", "el", "un", "una"]);

/** Primera letra significativa del nombre de la organización, ignorando
 * artículos iniciales ("La Liga Norte" → "L"... no: ignora "la" → "Liga" → "L"). */
function firstSignificantInitial(name: string): string {
	const words = name.trim().split(/\s+/);
	const word = words.find((w) => !NAME_STOPWORDS.has(w.toLowerCase())) ?? words[0] ?? "";
	return word.charAt(0).toUpperCase();
}

export type MapOrgHeroInput = {
	name: string;
	city: string;
	logoUrl: string | null;
	status: string;
	counts: OrgPublicCounts;
	hasResults: boolean;
	leagueCards: OrgLeagueCardDto[];
	matches: MatchesSectionView;
	contact: SiteContact;
	messages: Pick<OrgHomeMessages, "registerFor" | "contact">;
};

function buildIdentity(input: MapOrgHeroInput) {
	return {
		name: titleCase(input.name),
		city: titleCase(input.city),
		logoUrl: input.logoUrl,
		initial: firstSignificantInitial(input.name),
		isVerified: input.status === "verified",
		isTrial: input.status === "trial",
		isEmpty: !input.hasResults && input.counts.seasonGoals === 0,
		counts: input.counts,
		wordmark: splitHeroName(input.name),
	};
}

function buildSections(input: MapOrgHeroInput, city: string, isEmpty: boolean) {
	const { leagues, hasMore } = mapHeroLeagues(input.leagueCards);
	const tagline = mapHeroTagline({
		about: input.contact.about,
		leagues: input.leagueCards,
		city,
		venues: input.counts.venues,
	});
	const cta = mapHeroCta({
		whatsapp: input.contact.whatsapp,
		leagues: input.leagueCards,
		registerFor: input.messages.registerFor,
		contactMessage: input.messages.contact,
	});

	return {
		tagline,
		leagues,
		hasMoreLeagues: hasMore,
		searchSuggestions: mapHeroSearchSuggestions(input.matches),
		live: mapHeroLive(input.matches, isEmpty),
		cta,
		info: mapHeroInfo(input.contact),
	};
}

export function mapOrgHero(input: MapOrgHeroInput): OrgHeroView {
	const identity = buildIdentity(input);
	return { ...identity, ...buildSections(input, identity.city, identity.isEmpty) };
}
