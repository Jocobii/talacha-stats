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
 * home de la organización. Dic 2026: la página de liga pasa a pixel perfect
 * del mockup B1/B2 + selector E3 (`getLeaguePageView`, `LeaguePageShell`,
 * `LeagueHero`, paneles por pestaña); `LeagueHeader`/`LeagueStandingsTable`
 * se reemplazaron.
 */

export { getOrgHomeView } from "./lib/get-org-home-view";
export { mapOrgSiteFeatures } from "./lib/map-org-site-features";
export { mapOrgWhatsappCta } from "./lib/map-whatsapp-cta";
export { getOrgServicesView } from "./lib/get-org-services-view";
export { getOrgRentalsView } from "./lib/get-org-rentals-view";
export { RentalVenuesPage, type RentalVenuesPageLabels } from "./ui/venues/RentalVenuesPage";
export type { VenueCardLabels } from "./ui/venues/VenueCard";
export { ServicesPage, type ServicesPageLabels } from "./ui/services/ServicesPage";
export { getRulesPageView } from "./lib/get-rules-page-view";
export { mapLeagueCard } from "./lib/map-league-card";
export { getLeaguesIndexView } from "./lib/get-leagues-index-view";
export { LeaguesIndexPage, type LeaguesIndexLabels } from "./ui/leagues/LeaguesIndexPage";
export { OrgHomeSite, type OrgHomeSiteLabels } from "./ui/OrgHomeSite";
export { RulesPage, type RulesPageLabels } from "./ui/rules/RulesPage";
// Página de liga — mockup B1/B2 + selector E3 (plan §10.3, §16.4)
export { getLeaguePageView } from "./lib/get-league-page-view";
export { LeagueHero } from "./ui/league/LeagueHero";
export { LeaguePageShell, type LeagueTabId } from "./ui/league/LeaguePageShell";
export { LeagueSidebar } from "./ui/league/LeagueSidebar";
export {
	buildLeagueTabs,
	type LeagueTabsLabels,
	type LeagueScorersInput,
} from "./ui/league/build-league-tabs";
export type * from "./league-page-types";
export {
	ORG_SITE_LIMITS,
	HERO_SEARCH_INPUT_ID,
	ORG_HOME_SECTIONS,
	ORG_SITE_TIMEZONE,
	WEEKDAY_ORDER,
	DAY_LABELS,
	DAY_SHORT_LABELS,
} from "./constants";
export type { OrgHomeSectionId } from "./constants";
export type {
	TeamRefView,
	OrgHeroView,
	HeroNameView,
	HeroTaglineView,
	HeroLeagueView,
	HeroLiveView,
	HeroCtaView,
	HeroInfoView,
	OrgHomeMessages,
	UpcomingMatchView,
	ResultMatchView,
	MatchesTab,
	MatchesSectionView,
	StoryView,
	ScorerView,
	WallOfFameView,
	LeagueCardView,
	VenueCardView,
	VenueRentalView,
	RuleTileView,
	RulesView,
	OrgHomeView,
	OrgSiteFeatures,
	OrgWhatsappCta,
	ServiceCardView,
	FinishedLeagueView,
	LeaguesIndexView,
} from "./types";
