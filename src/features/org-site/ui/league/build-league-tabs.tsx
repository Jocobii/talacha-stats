/**
 * features/org-site/ui/league/build-league-tabs.tsx
 *
 * Arma las pestañas de la página de liga con su panel ya renderizado.
 * Tabla y Goleadores siempre; Jornada si hay jornadas publicadas; Liguilla
 * si existe un bracket real; Sancionados si hay alguno vigente.
 */

import type { LeaguePageView, ScorerRowView } from "../../league-page-types";
import type { LeagueTab } from "./LeaguePageShell";
import { StandingsPanel } from "./StandingsPanel";
import { ScorersPanel } from "./ScorersPanel";
import { MatchdayPanel } from "./MatchdayPanel";
import { BracketPanel } from "./BracketPanel";
import { SuspensionsPanel } from "./SuspensionsPanel";

export type LeagueTabsLabels = {
	tabs: {
		standings: string;
		scorers: string;
		matchday: string;
		playoffs: string;
		suspended: string;
	};
	caption: string;
	emptyStandings: string;
	emptyScorers: string;
	emptyMatchdays: string;
};

export type LeagueScorersInput = {
	rows: ScorerRowView[];
	page: number;
	totalPages: number;
	query: string;
	baseHref: string;
};

function nextMatchdayNumber(view: LeaguePageView): number | null {
	const { nextIndex, items } = view.matchdays;
	return nextIndex === null ? null : (items[nextIndex]?.number ?? null);
}

export function buildLeagueTabs(
	view: LeaguePageView,
	scorers: LeagueScorersInput,
	labels: LeagueTabsLabels,
): LeagueTab[] {
	const tabs: (LeagueTab | false)[] = [
		{
			id: "tabla",
			label: labels.tabs.standings,
			panel: (
				<StandingsPanel
					rows={view.standings}
					legend={view.zoneLegend}
					caption={labels.caption}
					emptyText={labels.emptyStandings}
				/>
			),
		},
		{
			id: "goleadores",
			label: labels.tabs.scorers,
			panel: <ScorersPanel {...scorers} emptyText={labels.emptyScorers} />,
		},
		view.matchdays.items.length > 0 && {
			id: "jornada",
			label: labels.tabs.matchday,
			panel: <MatchdayPanel view={view.matchdays} emptyText={labels.emptyMatchdays} />,
		},
		view.brackets.length > 0 && {
			id: "playoffs",
			label: labels.tabs.playoffs,
			panel: <BracketPanel brackets={view.brackets} />,
		},
		view.suspensions.length > 0 && {
			id: "sancionados",
			label: labels.tabs.suspended,
			panel: <SuspensionsPanel items={view.suspensions} nextMatchday={nextMatchdayNumber(view)} />,
		},
	];
	return tabs.filter((tab): tab is LeagueTab => tab !== false);
}
