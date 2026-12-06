/**
 * features/org-site/index.ts
 *
 * Punto único de import externo del slice (FSD, §3.1 AGENTS.md). Fase 4:
 * se agrega `OrgHomeSite` (composición real de las 8 secciones del home,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §8), que reemplaza al placeholder
 * `OrgHomeV2` de la Fase 0 (eliminado en ese paso). Fase 6: se agrega
 * `RulesPage` + `getRulesPageView` para la página `/reglamento` (§10.2) —
 * reusa el mismo `RulesView` del home, sin mapper nuevo. Fase 7: se agrega
 * `LeagueHeader` + `mapLeagueCard` (reusado tal cual para el encabezado de
 * la página de una liga individual, §10.3.1 — mismo `LeagueCardView` de
 * las tarjetas del home, ningún ViewModel nuevo). Fase 8: se borra el flag
 * de rollout `isOrgSiteV2`/`?v=2` y el home viejo — este sitio es el único
 * home de la organización.
 */

export { getOrgHomeView } from "./lib/get-org-home-view";
export { getRulesPageView } from "./lib/get-rules-page-view";
export { mapLeagueCard } from "./lib/map-league-card";
export { OrgHomeSite, type OrgHomeSiteLabels } from "./ui/OrgHomeSite";
export { RulesPage, type RulesPageLabels } from "./ui/rules/RulesPage";
export { LeagueHeader, type LeagueHeaderLabels } from "./ui/league/LeagueHeader";
export { LeagueStandingsTable, type StandingsRow } from "./ui/league/LeagueStandingsTable";
export {
	ORG_SITE_LIMITS,
	ORG_HOME_SECTIONS,
	ORG_SITE_TIMEZONE,
	WEEKDAY_ORDER,
	DAY_LABELS,
} from "./constants";
export type { OrgHomeSectionId } from "./constants";
export type {
	TeamRefView,
	OrgHeroView,
	UpcomingMatchView,
	ResultMatchView,
	MatchesTab,
	MatchesSectionView,
	StoryView,
	ScorerView,
	WallOfFameView,
	LeagueCardView,
	VenueCardView,
	RuleTileView,
	RulesView,
	OrgHomeView,
} from "./types";
