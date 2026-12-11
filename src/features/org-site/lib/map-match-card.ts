/**
 * features/org-site/lib/map-match-card.ts
 *
 * Mapea `OrgFeedMatch` (entities/organization) a `UpcomingMatchView` /
 * `ResultMatchView` (§7.3 del plan). Puro — sin acceso a DB.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { OrgFeedMatch } from "@/entities/organization";
import type { ResultMatchView, TeamRefView, UpcomingMatchView } from "../types";
import { formatSiteDateLabel, formatSiteTimeLabel } from "./format-site-date";

const WALKOVER_STATUSES = new Set(["walkover_home", "walkover_away"]);

function buildTeamRef(id: string, name: string, color: string | null): TeamRefView {
	return { id, name: titleCase(name), color };
}

/** "Liga corta" = lo que hay antes de " — " en el nombre completo de la
 * liga (convención ya usada en features/org-hub/stories.ts); si no hay
 * separador, se usa el nombre completo. */
function shortLeagueName(leagueName: string): string {
	const [short] = leagueName.split(" — ");
	return titleCase(short);
}

function buildLeagueLabel(match: OrgFeedMatch): string {
	const short = shortLeagueName(match.leagueName);
	if (match.isMakeup) return `${short} · Recuperación`;
	if (match.matchdayNumber != null) return `${short} · J${match.matchdayNumber}`;
	return short;
}

export function mapUpcomingMatch(match: OrgFeedMatch): UpcomingMatchView {
	return {
		id: match.matchId,
		home: buildTeamRef(match.homeTeamId, match.homeTeamName, match.homeTeamColor),
		away: buildTeamRef(match.awayTeamId, match.awayTeamName, match.awayTeamColor),
		leagueLabel: buildLeagueLabel(match),
		leagueHref: match.leagueSlug ? `/${match.leagueSlug}` : null,
		dateLabel: formatSiteDateLabel(match.matchDate),
		timeLabel: formatSiteTimeLabel(match.kickoffAt),
	};
}

function resolveOutcome(homeScore: number, awayScore: number): ResultMatchView["outcome"] {
	if (homeScore === awayScore) return "draw";
	return homeScore > awayScore ? "home" : "away";
}

function resolveNoteKey(
	isWalkover: boolean,
	outcome: ResultMatchView["outcome"],
): ResultMatchView["noteKey"] {
	if (isWalkover) return "walkover";
	return outcome === "draw" ? "draw" : "final";
}

export function mapResultMatch(match: OrgFeedMatch): ResultMatchView {
	const homeScore = match.homeScore ?? 0;
	const awayScore = match.awayScore ?? 0;
	const isWalkover = WALKOVER_STATUSES.has(match.status);
	const outcome = resolveOutcome(homeScore, awayScore);

	return {
		id: match.matchId,
		home: buildTeamRef(match.homeTeamId, match.homeTeamName, match.homeTeamColor),
		away: buildTeamRef(match.awayTeamId, match.awayTeamName, match.awayTeamColor),
		homeScore,
		awayScore,
		leagueLabel: buildLeagueLabel(match),
		leagueHref: match.leagueSlug ? `/${match.leagueSlug}` : null,
		dateLabel: formatSiteDateLabel(match.matchDate),
		outcome,
		isWalkover,
		noteKey: resolveNoteKey(isWalkover, outcome),
	};
}
