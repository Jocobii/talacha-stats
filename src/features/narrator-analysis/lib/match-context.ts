/**
 * features/narrator-analysis/lib/match-context.ts
 *
 * Datos extra de liga para el Narrador ("llenar pausas"): rachas, mejores
 * resultados, goleo de la liga. Se calculan de la base L1
 * (`LeagueAnalysisBase`), sin tocar el motor ni la BD. PURO. Solo partidos en-app.
 */

import { titleCase } from "@/shared/lib/normalize";
import type {
	BaseMatch,
	LeagueAnalysisBase,
	MatchContext,
	NotableResult,
	ScorerStanding,
	TeamContext,
} from "../types";
import { FILLER_THRESHOLDS } from "../constants";

type TeamMatch = { opponentId: string; goalsFor: number; goalsAgainst: number };

/** Partidos del equipo, el más reciente primero (la base ya viene en ese orden). */
function teamMatches(matches: BaseMatch[], teamId: string): TeamMatch[] {
	return matches.flatMap((m) => {
		if (m.homeTeamId === teamId) {
			return [{ opponentId: m.awayTeamId, goalsFor: m.homeScore, goalsAgainst: m.awayScore }];
		}
		return m.awayTeamId === teamId
			? [{ opponentId: m.homeTeamId, goalsFor: m.awayScore, goalsAgainst: m.homeScore }]
			: [];
	});
}

/** Cuántos de los primeros elementos cumplen `pred` (racha desde el más reciente). */
function streak<T>(items: T[], pred: (item: T) => boolean): number {
	const end = items.findIndex((i) => !pred(i));
	return end === -1 ? items.length : end;
}

function nameOf(base: LeagueAnalysisBase, teamId: string): string {
	const row = base.standings.find((s) => s.teamId === teamId);
	return titleCase(row?.teamName ?? "");
}

function notable(
	base: LeagueAnalysisBase,
	games: TeamMatch[],
	sign: 1 | -1,
	minMargin: number,
): NotableResult | null {
	let best: TeamMatch | null = null;
	for (const g of games) {
		const margin = (g.goalsFor - g.goalsAgainst) * sign;
		if (margin >= minMargin && (!best || margin > (best.goalsFor - best.goalsAgainst) * sign))
			best = g;
	}
	if (!best) return null;
	return {
		goalsFor: best.goalsFor,
		goalsAgainst: best.goalsAgainst,
		opponent: nameOf(base, best.opponentId),
	};
}

function leagueScorers(base: LeagueAnalysisBase) {
	const suspended = new Set(base.suspensions.map((s) => s.playerId));
	return base.roster.filter((p) => p.goals > 0 && !suspended.has(p.playerId));
}

function scorerOf(base: LeagueAnalysisBase, teamId: string): ScorerStanding | null {
	const all = leagueScorers(base);
	const mine = all.filter((p) => p.teamId === teamId).sort((x, y) => y.goals - x.goals)[0];
	if (!mine) return null;
	const leaderGoals = Math.max(...all.map((p) => p.goals));
	return {
		player: titleCase(mine.fullName),
		goals: mine.goals,
		rank: 1 + all.filter((p) => p.goals > mine.goals).length,
		gapToLeader: leaderGoals - mine.goals,
	};
}

function teamContext(base: LeagueAnalysisBase, teamId: string): TeamContext {
	const games = teamMatches(base.matches, teamId);
	const row = base.standings.find((s) => s.teamId === teamId);
	const leaderPoints = base.standings[0]?.points ?? 0;
	const { bestResultMinMargin: margin } = FILLER_THRESHOLDS;
	return {
		played: games.length,
		scoringStreak: streak(games, (g) => g.goalsFor > 0),
		cleanSheets: games.filter((g) => g.goalsAgainst === 0).length,
		cleanSheetStreak: streak(games, (g) => g.goalsAgainst === 0),
		bestWin: notable(base, games, 1, margin),
		worstLoss: notable(base, games, -1, margin),
		avgTotalGoals: games.length
			? games.reduce((sum, g) => sum + g.goalsFor + g.goalsAgainst, 0) / games.length
			: null,
		scorersCount: base.roster.filter((p) => p.teamId === teamId && p.goals > 0).length,
		scorer: scorerOf(base, teamId),
		pointsBehindLeader: Math.max(0, leaderPoints - (row?.points ?? 0)),
	};
}

export function buildMatchContext(
	base: LeagueAnalysisBase,
	teamAId: string,
	teamBId: string,
): MatchContext {
	const totalGoals = base.matches.reduce((sum, m) => sum + m.homeScore + m.awayScore, 0);
	return {
		leagueMatches: base.matches.length,
		leagueAvgGoals: base.matches.length ? totalGoals / base.matches.length : null,
		a: teamContext(base, teamAId),
		b: teamContext(base, teamBId),
	};
}
