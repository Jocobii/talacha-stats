import type { NarratorAnalysis, TeamAnalysis } from "@/entities/narrator/model";
import type { LastDuelView, RivalThreatView, Side, TechnicalTabView } from "../../types";
import { buildCompareRows } from "./compare-rules";
import { collectKeys } from "./key-rules";
import { percentOf, rivalSide, teamOf } from "./report-helpers";
import { toOutcome } from "./stakes-rules";

function mapLastDuel(a: NarratorAnalysis, me: Side): LastDuelView {
	const { lastMatch, aWins, bWins, draws } = a.headToHead;
	if (!lastMatch) return null;
	const mine = me === "a" ? lastMatch.aGoals : lastMatch.bGoals;
	const rival = me === "a" ? lastMatch.bGoals : lastMatch.aGoals;
	const [w, l] = me === "a" ? [aWins, bWins] : [bWins, aWins];
	return { mine, rival, record: `${w}-${draws}-${l}` };
}

function mapThreats(rival: TeamAnalysis): RivalThreatView[] {
	return rival.topScoringThreats.slice(0, 3).map((p) => ({
		name: p.fullName,
		goals: p.goals,
		perMatch: p.goalsPerMatch,
		danger: p.dangerRating,
		sharePct: percentOf(p.goals, rival.goalsFor),
	}));
}

function mapStakes(a: NarratorAnalysis, me: Side): TechnicalTabView["stakes"] {
	const s = me === "a" ? a.positionSimulator.teamA : a.positionSimulator.teamB;
	return {
		win: toOutcome(s.ifWin, s.currentPosition),
		draw: toOutcome(s.ifDraw, s.currentPosition),
		loss: toOutcome(s.ifLoss, s.currentPosition),
	};
}

export function mapTechnicalTab(a: NarratorAnalysis, meSide: Side): TechnicalTabView {
	const me = teamOf(a, meSide);
	const rivalS = rivalSide(meSide);
	const rival = teamOf(a, rivalS);
	return {
		me: { side: meSide, name: me.team.name },
		rival: {
			side: rivalS,
			name: rival.team.name,
			position: rival.position,
			record: { wins: rival.record.wins, draws: rival.record.draws, losses: rival.record.losses },
		},
		keys: collectKeys(rival),
		compare: buildCompareRows(me, rival),
		form: rival.last5,
		lastDuel: mapLastDuel(a, meSide),
		firstDuel: a.headToHead.total === 0,
		threats: mapThreats(rival),
		stakes: mapStakes(a, meSide),
	};
}
