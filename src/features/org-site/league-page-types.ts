/**
 * features/org-site/league-page-types.ts
 *
 * ViewModels de la página pública de una liga (mockup B1/B2 + selector E3,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.3 y §16.4). Separado de `types.ts`
 * (home) para respetar el límite de 150 líneas por archivo (§3.5 AGENTS.md).
 * Sin texto de UI: los labels i18n los arma el Server Component.
 */

import type { LeagueSiteStatus } from "@/entities/organization";
import type { LeagueCardView, TeamRefView } from "./types";
import type { LeagueStatusChipTone } from "./lib/resolve-league-status-tone";

export type LeagueSwitcherItemView = {
	id: string;
	name: string;
	href: string | null;
	dayLabel: string;
	statusKey: LeagueSiteStatus;
	tone: LeagueStatusChipTone;
	lastJornada: number | null;
	isCurrent: boolean;
};

export type StandingsRowView = {
	position: number;
	team: TeamRefView;
	played: number;
	wins: number;
	draws: number;
	losses: number;
	goalsFor: number;
	goalsAgainst: number;
	goalDiff: number;
	points: number;
	/** Color (key de zona) de la barra lateral; null = fuera de zonas. */
	zoneColor: string | null;
};

export type ZoneLegendItemView = {
	id: string;
	name: string;
	from: number;
	to: number;
	/** null = rango "sin clasificación" (posiciones fuera de toda zona). */
	color: string | null;
	/** Cuántos de arriba pasan directo (bye) y a qué ronda — 0/null si nadie. */
	directSeeds: number;
	directRound: "semis" | "final" | null;
};

export type ScorerRowView = {
	rank: number;
	playerHref: string | null;
	name: string;
	initials: string;
	team: TeamRefView | null;
	goals: number;
};

export type MatchSideView = { team: TeamRefView; score: number | null; isLoser: boolean };

export type MatchRowView = {
	id: string;
	time: string | null;
	venue: string | null;
	home: MatchSideView;
	away: MatchSideView;
	isWalkover: boolean;
	/** Solo partidos de recuperación: jornada original + fecha corta. */
	makeup: { fromMatchday: number | null; dateLabel: string } | null;
};

export type MatchdayView = {
	id: string;
	number: number;
	isPlayoff: boolean;
	isNext: boolean;
	dateLabel: string;
	/** Cancha común a todos los partidos de la jornada (o null si varía). */
	venueLabel: string | null;
	matchCount: number;
	goals: number;
	matches: MatchRowView[];
	makeups: MatchRowView[];
};

export type MatchdaysView = {
	items: MatchdayView[];
	defaultIndex: number;
	nextIndex: number | null;
};

export type BracketSlotView = {
	id: string;
	isBye: boolean;
	home: TeamRefView | null;
	away: TeamRefView | null;
	winnerId: string | null;
};

export type BracketRoundView = {
	round: number;
	labelKey: "quarters" | "semis" | "final";
	slots: BracketSlotView[];
};

export type BracketView = {
	id: string;
	zoneName: string;
	rounds: BracketRoundView[];
	thirdPlace: BracketSlotView | null;
};

export type SuspensionView = {
	id: string;
	playerName: string;
	initials: string;
	team: TeamRefView;
	reason: "redCard" | "yellowAccumulation" | "manual";
	reasonDetail: string | null;
	duration:
		| { kind: "matches"; served: number; total: number }
		| { kind: "time"; endsOn: string }
		| { kind: "permanent" };
};

export type LeagueVenueView = { name: string; address: string | null; schedule: string | null };

export type LeaguePageView = {
	header: LeagueCardView;
	switcher: LeagueSwitcherItemView[];
	standings: StandingsRowView[];
	zoneLegend: ZoneLegendItemView[];
	matchdays: MatchdaysView;
	brackets: BracketView[];
	suspensions: SuspensionView[];
	venue: LeagueVenueView | null;
};
