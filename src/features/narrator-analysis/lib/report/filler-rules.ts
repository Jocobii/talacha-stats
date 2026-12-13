/**
 * "Para llenar pausas": datos verdaderos de la temporada que el narrador puede soltar
 * entre jugadas. Cada regla tiene su tolerancia de inicio de temporada
 * (`FILLER_THRESHOLDS` / `REPORT_THRESHOLDS`): con pocos partidos no se muestra.
 */

import type { NarratorAnalysis } from "@/entities/narrator/model";
import { FILLER_THRESHOLDS as F, REPORT_THRESHOLDS } from "../../constants";
import type { MatchContext, MessageView, Side, TeamContext } from "../../types";
import { isPresent, msg, teamOf } from "./report-helpers";

type Ctx = { team: string; tc: TeamContext; mc: MatchContext };

function contextFor(a: NarratorAnalysis, mc: MatchContext, side: Side): Ctx {
	return { team: teamOf(a, side).team.name, tc: mc[side], mc };
}

function scorerRank({ tc }: Ctx): MessageView | null {
	const s = tc.scorer;
	const minPlayed = REPORT_THRESHOLDS.rankingsMinPlayed;
	if (!s || tc.played < minPlayed || s.goals < F.scorerMinGoals || s.rank > F.scorerMaxRank)
		return null;
	if (s.rank === 1) return msg("script.filler.scorerLeader", { player: s.player, goals: s.goals });
	return msg("script.filler.scorerRank", { player: s.player, rank: s.rank, gap: s.gapToLeader });
}

function milestone({ tc }: Ctx): MessageView | null {
	const s = tc.scorer;
	if (!s || tc.played < REPORT_THRESHOLDS.rankingsMinPlayed || s.goals < F.scorerMinGoals)
		return null;
	const goal = (Math.floor(s.goals / F.milestoneStep) + 1) * F.milestoneStep;
	const n = goal - s.goals;
	return n <= F.milestoneWithin
		? msg("script.filler.milestone", { player: s.player, n, goal })
		: null;
}

function scoringMessage({ team, tc }: Ctx): MessageView | null {
	if (tc.played < F.scoringStreakMinPlayed) return null;
	if (tc.scoringStreak === tc.played)
		return msg("script.filler.scoringAlways", { team, n: tc.played });
	return tc.scoringStreak >= F.scoringStreakMinPlayed
		? msg("script.filler.scoringStreak", { team, n: tc.scoringStreak })
		: null;
}

function cleanSheetMessage({ team, tc }: Ctx): MessageView | null {
	if (tc.played < F.cleanSheetMinPlayed) return null;
	if (tc.cleanSheets === 0) return msg("script.filler.noCleanSheet", { team, n: tc.played });
	return tc.cleanSheetStreak >= F.cleanSheetStreak
		? msg("script.filler.cleanSheetStreak", { team, n: tc.cleanSheetStreak })
		: null;
}

function bestResults({ team, tc }: Ctx): MessageView[] {
	if (tc.played < F.bestResultMinPlayed) return [];
	const win = tc.bestWin;
	const loss = tc.worstLoss;
	return [
		win &&
			msg("script.filler.bestWin", {
				team,
				gf: win.goalsFor,
				ga: win.goalsAgainst,
				opponent: win.opponent,
			}),
		loss &&
			msg("script.filler.worstLoss", {
				team,
				gf: loss.goalsFor,
				ga: loss.goalsAgainst,
				opponent: loss.opponent,
			}),
	].filter(isPresent);
}

function leagueAverage({ team, tc, mc }: Ctx): MessageView | null {
	const avg = mc.leagueAvgGoals;
	const mine = tc.avgTotalGoals;
	if (avg === null || avg === 0 || mine === null) return null;
	if (mc.leagueMatches < F.leagueAvgMinMatches || tc.played < F.leagueAvgMinPlayed) return null;
	const values = { team, x: mine.toFixed(1), y: avg.toFixed(1) };
	if (mine / avg >= F.avgHighRatio) return msg("script.filler.avgHigh", values);
	return mine / avg <= F.avgLowRatio ? msg("script.filler.avgLow", values) : null;
}

function scorersSpread({ team, tc }: Ctx): MessageView | null {
	if (tc.played < F.distinctScorersMinPlayed) return null;
	const n = tc.scorersCount;
	if (n >= F.manyScorers) return msg("script.filler.manyScorers", { team, n });
	return n > 0 && n <= F.fewScorers ? msg("script.filler.fewScorers", { team, n }) : null;
}

function leaderGap({ team, tc }: Ctx): MessageView | null {
	const gap = tc.pointsBehindLeader;
	if (tc.played < F.leaderGapMinPlayed || gap < 1 || gap > F.leaderGapMax) return null;
	return msg("script.filler.leaderGap", { team, n: gap });
}

function teamMessages(c: Ctx): MessageView[] {
	return [
		scorerRank(c),
		milestone(c),
		scoringMessage(c),
		cleanSheetMessage(c),
		...bestResults(c),
		leagueAverage(c),
		scorersSpread(c),
		leaderGap(c),
	].filter(isPresent);
}

export function fillerMessages(a: NarratorAnalysis, mc: MatchContext, side: Side): MessageView[] {
	return teamMessages(contextFor(a, mc, side));
}
