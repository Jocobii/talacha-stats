/**
 * features/org-site/index.ts
 *
 * Punto único de import externo del slice (FSD, §3.1 AGENTS.md). Fase 3:
 * se agrega el loader (`getOrgHomeView`) y los ViewModels (`types.ts`); las
 * secciones de UI reales llegan en la Fase 4 del plan
 * (docs/ORG-SITE-IMPLEMENTATION-PLAN.md), reemplazando `OrgHomeV2`.
 */

export { isOrgSiteV2 } from "./lib/is-org-site-v2";
export { getOrgHomeView } from "./lib/get-org-home-view";
export { default as OrgHomeV2 } from "./ui/OrgHomeV2";
export type { OrgSiteSearchParams } from "./lib/is-org-site-v2";
export {
	ORG_SITE_V2_QUERY,
	ORG_SITE_V2_SLUGS,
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
