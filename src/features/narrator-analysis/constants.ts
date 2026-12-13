/**
 * features/narrator-analysis/constants.ts
 * Magic strings, sinónimos de columnas y límites del flujo Excel (§3.5 DRY).
 */

import type { CanonicalField } from "@/entities/narrator/model";
import { REQUIRED_FIELDS } from "@/entities/narrator/model";

// ── Límites de seguridad del endpoint público (§8) ──────────────────────────
export const EXCEL_LIMITS = {
	maxFileBytes: 2 * 1024 * 1024, // 2 MB — una tabla de posiciones es chica
	maxRows: 500, // filas de datos máximas a leer
	maxColumns: 50,
	allowedMimeTypes: [
		"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
		"application/vnd.ms-excel", // .xls
		"application/octet-stream", // algunos browsers no setean el mime correcto
	],
	allowedExtensions: [".xlsx", ".xls"],
} as const;

/**
 * Sinónimos por campo canónico. Se comparan ya normalizados (lowercase, sin
 * acentos ni signos) contra cada header del Excel. El orden importa: el primer
 * match gana. Cubre los encabezados más comunes de ligas amateur en México.
 */
export const COLUMN_SYNONYMS: Record<CanonicalField, string[]> = {
	team: ["equipo", "equipos", "club", "nombre", "team", "escuadra"],
	position: ["pos", "posicion", "lugar", "no", "num", "#", "rank", "puesto"],
	played: ["pj", "jj", "jug", "juegos", "partidos", "pg pe pp", "gp", "mp", "j"],
	wins: ["pg", "jg", "g", "ganados", "gana", "victorias", "w", "win"],
	draws: ["pe", "je", "e", "empates", "empate", "empatados", "d", "draw"],
	losses: ["pp", "jp", "p", "perdidos", "perdidas", "derrotas", "l", "loss"],
	goalsFor: ["gf", "goles a favor", "favor", "anotados", "gana goles", "goles favor"],
	goalsAgainst: ["gc", "ge", "goles en contra", "contra", "recibidos", "goles contra"],
	points: ["pts", "puntos", "pt", "points", "punt"],
} as const;

/**
 * Etiquetas y ayuda para la UI de mapeo. `required` refleja REQUIRED_FIELDS
 * (Equipo, Pts, GF, GC) — el mínimo para un análisis útil.
 */
export const FIELD_LABELS: Record<CanonicalField, { label: string; required: boolean }> = {
	team: { label: "Equipo", required: true },
	points: { label: "Puntos (PTS)", required: true },
	goalsFor: { label: "Goles a favor (GF)", required: true },
	goalsAgainst: { label: "Goles en contra (GC)", required: true },
	position: { label: "Posición (Pos)", required: false },
	played: { label: "Partidos jugados (PJ)", required: false },
	wins: { label: "Ganados (G)", required: false },
	draws: { label: "Empatados (E)", required: false },
	losses: { label: "Perdidos (P)", required: false },
};

export const REQUIRED_FIELD_SET: ReadonlySet<CanonicalField> = new Set(REQUIRED_FIELDS);

/** Cuántas filas del inicio mostrar al usuario para que elija la de encabezados. */
export const HEADER_PICKER_ROWS = 6;

/** Filas de vista previa antes de pedir scroll (mobile). */
export const PREVIEW_ROWS_COLLAPSED = 12;

/**
 * Persistimos SOLO la plantilla de mapeo (qué columna es qué), nunca los datos.
 * Así, al subir un Excel con el mismo formato en otra cancha, se auto-aplica y
 * el flujo se reduce a subir → elegir equipos (NN/g Wizards, recomendación #8).
 * Los datos se limpian al refrescar o subir otro archivo.
 */
export const MAPPING_TEMPLATE_KEY = "ts.narrator.excel.mappingTemplate.v1";

// ── URLs del flujo BD ───────────────────────────────────────────────────────

/** Qué analizar en el export: la liga se identifica por org + slug (el servidor valida la pertenencia). */
export type NarratorExportTarget = {
	orgSlug: string;
	leagueSlug: string;
	teamA: string;
	teamB: string;
};

