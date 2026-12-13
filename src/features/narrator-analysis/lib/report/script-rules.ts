/**
 * Guion del narrador: frases estructuradas (llave i18n + valores), sin texto final.
 * Sin asistencias, bajas ni tarjetas (decisión de producto: antes del partido no se
 * sabe quién asistirá).
 */

import type { NarratorAnalysis, TeamAnalysis } from "@/entities/narrator/model";
import { REPORT_THRESHOLDS } from "../../constants";
import type { MessageView, Side } from "../../types";
import { getFavorite, isPresent, msg, teamOf } from "./report-helpers";

function favoriteMessage(a: NarratorAnalysis): MessageView {
	const fav = getFavorite(a);
	if (fav.side === "even") {
		const p = a.winProbability;
		return msg("script.opening.even", {
			teamA: a.teamA.team.name,
			teamB: a.teamB.team.name,
			pa: p.aWinPct,
			pd: p.drawPct,
			pb: p.bWinPct,
		});
	}
	return msg("script.opening.favorite", { team: teamOf(a, fav.side).team.name, pct: fav.pct });
}

function tableMessage(a: NarratorAnalysis): MessageView | null {
	const { teamA, teamB } = a;
	if (teamA.position === null || teamB.position === null) return null;
	const leader = [teamA, teamB].find((t) => t.position === 1);
	if (!leader) {
		return msg("script.opening.table", {
			teamA: teamA.team.name,
			pa: teamA.position,
			teamB: teamB.team.name,
			pb: teamB.position,
		});
	}
	const other = leader === teamA ? teamB : teamA;
	return msg("script.opening.leader", {
		leader: leader.team.name,
		other: other.team.name,
		pos: other.position as number,
	});
}

function h2hMessage(a: NarratorAnalysis): MessageView | null {
	const { total, lastMatch } = a.headToHead;
	if (total === 0 || !lastMatch) return null;
	const { aGoals, bGoals } = lastMatch;
	const values = { n: total, x: Math.max(aGoals, bGoals), y: Math.min(aGoals, bGoals) };
	if (aGoals === bGoals) return msg("script.opening.h2hDraw", values);
	const winner = aGoals > bGoals ? a.teamA.team.name : a.teamB.team.name;
	return msg("script.opening.h2hWin", { ...values, winner });
}

export function openingMessages(a: NarratorAnalysis): MessageView[] {
	return [favoriteMessage(a), tableMessage(a), h2hMessage(a)].filter(isPresent);
}

function recordMessage(t: TeamAnalysis): MessageView | null {
	if (t.record.played === 0) return null;
	return msg("script.form.record", {
		team: t.team.name,
		w: t.record.wins,
		d: t.record.draws,
		l: t.record.losses,
		pts: t.points,
		avg: t.avgGoalsFor.toFixed(1),
	});
}

function momentumMessage(t: TeamAnalysis): MessageView | null {
	const streak = t.currentStreak;
	if (streak && streak.count >= REPORT_THRESHOLDS.scriptStreak) {
		return msg("script.form.streak", { team: t.team.name, n: streak.count, type: streak.type });
	}
	if (t.last5.length < 2) return null;
	if (t.last5[0] === "W") return msg("script.form.justWon", { team: t.team.name });
	return t.last5[0] === "L" ? msg("script.form.justLost", { team: t.team.name }) : null;
}

function unbeatenMessage(t: TeamAnalysis): MessageView | null {
	const ok = t.record.played >= REPORT_THRESHOLDS.unbeatenPlayed && t.record.losses === 0;
	return ok ? msg("script.form.unbeaten", { team: t.team.name }) : null;
}

/** Lugar en ataque y defensa de la liga; solo con muestra suficiente (tolerancia de inicio de temporada). */
function ranksMessage(t: TeamAnalysis): MessageView | null {
	const { attackRank, defenseRank, totalTeams } = t;
	if (
		t.record.played < REPORT_THRESHOLDS.rankingsMinPlayed ||
		attackRank === null ||
		defenseRank === null
	)
		return null;
	return msg("script.form.ranks", {
		team: t.team.name,
		attack: attackRank,
		defense: defenseRank,
		total: totalTeams,
		gf: t.avgGoalsFor.toFixed(1),
		ga: t.avgGoalsAgainst.toFixed(1),
	});
}

export function formMessages(a: NarratorAnalysis, side: Side): MessageView[] {
	const t = teamOf(a, side);
	return [recordMessage(t), ranksMessage(t), momentumMessage(t), unbeatenMessage(t)].filter(
		isPresent,
	);
}
