/**
 * Punto de color por tono de estado de liga (mockup: fase regular = marca,
 * liguilla = ámbar #fbbf24, inscripciones = azul #60a5fa).
 */
import type { LeagueStatusChipTone } from "../../lib/resolve-league-status-tone";

export const STATUS_DOT_CLASS: Record<LeagueStatusChipTone, string> = {
	brand: "bg-brand",
	amber: "bg-amber-400",
	blue: "bg-blue-400",
	neutral: "bg-ink-3",
};

export const STATUS_TEXT_CLASS: Record<LeagueStatusChipTone, string> = {
	brand: "text-brand border-brand/40",
	amber: "text-amber-400 border-amber-400/40",
	blue: "text-blue-400 border-blue-400/40",
	neutral: "text-ink-2 border-line",
};
