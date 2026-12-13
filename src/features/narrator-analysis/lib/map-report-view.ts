/**
 * features/narrator-analysis/lib/map-report-view.ts
 *
 * ViewModel del reporte V3 (§19): `NarratorAnalysis` → lo que pinta la UI. PURO.
 * Solo calcula la pestaña activa. Los textos salen como `{ key, values }`; la UI
 * los traduce con next-intl.
 */

import type { NarratorAnalysis } from "@/entities/narrator/model";
import { shortLeagueName } from "@/shared/lib/league-name";
import type { MatchContext, ReportParams, ReportView } from "../types";
import { mapNarratorTab } from "./report/map-narrator-tab";
import { mapTechnicalTab } from "./report/map-technical-tab";

export function mapReportView(
	analysis: NarratorAnalysis,
	params: ReportParams,
	context: MatchContext | null = null,
): ReportView {
	return {
		header: {
			teamA: analysis.teamA.team.name,
			teamB: analysis.teamB.team.name,
			league: shortLeagueName(analysis.league.name),
			season: analysis.league.season,
			matchday: analysis.lastMatchday,
		},
		params,
		narrator: params.tab === "narrador" ? mapNarratorTab(analysis, context) : null,
		technical: params.tab === "tecnico" ? mapTechnicalTab(analysis, params.me) : null,
	};
}
