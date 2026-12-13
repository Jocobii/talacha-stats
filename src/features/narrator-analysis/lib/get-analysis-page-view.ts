/**
 * features/narrator-analysis/lib/get-analysis-page-view.ts
 *
 * ViewModel de la página `/{liga}/analisis`: base de la liga (L1 cacheada) →
 * qué mostrar → si hay reporte, su análisis (L2 cacheada). SOLO servidor.
 */

import { cache } from "react";
import type { NarratorAnalysis } from "@/entities/narrator/model";
import type { MatchContext, TeamOption } from "../types";
import { getCachedLeagueAnalysisBase } from "./analysis-cache";
import { getMatchupAnalysis } from "./get-matchup-analysis";
import { titleCaseAnalysisNames } from "./map-analysis-view";
import { buildMatchContext } from "./match-context";
import { resolveMatchupSelection, type SelectionNotice } from "./resolve-matchup-selection";

export type AnalysisPageView =
	| { kind: "empty" }
	| { kind: "select"; teams: TeamOption[]; teamA: string; teamB: string; notice: SelectionNotice }
	| {
			kind: "report";
			teams: TeamOption[];
			teamA: string;
			teamB: string;
			analysis: NarratorAnalysis;
			context: MatchContext;
	  };

/** `cache` de React: `generateMetadata` y la página comparten el cálculo dentro del mismo request. */
export const getAnalysisPageView = cache(
	async (
		leagueId: string,
		rawA: string | undefined,
		rawB: string | undefined,
		editing = false,
	): Promise<AnalysisPageView> => {
		const base = await getCachedLeagueAnalysisBase(leagueId);
		if (!base) return { kind: "empty" };

		const selection = resolveMatchupSelection(base, rawA, rawB);
		if (selection.kind !== "report") return selection;
		// `?editar=1`: volver al selector con los equipos ya elegidos, sin aviso.
		if (editing) return { ...selection, kind: "select", notice: null };

		const analysis = await getMatchupAnalysis(leagueId, selection.teamA, selection.teamB);
		// La base y el análisis se cachean aparte: si una caducó entre ambas, volvemos al selector.
		if (!analysis) {
			return {
				kind: "select",
				teams: selection.teams,
				teamA: "",
				teamB: "",
				notice: "invalidTeam",
			};
		}
		const context = buildMatchContext(base, selection.teamA, selection.teamB);
		return { ...selection, analysis: titleCaseAnalysisNames(analysis), context };
	},
);
