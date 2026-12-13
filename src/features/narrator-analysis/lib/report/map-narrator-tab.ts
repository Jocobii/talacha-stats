import type { NarratorAnalysis } from "@/entities/narrator/model";
import { NO_DATA_METHOD } from "../../constants";
import type {
	EssentialsView,
	MatchContext,
	NarratorTabView,
	ScriptGroupView,
	Side,
	ThreatView,
} from "../../types";
import { collectFacts } from "./fact-rules";
import { fillerMessages } from "./filler-rules";
import { SIDES, getFavorite, teamOf } from "./report-helpers";
import { formMessages, openingMessages } from "./script-rules";
import { stakeMessages, stakeRows } from "./stakes-rules";

function mapEssentials(a: NarratorAnalysis): EssentialsView {
	const { aWinPct, drawPct, bWinPct, method } = a.winProbability;
	const mp = a.matchPrediction;
	const last = a.headToHead.lastMatch;
	return {
		favorite: getFavorite(a),
		probabilities: { a: aWinPct, draw: drawPct, b: bWinPct },
		lowData: method === NO_DATA_METHOD,
		prediction: mp.hasData
			? {
					scoreA: mp.likelyScoreA,
					scoreB: mp.likelyScoreB,
					totalLabel: mp.totalLabel,
					bothScore: mp.bothTeamsToScore,
				}
			: null,
		h2h: {
			aWins: a.headToHead.aWins,
			draws: a.headToHead.draws,
			bWins: a.headToHead.bWins,
			last: last ? { a: last.aGoals, b: last.bGoals } : null,
		},
	};
}

function teamGroup(a: NarratorAnalysis, context: MatchContext | null, side: Side): ScriptGroupView {
	const items = [...formMessages(a, side), ...(context ? fillerMessages(a, context, side) : [])];
	return { id: "team", side, team: teamOf(a, side).team.name, items };
}

/** Primero lo del duelo (común) y luego una tarjeta por equipo, para no mezclar A con B. */
function mapGroups(a: NarratorAnalysis, context: MatchContext | null): ScriptGroupView[] {
	const groups: ScriptGroupView[] = [
		{ id: "opening", items: openingMessages(a) },
		...SIDES.map((side) => teamGroup(a, context, side)),
	];
	return groups.filter((g) => g.items.length > 0);
}

function mapThreats(a: NarratorAnalysis): ThreatView[] {
	return SIDES.flatMap((side) => {
		const top = teamOf(a, side).topScoringThreats[0];
		return top ? [{ side, name: top.fullName, goals: top.goals, perMatch: top.goalsPerMatch }] : [];
	});
}

/** `context` nulo → sin frases para llenar pausas (no hay base de liga disponible). */
export function mapNarratorTab(
	a: NarratorAnalysis,
	context: MatchContext | null = null,
): NarratorTabView {
	const rows = stakeRows(a);
	return {
		essentials: mapEssentials(a),
		groups: mapGroups(a, context),
		threats: mapThreats(a),
		stakes: { rows, messages: stakeMessages(a, rows) },
		facts: collectFacts(a),
	};
}
