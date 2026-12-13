/**
 * features/org-site/types.ts
 *
 * ViewModels del sitio público de la organización (Fase 3,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §7.2). Los componentes del slice
 * SOLO consumen estos tipos — nunca los DTOs crudos de entities/* (§19
 * AGENTS.md). Los textos visibles no viven aquí salvo nombres propios: los
 * mappers devuelven claves (`noteKey`, `status.key`, `tiles[].key`) que el
 * Server Component resuelve con `getTranslations` (§9 del plan).
 */

import type { DayOfWeek } from "@/db/schema";
import type { ServiceIconId } from "@/shared/site-services/icons";
import type { VenueAmenityId } from "@/shared/venue-amenities/amenities";
import type { LeagueSiteStatus } from "@/entities/organization";
import type { PublicOrgRulesDto } from "@/entities/organization-config";

/** Referencia mínima a un equipo para pintar escudo + nombre. */
export type TeamRefView = {
	id: string;
	name: string;
	color: string | null;
};

export type OrgHeroView = {
	name: string;
	city: string;
	logoUrl: string | null;
	initial: string;
	isVerified: boolean;
	isTrial: boolean;
	/** Sin partidos jugados todavía → "Temporada por arrancar" (home vacío, §7.3). */
	isEmpty: boolean;
	counts: {
		activeLeagues: number;
		teams: number;
		players: number;
		venues: number;
		seasonGoals: number;
	};
	/** Nombre partido en dos tonos y con tamaño según su longitud (H1 del hero). */
	wordmark: HeroNameView;
	tagline: HeroTaglineView | null;
	/** Ligas del hero ya ordenadas y recortadas a `ORG_SITE_LIMITS.heroLeagues`. */
	leagues: HeroLeagueView[];
	hasMoreLeagues: boolean;
	/** Nombres de equipos para los atajos del buscador (juegan hoy o pronto). Vacío = sin atajos. */
	searchSuggestions: string[];
	live: HeroLiveView | null;
	/** null = sin WhatsApp (módulo apagado o sin número): el buscador pasa a ser lo principal. */
	cta: HeroCtaView | null;
	info: HeroInfoView | null;
};

/** `lead` lleva un espacio al final cuando el nombre tiene varias palabras. `accent` null = un solo tono. */
export type HeroNameView = { lead: string; accent: string | null; tier: "lg" | "md" | "sm" };

export type HeroTaglineView =
	| { kind: "about"; text: string }
	| { kind: "generated"; categories: string[]; days: DayOfWeek[]; city: string; venues: number };

export type HeroLeagueView = {
	id: string;
	name: string;
	href: string | null;
	day: DayOfWeek;
	category: string | null;
	teamsCount: number;
	registrationOpen: boolean;
	cutoffMatchday: number | null;
};

export type HeroLiveView =
	| { kind: "today"; count: number; firstTimeLabel: string | null }
	| { kind: "next"; dateLabel: string; timeLabel: string | null }
	| { kind: "idle" };

export type HeroCtaView = {
	kind: "register" | "contact";
	/** Link de WhatsApp ya armado; el número crudo nunca baja al cliente. */
	href: string;
	/** Solo con UNA liga abierta que tenga jornada de corte. */
	deadline: { league: string; cutoffMatchday: number } | null;
};

export type HeroInfoView = {
	mapsHref: string | null;
	hours: string | null;
	socials: { kind: "instagram" | "facebook" | "tiktok"; href: string }[];
};

/** Mensajes de WhatsApp prellenados, ya traducidos por `page.tsx`. Sin datos del visitante. */
export type OrgHomeMessages = {
	rentalFor: (venueName: string) => string;
	/** `leagueName` null cuando hay varias ligas con inscripción abierta. */
	registerFor: (leagueName: string | null) => string;
	contact: string;
};

export type UpcomingMatchView = {
	id: string;
	home: TeamRefView;
	away: TeamRefView;
	/** "Liga corta · J{n}" o "Liga corta · Recuperación"; null si no aplica. */
	leagueLabel: string;
	leagueHref: string | null;
	dateLabel: string;
	timeLabel: string | null;
};

export type ResultMatchView = {
	id: string;
	home: TeamRefView;
	away: TeamRefView;
	homeScore: number;
	awayScore: number;
	leagueLabel: string;
	leagueHref: string | null;
	dateLabel: string;
	outcome: "home" | "away" | "draw";
	isWalkover: boolean;
	/** Resuelta por i18n en el Server Component: "final" | "draw" | "walkover". */
	noteKey: "final" | "draw" | "walkover";
};

export type MatchesTab = "today" | "upcoming" | "recent";

export type MatchesSectionView = {
	today: UpcomingMatchView[];
	upcoming: UpcomingMatchView[];
	recent: ResultMatchView[];
	defaultTab: MatchesTab;
	isEmpty: boolean;
};

