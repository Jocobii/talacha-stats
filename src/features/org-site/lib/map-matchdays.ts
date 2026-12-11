/**
 * features/org-site/lib/map-matchdays.ts
 *
 * Pestaña "Jornada" y barra lateral "Próxima jornada" (mockup B1/B2): por
 * jornada, sus partidos con marcador (W.O. = 3-0, mismo criterio que
 * `getLatestStandings`), los de recuperación aparte, total de goles, cancha
 * común y cuál es la próxima jornada (la primera sin partidos jugados).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { PublicMatchday, PublicMatchInfo } from "@/entities/organization";
import type { MatchRowView, MatchdayView, MatchdaysView } from "../league-page-types";
import {
	formatSiteDateFromInstant,
	formatSiteDateLabel,
	formatSiteTimeLabel,
} from "./format-site-date";

const PLAYED_STATUSES = new Set(["played", "walkover_home", "walkover_away", "completed"]);

function scoreOf(m: PublicMatchInfo): { home: number; away: number } | null {
	if (m.status === "walkover_home") return { home: 3, away: 0 };
	if (m.status === "walkover_away") return { home: 0, away: 3 };
	if (!PLAYED_STATUSES.has(m.status)) return null;
	return { home: m.homeScore ?? 0, away: m.awayScore ?? 0 };
}

function makeupOf(m: PublicMatchInfo, mdDate: string): MatchRowView["makeup"] {
	if (!m.isMakeup) return null;
	const dateLabel = m.kickoffAt
		? formatSiteDateFromInstant(m.kickoffAt)
		: formatSiteDateLabel(mdDate);
	return { fromMatchday: m.makeupFromMatchday, dateLabel };
}

export function mapMatchRow(m: PublicMatchInfo, mdDate: string): MatchRowView {
	const score = scoreOf(m);
	const homeTeam = { id: m.homeTeamId, name: titleCase(m.homeTeamName), color: m.homeTeamColor };
	const awayTeam = { id: m.awayTeamId, name: titleCase(m.awayTeamName), color: m.awayTeamColor };
	return {
		id: m.matchId,
		time: formatSiteTimeLabel(m.kickoffAt),
		venue: m.venueName ? titleCase(m.venueName) : null,
		home: {
			team: homeTeam,
			score: score?.home ?? null,
			isLoser: !!score && score.home < score.away,
		},
		away: {
			team: awayTeam,
			score: score?.away ?? null,
			isLoser: !!score && score.away < score.home,
		},
		isWalkover: m.status === "walkover_home" || m.status === "walkover_away",
		makeup: makeupOf(m, mdDate),
	};
}

function commonVenue(matches: PublicMatchInfo[]): string | null {
	const names = new Set(matches.map((m) => m.venueName));
	const [only] = [...names];
	return names.size === 1 && only ? titleCase(only) : null;
}

function mapMatchday(md: PublicMatchday, isNext: boolean): MatchdayView {
	const rows = md.matches.map((m) => mapMatchRow(m, md.scheduledDate));
	const goals = rows.reduce((sum, r) => sum + (r.home.score ?? 0) + (r.away.score ?? 0), 0);
	return {
		id: md.id,
		number: md.number,
		isPlayoff: md.phase !== "regular",
		isNext,
		dateLabel: formatSiteDateLabel(md.scheduledDate),
		venueLabel: commonVenue(md.matches),
		matchCount: rows.filter((r) => !r.makeup).length,
		goals,
		matches: rows.filter((r) => !r.makeup),
		makeups: rows.filter((r) => r.makeup),
	};
}

const hasPlayed = (md: PublicMatchday) => md.matches.some((m) => PLAYED_STATUSES.has(m.status));

export function mapMatchdays(matchdays: PublicMatchday[]): MatchdaysView {
	const next = matchdays.findIndex((md) => md.matches.length > 0 && !hasPlayed(md));
	const nextIndex = next === -1 ? null : next;
	const lastPlayed = matchdays.findLastIndex(hasPlayed);
	const fallback = nextIndex ?? Math.max(matchdays.length - 1, 0);
	return {
		items: matchdays.map((md, i) => mapMatchday(md, i === nextIndex)),
		defaultIndex: lastPlayed === -1 ? fallback : lastPlayed,
		nextIndex,
	};
}
