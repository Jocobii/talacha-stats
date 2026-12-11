/**
 * Helpers de composición de la página de liga (separados de page.tsx por el
 * límite de 150 líneas, §3.5 AGENTS.md): labels i18n de las pestañas y la
 * próxima jornada para la barra lateral.
 */

import type { getTranslations } from "next-intl/server";
import type { LeaguePageView, LeagueTabsLabels } from "@/features/org-site";

type Translator = Awaited<ReturnType<typeof getTranslations>>;

export function buildTabsLabels(t: Translator, leagueName: string): LeagueTabsLabels {
	return {
		tabs: {
			standings: t("league.tabs.standings"),
			scorers: t("league.tabs.scorers"),
			matchday: t("league.tabs.matchday"),
			playoffs: t("league.tabs.playoffs"),
			suspended: t("league.tabs.suspended"),
		},
		caption: t("leaguePage.table.caption", { league: leagueName }),
		emptyStandings: t("league.emptyStandings"),
		emptyScorers: t("league.emptyScorers"),
		emptyMatchdays: t("matchdayView.empty"),
	};
}

export function nextMatchday(view: LeaguePageView) {
	const { nextIndex, items } = view.matchdays;
	return nextIndex === null ? null : (items[nextIndex] ?? null);
}
