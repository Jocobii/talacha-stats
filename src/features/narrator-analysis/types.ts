/**
 * features/narrator-analysis/types.ts
 * Tipos compartidos de la feature (flujo BD del análisis pre-partido). No
 * duplicar en subcomponentes — importar desde aquí.
 */

/** Opción de equipo para el selector (ViewModel, §19). `position` es el lugar en la tabla. */
export type TeamOption = {
	id: string;
	name: string;
	position: number;
	points: number;
	played: number;
};

// ── Base de datos de una liga para el análisis pre-partido (flujo BD) ───────

/** Partido contado, con el marcador YA resuelto (W.O. = 3-0). Más reciente primero. */
export type BaseMatch = {
	homeTeamId: string;
	awayTeamId: string;
	homeScore: number;
	awayScore: number;
	/** `YYYY-MM-DD`. */
	matchDate: string;
	jornada: number | null;
};

export type BaseStandingRow = {
	teamId: string;
	teamName: string;
	played: number;
	wins: number;
	draws: number;
	losses: number;
	goalsFor: number;
	goalsAgainst: number;
	points: number;
};

export type BaseRosterEntry = {
	teamId: string;
	playerId: string;
	fullName: string;
	goals: number;
	assists: number;
	yellowCards: number;
	redCards: number;
	matchesPlayed: number;
};

export type BaseSuspension = {
	playerId: string;
	reason: "yellow_accumulation" | "red_card" | "manual";
};

export type BaseCycleRow = { playerId: string; totalYellows: number; priorCycles: number };

/**
 * Todo lo que el análisis necesita de UNA liga, para cualquier par de equipos.
 * Es el valor que se cachea por liga (nivel 1): 100% JSON-safe (sin Map/Set/Date).
 * Solo partidos en-app — los importados de Excel no entran (decisión D2/D5).
 */
export type LeagueAnalysisBase = {
	league: { id: string; name: string; season: string };
	yellowThreshold: number;
	/** Tabla en-app en orden de posición (la posición es el índice + 1). */
	standings: BaseStandingRow[];
	matches: BaseMatch[];
	lastMatchday: number | null;
	roster: BaseRosterEntry[];
	cycles: BaseCycleRow[];
	suspensions: BaseSuspension[];
};

// ── Reporte pre-partido V3 (ViewModels, §19) ────────────────────────────────

export type ReportTab = "narrador" | "tecnico";
export type Side = "a" | "b";

export type ReportParams = { tab: ReportTab; me: Side; editing: boolean };

/** Texto del reporte: llave i18n (relativa a `analysis.league`) + valores para `t.rich`. */
export type MessageView = {
	key: string;
	values: Record<string, string | number>;
};

export type FavoriteView = { side: Side; pct: number } | { side: "even" };

export type EssentialsView = {
	favorite: FavoriteView;
	probabilities: { a: number; draw: number; b: number };
	lowData: boolean;
	/** `null` cuando el motor no tiene datos para predecir el marcador. */
	prediction: {
		scoreA: number;
		scoreB: number;
		totalLabel: "cerrado" | "abierto" | "festival";
		bothScore: boolean;
	} | null;
	h2h: { aWins: number; draws: number; bWins: number; last: { a: number; b: number } | null };
};

/** `opening` = datos del duelo (comunes); `team` = todo lo de UN equipo (cómo llega + para llenar pausas). */
export type ScriptGroupView =
	| { id: "opening"; items: MessageView[] }
	| { id: "team"; side: Side; team: string; items: MessageView[] };

export type ThreatView = { side: Side; name: string; goals: number; perMatch: number };

/** Qué le pasa a la posición de un equipo en un escenario (ganar/empatar/perder). */
export type StakeOutcome =
	| { kind: "stay" }
	| { kind: "up"; position: number }
	| { kind: "down"; position: number }
	| { kind: "at"; position: number }
	| null;

export type StakeRowView = {
	side: Side;
	team: string;
	win: StakeOutcome;
	draw: StakeOutcome;
	loss: StakeOutcome;
};

export type FactView = { value: string; message: MessageView };

export type NarratorTabView = {
	essentials: EssentialsView;
	groups: ScriptGroupView[];
	threats: ThreatView[];
	stakes: { rows: StakeRowView[]; messages: MessageView[] };
	facts: FactView[];
};

export type ReportHeaderView = {
	teamA: string;
	teamB: string;
	league: string;
	season: string;
	/** `null` si la liga aún no tiene jornada registrada. */
	matchday: number | null;
};

export type ReportView = {
	header: ReportHeaderView;
	params: ReportParams;
	/** Solo se calcula cuando la pestaña activa es "narrador". */
	narrator: NarratorTabView | null;
	/** Solo se calcula cuando la pestaña activa es "tecnico". */
	technical: TechnicalTabView | null;
};

// ── Pestaña Cuerpo técnico (perspectiva `me`, rival = el otro lado) ─────────

export type KeyView = { id: string; title: MessageView; body: MessageView };

export type CompareRowId = "goalsFor" | "goalsAgainst" | "attack" | "defense" | "points";

export type CompareRowView = {
	id: CompareRowId;
	mine: string;
	rival: string;
	/** Anchos de barra, 0–100. */
	mineWidth: number;
	rivalWidth: number;
};

export type DangerLevel = "ALTO" | "MEDIO" | "BAJO";

export type RivalThreatView = {
	name: string;
	goals: number;
	perMatch: number;
	danger: DangerLevel;
	/** % de los goles del rival que hizo este jugador. */
	sharePct: number;
};

export type LastDuelView = {
	mine: number;
	rival: number;
	/** Historial desde mi lado: ganados-empatados-perdidos. */
	record: string;
} | null;

export type TechnicalTabView = {
	me: { side: Side; name: string };
	rival: {
		side: Side;
		name: string;
		position: number | null;
		record: { wins: number; draws: number; losses: number };
	};
	keys: KeyView[];
	compare: CompareRowView[];
	form: ("W" | "D" | "L")[];
	lastDuel: LastDuelView;
	/** Primer duelo: aún no se han enfrentado. */
	firstDuel: boolean;
	threats: RivalThreatView[];
	stakes: { win: StakeOutcome; draw: StakeOutcome; loss: StakeOutcome };
};

// ── Contexto de liga para "llenar pausas" (calculado de la base L1, sin tocar el motor) ──

export type NotableResult = { goalsFor: number; goalsAgainst: number; opponent: string };

export type ScorerStanding = {
	player: string;
	goals: number;
	/** Lugar en el goleo de la liga (competition rank: empates comparten lugar). */
	rank: number;
	/** Goles de diferencia con el líder del goleo (0 si es el líder). */
	gapToLeader: number;
};

export type TeamContext = {
	played: number;
	/** Partidos seguidos (los más recientes) anotando al menos un gol. */
	scoringStreak: number;
	cleanSheets: number;
	cleanSheetStreak: number;
	bestWin: NotableResult | null;
	worstLoss: NotableResult | null;
	/** Goles totales (a favor + en contra) por partido en sus juegos. `null` sin partidos. */
	avgTotalGoals: number | null;
	scorersCount: number;
	scorer: ScorerStanding | null;
	/** Puntos que le faltan al líder de la tabla (0 si lo es). */
	pointsBehindLeader: number;
};

export type MatchContext = {
	leagueMatches: number;
	/** Goles por partido de toda la liga; `null` sin partidos. */
	leagueAvgGoals: number | null;
	a: TeamContext;
	b: TeamContext;
};
