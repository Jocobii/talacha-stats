/** Datos curiosos: se evalúan en orden de prioridad y se muestran como máximo `maxFacts`. */

import type { NarratorAnalysis, TeamAnalysis } from "@/entities/narrator/model";
import { REPORT_THRESHOLDS } from "../../constants";
import type { FactView, Side } from "../../types";
import {
	SIDES,
	isBottomRank,
	isPresent,
	isTopRank,
	msg,
	percentOf,
	rivalSide,
	teamOf,
} from "./report-helpers";

type Ctx = { a: NarratorAnalysis; side: Side; me: TeamAnalysis; rival: TeamAnalysis };

function contexts(a: NarratorAnalysis): Ctx[] {
	return SIDES.map((side) => ({ a, side, me: teamOf(a, side), rival: teamOf(a, rivalSide(side)) }));
}

function badDefense({ me, rival }: Ctx): FactView | null {
	if (!isTopRank(me.attackRank) || !isBottomRank(rival.defenseRank, rival.totalTeams)) return null;
	return {
		value: rival.avgGoalsAgainst.toFixed(1),
		message: msg("facts.badDefense", { attacker: me.team.name, rival: rival.team.name }),
	};
}

function scorerShare({ me }: Ctx): FactView | null {
	const top = me.topScorer;
	if (!top || me.goalsFor === 0) return null;
	const pct = percentOf(top.goals, me.goalsFor);
	if (pct < REPORT_THRESHOLDS.scorerSharePct) return null;
	return {
		value: `${pct}%`,
		message: msg("facts.scorerShare", { player: top.fullName, team: me.team.name }),
	};
}

function twoScorers({ me, rival }: Ctx): FactView | null {
	const available = me.roster.filter((p) => !p.suspension);
	const [p1, p2] = available.sort((x, y) => y.goals - x.goals);
	if (!p1 || !p2) return null;
	const sum = p1.goals + p2.goals;
	if (rival.goalsFor === 0 || sum <= rival.goalsFor) return null;
	return {
		value: String(sum),
		message: msg("facts.twoScorers", {
			p1: p1.fullName,
			p2: p2.fullName,
			rival: rival.team.name,
			rivalGoals: rival.goalsFor,
		}),
	};
}

function goalDiff({ me }: Ctx): FactView | null {
	if (Math.abs(me.goalDiff) < REPORT_THRESHOLDS.goalDiff) return null;
	const value = me.goalDiff > 0 ? `+${me.goalDiff}` : String(me.goalDiff);
	return { value, message: msg("facts.goalDiff", { team: me.team.name }) };
}

function dangerCount({ me }: Ctx): FactView | null {
	const n = me.roster.filter((p) => !p.suspension && p.dangerRating === "ALTO").length;
	if (n < REPORT_THRESHOLDS.dangerCount) return null;
	return { value: String(n), message: msg("facts.dangerCount", { team: me.team.name }) };
}

function streakFact({ me }: Ctx): FactView | null {
	const s = me.currentStreak;
	if (!s || s.count < REPORT_THRESHOLDS.factStreak) return null;
	return {
		value: String(s.count),
		message: msg("facts.streak", { team: me.team.name, type: s.type }),
	};
}

const RULES = [badDefense, scorerShare, twoScorers, goalDiff, dangerCount, streakFact];

/** Primer resultado de cada regla (probando A y luego B), en orden de prioridad. */
export function collectFacts(a: NarratorAnalysis): FactView[] {
	const ctxs = contexts(a);
	return RULES.map((rule) => ctxs.map(rule).find(isPresent))
		.filter(isPresent)
		.slice(0, REPORT_THRESHOLDS.maxFacts);
}
