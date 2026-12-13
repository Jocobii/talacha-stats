/**
 * features/narrator-analysis/lib/build-input-from-db.ts
 *
 * Adapter BD → motor. PURO: recibe la base ya consultada de la liga
 * (`LeagueAnalysisBase`) y dos equipos, y produce el `NarratorInput` que
 * consume `computeNarratorAnalysis`. Sin `@/db` — así se prueba sin base de datos.
 */

import type {
	DangerRating,
	LeagueStandingRow,
	NarratorInput,
	RosterPlayer,
	RosterSuspension,
	TeamInputData,
} from "@/entities/narrator/model";
import { computeYellowCycle } from "@/entities/suspension/lib/yellow-cycle";
import type { BaseCycleRow, BaseRosterEntry, BaseSuspension, LeagueAnalysisBase } from "../types";
import { calcStreak, getLast5 } from "./team-form";

const SUSPENSION_LABEL: Record<BaseSuspension["reason"], string> = {
	red_card: "Roja directa",
	yellow_accumulation: "Acumulación de amarillas",
	manual: "Sanción",
};

/** Si un jugador tiene varias sanciones vigentes, la más "dura" explica su ausencia. */
const SUSPENSION_PRIORITY: BaseSuspension["reason"][] = [
	"red_card",
	"yellow_accumulation",
	"manual",
];

export function buildInputFromDb(
	base: LeagueAnalysisBase,
	teamAId: string,
	teamBId: string,
): NarratorInput | null {
	const teamA = buildTeamInput(base, teamAId);
	const teamB = buildTeamInput(base, teamBId);
	if (!teamA || !teamB) return null;

	return {
		league: base.league,
		lastMatchday: base.lastMatchday,
		teamA,
		teamB,
		yellowThreshold: base.yellowThreshold,
		standings: toStandingRows(base),
		matches: base.matches.map((m) => ({
			homeTeamId: m.homeTeamId,
			awayTeamId: m.awayTeamId,
			homeScore: m.homeScore,
			awayScore: m.awayScore,
			matchDate: m.matchDate,
		})),
	};
}

function toStandingRows(base: LeagueAnalysisBase): LeagueStandingRow[] {
	return base.standings.map((s) => ({
		teamId: s.teamId,
		points: s.points,
		goalsFor: s.goalsFor,
		goalsAgainst: s.goalsAgainst,
	}));
}

function buildTeamInput(base: LeagueAnalysisBase, teamId: string): TeamInputData | null {
	const index = base.standings.findIndex((s) => s.teamId === teamId);
	// Un equipo fuera de la tabla (inactivo o de otra liga) no se puede analizar.
	if (index < 0) return null;
	const standing = base.standings[index];

	const last5 = getLast5(teamId, base.matches);

	return {
		team: { id: standing.teamId, name: standing.teamName },
		position: index + 1,
		record: {
			wins: standing.wins,
			draws: standing.draws,
			losses: standing.losses,
			played: standing.played,
		},
		points: standing.points,
		goalsFor: standing.goalsFor,
		goalsAgainst: standing.goalsAgainst,
		last5,
		currentStreak: calcStreak(last5),
		roster: buildRoster(base, teamId),
	};
}

// ── Plantel ──────────────────────────────────────────────────────────────────

function buildRoster(base: LeagueAnalysisBase, teamId: string): RosterPlayer[] {
	const cycles = new Map(base.cycles.map((c) => [c.playerId, c]));
	const suspensions = groupSuspensions(base.suspensions);

	return base.roster
		.filter((entry) => entry.teamId === teamId)
		.map((entry) =>
			toRosterPlayer(
				entry,
				cycles.get(entry.playerId),
				suspensions.get(entry.playerId),
				base.yellowThreshold,
			),
		)
		.sort(byContribution);
}

function toRosterPlayer(
	entry: BaseRosterEntry,
	cycle: BaseCycleRow | undefined,
	suspension: RosterSuspension | undefined,
	threshold: number,
): RosterPlayer {
	const goalsPerMatch =
		entry.matchesPlayed > 0 ? Math.round((entry.goals / entry.matchesPlayed) * 100) / 100 : 0;
	const yellowCycle = computeYellowCycle({
		totalYellows: cycle?.totalYellows ?? 0,
		priorCycles: cycle?.priorCycles ?? 0,
		threshold,
	});

	return {
		playerId: entry.playerId,
		fullName: entry.fullName,
		goals: entry.goals,
		assists: entry.assists,
		contributions: entry.goals + entry.assists,
		yellowCards: entry.yellowCards,
		redCards: entry.redCards,
		matchesPlayed: entry.matchesPlayed,
		goalsPerMatch,
		dangerRating: calcDangerRating(goalsPerMatch, entry.goals),
		yellowsInCycle: yellowCycle.yellowsInCycle,
		yellowsToSuspension: yellowCycle.toNextSuspension,
		suspension: suspension ?? null,
	};
}

function groupSuspensions(list: BaseSuspension[]): Map<string, RosterSuspension> {
	const byPlayer = new Map<string, RosterSuspension>();
	for (const reason of SUSPENSION_PRIORITY) {
		for (const s of list) {
			if (s.reason !== reason || byPlayer.has(s.playerId)) continue;
			byPlayer.set(s.playerId, { reason, label: SUSPENSION_LABEL[reason] });
		}
	}
	return byPlayer;
}

/** Más contribuciones → más goles → nombre. El motor asume el roster ya ordenado. */
function byContribution(a: RosterPlayer, b: RosterPlayer): number {
	if (b.contributions !== a.contributions) return b.contributions - a.contributions;
	if (b.goals !== a.goals) return b.goals - a.goals;
	return a.fullName.localeCompare(b.fullName);
}

function calcDangerRating(goalsPerMatch: number, totalGoals: number): DangerRating {
	if (goalsPerMatch > 1 || totalGoals >= 8) return "ALTO";
	if (goalsPerMatch >= 0.5 || totalGoals >= 4) return "MEDIO";
	return "BAJO";
}
