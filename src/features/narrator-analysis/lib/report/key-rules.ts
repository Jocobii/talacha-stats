/** "Claves para ganarle" al rival: hasta `maxKeys`, por prioridad. Sin consejos tácticos inventados. */

import type { TeamAnalysis } from "@/entities/narrator/model";
import { REPORT_THRESHOLDS } from "../../constants";
import type { KeyView } from "../../types";
import { isBottomRank, isPresent, msg, percentOf } from "./report-helpers";

function key(
	id: string,
	titleValues: Record<string, string | number>,
	bodyValues: Record<string, string | number>,
): KeyView {
	return {
		id,
		title: msg(`keys.${id}.title`, titleValues),
		body: msg(`keys.${id}.body`, bodyValues),
	};
}

function weakDefense(r: TeamAnalysis): KeyView | null {
	if (!isBottomRank(r.defenseRank, r.totalTeams)) return null;
	return key(
		"weakDefense",
		{},
		{
			x: r.avgGoalsAgainst.toFixed(1),
			rank: r.defenseRank as number,
			total: r.totalTeams,
		},
	);
}

function weakAttack(r: TeamAnalysis): KeyView | null {
	if (!isBottomRank(r.attackRank, r.totalTeams)) return null;
	return key(
		"weakAttack",
		{},
		{
			x: r.avgGoalsFor.toFixed(1),
			rank: r.attackRank as number,
			total: r.totalTeams,
		},
	);
}

function scorerDependency(r: TeamAnalysis): KeyView | null {
	const top = r.topScorer;
	if (!top || r.goalsFor === 0) return null;
	const pct = percentOf(top.goals, r.goalsFor);
	if (pct < REPORT_THRESHOLDS.scorerSharePct) return null;
	return key(
		"scorerDependency",
		{ player: top.fullName },
		{ goals: top.goals, goalsFor: r.goalsFor, pct },
	);
}

function twoScorers(r: TeamAnalysis): KeyView | null {
	const [p1, p2] = r.roster.filter((p) => !p.suspension).sort((x, y) => y.goals - x.goals);
	if (!p1 || !p2 || r.goalsFor === 0) return null;
	const sum = p1.goals + p2.goals;
	if (percentOf(sum, r.goalsFor) < REPORT_THRESHOLDS.twoScorersSharePct) return null;
	return key("twoScorers", { p1: p1.fullName, p2: p2.fullName }, { n: sum, goalsFor: r.goalsFor });
}

function coldForm(r: TeamAnalysis): KeyView | null {
	const lost = r.last5.filter((x) => x === "L").length;
	if (lost < REPORT_THRESHOLDS.coldFormLosses) return null;
	return key("coldForm", {}, { n: lost, m: r.last5.length });
}

function hotForm(r: TeamAnalysis): KeyView | null {
	const s = r.currentStreak;
	if (!s || s.type !== "W" || s.count < REPORT_THRESHOLDS.hotFormStreak) return null;
	return key("hotForm", {}, { n: s.count });
}

const RULES = [weakDefense, weakAttack, scorerDependency, twoScorers, coldForm, hotForm];

export function collectKeys(rival: TeamAnalysis): KeyView[] {
	if (rival.record.played < REPORT_THRESHOLDS.keysMinPlayed) return [];
	const keys = RULES.map((rule) => rule(rival)).filter(isPresent);
	// "Cierra a A y B" repite al goleador ya señalado por "Anula a A": se omite.
	const hasStar = keys.some((k) => k.id === "scorerDependency");
	return keys
		.filter((k) => !(hasStar && k.id === "twoScorers"))
		.slice(0, REPORT_THRESHOLDS.maxKeys);
}
