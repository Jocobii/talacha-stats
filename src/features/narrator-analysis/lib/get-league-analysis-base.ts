/**
 * features/narrator-analysis/lib/get-league-analysis-base.ts
 *
 * Consulta TODO lo que el análisis pre-partido necesita de una liga, una sola
 * vez (el resultado sirve para cualquier par de equipos). Solo partidos en-app:
 * los importados de Excel (`completed`) no entran (decisión D2/D5 de
 * docs/ANALISIS-PREPARTIDO-V2.md).
 *
 * SOLO servidor. El valor devuelto es 100% JSON-safe para poder cachearse
 * (`unstable_cache` serializa a JSON): sin Map/Set/Date.
 */

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db, matches, matchdays, leagues } from "@/db";
import { getLeagueStandings } from "@/lib/standings";
import { findLeagueConfigOrDefaults } from "@/entities/league-config/queries";
import { COUNTED_MATCH_STATUSES, getLeagueMatchStatsRoster } from "@/entities/player/live-stats";
import { resolveGoals } from "@/entities/match/lib/resolve-goals";
import { getLeagueCardCycleRows, getPublicActiveSuspensions } from "@/entities/suspension/queries";
import type { BaseMatch, LeagueAnalysisBase } from "../types";

export async function getLeagueAnalysisBase(leagueId: string): Promise<LeagueAnalysisBase | null> {
	const league = await db.query.leagues.findFirst({ where: eq(leagues.id, leagueId) });
	if (!league) return null;

	const countedMatches = await findCountedMatches(leagueId);
	const matchIds = countedMatches.map((m) => m.id);

	const [standings, config, roster, cycles, activeSuspensions] = await Promise.all([
		getLeagueStandings(leagueId, { includeImported: false }),
		findLeagueConfigOrDefaults(leagueId),
		getLeagueMatchStatsRoster(leagueId, matchIds),
		getLeagueCardCycleRows(leagueId),
		getPublicActiveSuspensions(leagueId),
	]);

	return {
		league: { id: league.id, name: league.name, season: league.season },
		yellowThreshold: config.yellowThreshold,
		standings: standings.map((s) => ({
			teamId: s.teamId,
			teamName: s.teamName,
			played: s.played,
			wins: s.wins,
			draws: s.draws,
			losses: s.losses,
			goalsFor: s.goalsFor,
			goalsAgainst: s.goalsAgainst,
			points: s.points,
		})),
		matches: countedMatches.map(toBaseMatch),
		lastMatchday: maxJornada(countedMatches),
		roster,
		cycles: cycles.map((c) => ({
			playerId: c.globalPlayerId,
			totalYellows: c.totalYellows,
			priorCycles: c.priorCycles,
		})),
		suspensions: activeSuspensions.map((s) => ({ playerId: s.playerId, reason: s.reason })),
	};
}

// ── Partidos contados ────────────────────────────────────────────────────────

type CountedMatchRow = Awaited<ReturnType<typeof findCountedMatches>>[number];

/**
 * Más reciente primero: por jornada y, dentro de ella, por fecha. Ordenar solo
 * por fecha rompería la racha cuando una recuperación se juega después.
 */
function findCountedMatches(leagueId: string) {
	return db
		.select({
			id: matches.id,
			status: matches.status,
			homeTeamId: matches.homeTeamId,
			awayTeamId: matches.awayTeamId,
			homeScore: matches.homeScore,
			awayScore: matches.awayScore,
			matchDate: matches.matchDate,
			jornada: matchdays.number,
		})
		.from(matches)
		.leftJoin(matchdays, eq(matches.matchdayId, matchdays.id))
		.where(and(eq(matches.leagueId, leagueId), inArray(matches.status, COUNTED_MATCH_STATUSES)))
		.orderBy(sql`${matchdays.number} DESC NULLS LAST`, desc(matches.matchDate));
}

function toBaseMatch(m: CountedMatchRow): BaseMatch {
	const { homeGoals, awayGoals } = resolveGoals(m.status, m.homeScore, m.awayScore);
	return {
		homeTeamId: m.homeTeamId,
		awayTeamId: m.awayTeamId,
		homeScore: homeGoals,
		awayScore: awayGoals,
		matchDate: m.matchDate,
		jornada: m.jornada,
	};
}

function maxJornada(rows: CountedMatchRow[]): number | null {
	return rows.reduce<number | null>((max, m) => {
		if (m.jornada === null) return max;
		return max === null ? m.jornada : Math.max(max, m.jornada);
	}, null);
}
