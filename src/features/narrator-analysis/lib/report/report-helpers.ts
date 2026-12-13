import type { NarratorAnalysis, TeamAnalysis } from "@/entities/narrator/model";
import { NO_DATA_METHOD, REPORT_THRESHOLDS } from "../../constants";
import type { FavoriteView, MessageView, Side } from "../../types";

export const SIDES: Side[] = ["a", "b"];

export function teamOf(analysis: NarratorAnalysis, side: Side): TeamAnalysis {
	return side === "a" ? analysis.teamA : analysis.teamB;
}

export function rivalSide(side: Side): Side {
	return side === "a" ? "b" : "a";
}

/** `b` es la etiqueta de negritas de `t.rich`: un valor con ese nombre se pisaría. */
export function msg(key: string, values: MessageView["values"] = {}): MessageView {
	if ("b" in values) throw new Error(`msg(${key}): el valor "b" choca con la etiqueta <b>`);
	return { key, values };
}

export function isPresent<T>(value: T | null | undefined): value is T {
	return value !== null && value !== undefined;
}

/** Favorito solo si hay datos y la diferencia supera el margen; si no, "even". */
export function getFavorite(analysis: NarratorAnalysis): FavoriteView {
	const { aWinPct, bWinPct, method } = analysis.winProbability;
	const gap = Math.abs(aWinPct - bWinPct);
	if (method === NO_DATA_METHOD || gap <= REPORT_THRESHOLDS.favoriteMarginPct) {
		return { side: "even" };
	}
	return aWinPct > bWinPct ? { side: "a", pct: aWinPct } : { side: "b", pct: bWinPct };
}

/** Un ranking (1 = mejor) está entre los últimos del torneo. */
export function isBottomRank(rank: number | null, total: number): boolean {
	return rank !== null && rank >= total - REPORT_THRESHOLDS.bottomRankOffset;
}

export function isTopRank(rank: number | null): boolean {
	return rank !== null && rank <= REPORT_THRESHOLDS.topRank;
}

/** % entero de `part` sobre `whole`; 0 si `whole` es 0. */
export function percentOf(part: number, whole: number): number {
	return whole > 0 ? Math.round((part / whole) * 100) : 0;
}