/** Estructuralmente compatible con `Story` de features/org-hub — SIN
 * importarlo (FSD: features/org-site no puede depender de features/org-hub). */
export type StoryView = {
	eyebrow: string;
	tag: string | null;
	headline: string;
	stat: string;
	context: string;
	/** Fondo por tipo de historia (.story-bg-{kind} en globals.css, §8.3). */
	kind: "goleo" | "lider";
};

export type ScorerView = {
	playerId: string;
	fullName: string;
	team: TeamRefView | null;
	leagueName: string | null;
	goals: number;
	avatarUrl: string | null;
	position: number;
	href: string | null;
};

export type WallOfFameView = {
	leader: ScorerView | null;
	rest: ScorerView[];
	isEmpty: boolean;
	/** Goles de la temporada: salen del hero y la UI del Muro los muestra (H2). */
	seasonGoals: number;
};

export type LeagueCardView = {
	id: string;
	slug: string | null;
	name: string;
	chips: string[];
	teamsCount: number;
	leader: { team: TeamRefView; points: number } | null;
	/** `teamId`/`teamColor` pintan el avatar del goleador con el color de su
	 * equipo (mockup B); null si el goleador no tiene equipo resuelto. */
	topScorer: {
		fullName: string;
		goals: number;
		teamId: string | null;
		teamColor: string | null;
	} | null;
	/** Última jornada con partido contado — la "Jornada N" de tarjetas y
	 * encabezado (antes se pintaba por error `cutoffMatchday`). */
	lastJornada: number | null;
	status: { key: LeagueSiteStatus; cutoffMatchday: number | null };
	href: string | null;
	links: { table: string; scorers: string; matchday: string; analysis: string } | null;
};

/** Renta pública de una cancha, lista para pintar. Solo existe con `site.venue_rentals` y cancha rentable. */
export type VenueRentalView = {
	/** "$600" (es-MX, sin decimales); null si la cancha no capturó precio → nunca "$0". */
	priceLabel: string | null;
	/** Ids válidos del catálogo, sin repetidos. La UI muestra 4 y resume el resto. */
	amenities: VenueAmenityId[];
	/** null si falta `site.whatsapp_cta` o el número: la tarjeta queda informativa. */
	whatsappHref: string | null;
};

export type VenueCardView = {
	id: string;
	name: string;
	address: string | null;
	color: string;
	capacity: number;
	rental: VenueRentalView | null;
	schedule: { leagueName: string; leagueHref: string | null; label: string }[];
};

export type RuleTileView = {
	key: "win" | "draw" | "yellow" | "red" | "blue" | "reinforcements";
	/** Valor crudo (número como string, o "" cuando no aplica — ver
	 * map-rules.ts). El texto final lo arma el i18n del Server Component. */
	value: string;
	tone: "brand" | "ink" | "amber" | "rose" | "blue";
};

export type RulesView = {
	tiles: RuleTileView[];
	/** Ya sin "name" (tiebreaker interno — AGENTS.md §14). */
	tiebreakers: string[];
	/** DTO crudo, para que la UI resuelva casos especiales (blueCardMeaning,
	 * reinforcementLimit null) sin que el mapper tenga que anticiparlos todos. */
	raw: PublicOrgRulesDto;
};

/** Flags de módulos addon que ve el público. Los calcula la capa app/ (mapOrgSiteFeatures). */
export type OrgSiteFeatures = {
	whatsappCta: boolean;
	services: boolean;
	venueRentals: boolean;
};

/** CTA de WhatsApp listo para pintar: solo existe si el módulo está habilitado Y hay número. */
export type OrgWhatsappCta = { href: string };

/** Servicio del catálogo listo para pintar en el sitio público. `whatsappHref` es null si el
 *  módulo de WhatsApp no está habilitado o la org no capturó número. */
export type ServiceCardView = {
	id: string;
	title: string;
	description: string | null;
	priceLabel: string | null;
	icon: ServiceIconId;
	whatsappHref: string | null;
};

export type OrgHomeView = {
	/** Módulos habilitados para esta org. Los mappers de secciones addon devuelven null si su flag es false. */
	features: OrgSiteFeatures;
	hero: OrgHeroView;
	matches: MatchesSectionView;
	stories: StoryView[];
	wallOfFame: WallOfFameView;
	leagues: LeagueCardView[];
	venues: VenueCardView[];
	rules: RulesView;
	rankingHref: string;
};

/** Temporada terminada del índice `/ligas`: `firstPlace` es el 1º de la tabla
 * (nunca "campeón", decisión E2 del plan §16). */
export type FinishedLeagueView = {
	id: string;
	slug: string | null;
	name: string;
	season: string | null;
	href: string | null;
	firstPlace: { team: TeamRefView; points: number } | null;
};

export type LeaguesIndexView = {
	playing: LeagueCardView[];
	registration: LeagueCardView[];
	past: FinishedLeagueView[];
};
