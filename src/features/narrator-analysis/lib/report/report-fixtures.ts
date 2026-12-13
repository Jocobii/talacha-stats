import type { NarratorAnalysis, RosterPlayer, TeamAnalysis } from "@/entities/narrator/model";

export function player(over: Partial<RosterPlayer> = {}): RosterPlayer {
	return {
		playerId: "p",
		fullName: "Jugador",
		goals: 0,
		assists: 0,
		contributions: 0,
		yellowCards: 0,
		redCards: 0,
		matchesPlayed: 4,
		goalsPerMatch: 0,
		dangerRating: "BAJO",
		yellowsInCycle: 0,
		yellowsToSuspension: null,
		suspension: null,
		...over,
	};
}

export function team(name: string, over: Partial<TeamAnalysis> = {}): TeamAnalysis {
	return {
		team: { id: name, name },
		position: 4,
		record: { wins: 2, draws: 1, losses: 1, played: 4 },
		points: 7,
		goalsFor: 10,
		goalsAgainst: 8,
		goalDiff: 2,
		avgGoalsFor: 2.5,
		avgGoalsAgainst: 2,
		last5: ["W", "L", "D"],
		currentStreak: null,
		roster: [],
		topScorer: null,
		topAssist: null,
		topContributor: null,
		topScoringThreats: [],
		cardRisk: [],
		suspended: [],
		attackRank: 5,
		defenseRank: 5,
		totalTeams: 10,
		...over,
	};
}

export function analysis(
	a: Partial<TeamAnalysis> = {},
	b: Partial<TeamAnalysis> = {},
	over: Partial<NarratorAnalysis> = {},
): NarratorAnalysis {
	return {
		league: { id: "l", name: "Liga Uno — Sede", season: "2026" },
		lastMatchday: 5,
		teamA: team("Aguilas", a),
		teamB: team("Tecos", b),
		winProbability: { aWinPct: 52, drawPct: 23, bWinPct: 25, method: "modelo" },
		headToHead: { total: 0, aWins: 0, draws: 0, bWins: 0, lastMatch: null },
		positionSimulator: {
			teamA: { currentPoints: 7, currentPosition: 4, ifWin: 3, ifDraw: 4, ifLoss: 5 },
			teamB: { currentPoints: 7, currentPosition: 6, ifWin: 5, ifDraw: null, ifLoss: 6 },
		},
		matchPrediction: {
			expectedGoalsA: 3,
			expectedGoalsB: 2,
			expectedTotal: 5,
			totalLabel: "festival",
			likelyScoreA: 3,
			likelyScoreB: 2,
			bothTeamsToScore: true,
			offensiveEdge: "A",
			defensiveEdge: "equal",
			hasData: true,
		},
		narratorBullets: [],
		funFacts: [],
		...over,
	};
}
