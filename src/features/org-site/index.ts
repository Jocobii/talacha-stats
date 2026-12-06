/**
 * features/org-site/index.ts
 *
 * Punto único de import externo del slice (FSD, §3.1 AGENTS.md). Fase 4:
 * se agrega `OrgHomeSite` (composición real de las 8 secciones del home,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §8), que reemplaza al placeholder
 * `OrgHomeV2` de la Fase 0 (eliminado en este mismo paso).
 */

export { isOrgSiteV2 } from "./lib/is-org-site-v2";
export { getOrgHomeView } from "./lib/get-org-home-view";
export { OrgHomeSite, type OrgHomeSiteLabels } from "./ui/OrgHomeSite";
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