/** Export descargable (pdf/png) del mismo análisis. */
export const NARRATOR_EXPORT_URL = (format: "pdf" | "png", target: NarratorExportTarget): string =>
	`/api/narrator/export?format=${format}` +
	`&org=${encodeURIComponent(target.orgSlug)}&league=${encodeURIComponent(target.leagueSlug)}` +
	`&a=${target.teamA}&b=${target.teamB}`;

// ── Umbrales del reporte pre-partido (punto de partida; ajustar con ligas reales) ──
export const REPORT_THRESHOLDS = {
	/** Diferencia mínima (puntos porcentuales) entre A y B para llamar "favorito" a alguien. */
	favoriteMarginPct: 10,
	/** Un ranking de ataque/defensa ≤ N es "de los mejores". */
	topRank: 2,
	/** Un ranking de ataque/defensa ≥ total − N es "de los peores". */
	bottomRankOffset: 2,
	/** % mínimo de los goles del equipo que debe hacer un goleador para destacarlo. */
	scorerSharePct: 25,
	/** |diferencia de gol| mínima para mostrarla como dato curioso. */
	goalDiff: 10,
	/** Jugadores de peligro ALTO mínimos en un equipo para mostrar el dato. */
	dangerCount: 2,
	/** Racha mínima para mostrarla como dato curioso. */
	factStreak: 3,
	/** Racha mínima para mencionarla en "Cómo llegan". */
	scriptStreak: 2,
	/** Partidos jugados mínimos para decir que un equipo "sigue invicto". */
	unbeatenPlayed: 3,
	/** Máximo de datos curiosos visibles. */
	maxFacts: 3,
	/** % mínimo de los goles del rival que deben hacer sus 2 mejores goleadores juntos. */
	twoScorersSharePct: 40,
	/** Derrotas mínimas en los últimos 5 para decir que el rival "llega mal". */
	coldFormLosses: 3,
	/** Victorias seguidas mínimas para decir que el rival "llega en racha". */
	hotFormStreak: 3,
	/** Máximo de claves para ganarle. */
	maxKeys: 3,
	/** Partidos jugados mínimos del rival para sacar claves. */
	keysMinPlayed: 3,
	/**
	 * Tolerancia de inicio de temporada: los datos que comparan rankings o porcentajes
	 * (datos curiosos, claves) solo salen cuando AMBOS equipos jugaron al menos esto.
	 */
	rankingsMinPlayed: 3,
} as const;

/**
 * Tolerancia de las frases "para llenar pausas": partidos jugados mínimos del equipo
 * (o de la liga) para que cada dato tenga sentido. Con menos, la frase no se muestra.
 */
export const FILLER_THRESHOLDS = {
	/** Goles mínimos de un goleador para hablar de su lugar en el goleo de la liga. */
	scorerMinGoals: 3,
	/** Solo se menciona su lugar en el goleo si está dentro del top N. */
	scorerMaxRank: 3,
	/** Se avisa de un hito (5, 10, 15…) si faltan N goles o menos. */
	milestoneStep: 5,
	milestoneWithin: 2,
	/** Partidos jugados mínimos del equipo para cada regla. */
	scoringStreakMinPlayed: 4,
	cleanSheetMinPlayed: 4,
	bestResultMinPlayed: 3,
	bestResultMinMargin: 3,
	leagueAvgMinPlayed: 3,
	distinctScorersMinPlayed: 3,
	distinctScorersMinGoals: 6,
	leaderGapMinPlayed: 3,
	/** Partidos de la liga mínimos para comparar contra su promedio. */
	leagueAvgMinMatches: 6,
	/** Razón (goles por partido del equipo / promedio de la liga) para decir "alto" o "bajo". */
	avgHighRatio: 1.5,
	avgLowRatio: 0.6,
	/** Pocos o muchos goleadores distintos. */
	fewScorers: 2,
	manyScorers: 6,
	/** Distancia máxima (puntos) al liderato para mencionarla. */
	leaderGapMax: 3,
	/** Racha mínima de porterías en cero seguidas. */
	cleanSheetStreak: 2,
} as const;

/** `winProbability.method` cuando no hay datos suficientes (lo emite el motor). */
export const NO_DATA_METHOD = "sin_datos";
