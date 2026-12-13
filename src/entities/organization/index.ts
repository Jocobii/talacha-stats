export {
	CreateOrganizationSchema,
	UpdateOrganizationSchema,
	SlugAvailabilitySchema,
	generateSlug,
} from "./model";

export type { CreateOrganizationInput, UpdateOrganizationInput, SlugAvailability } from "./model";
export type { Organization } from "@/db/schema";

export {
	// Admin
	getOrganizationById,
	getOrganizationBySlug,
	listOrganizations,
	getOrganizationByUserId,
	getOrganizationWithDetails,
	getUsersByOrganization,
	getLeaguesByOrganization,
	listAllLeaguesWithTeamCount,
	// Público — directorio
	listOrganizationsPublic,
	listOrganizationsPublicPaginated,
	getPublicOrganization,
	getPublicLeague,
	getLatestStandings,
	searchTopScorers,
	getPublicMatchdays,
	getLeagueZones,
	// Público — hub
	getLeagueSnapshot,
	getOrgHubStats,
	getLeaguesShowcase,
	getOrgUpcomingMatches,
	getOrgRecentResults,
	getOrgLatestResultPerLeague,
	getOrgTopScorers,
	getOrgMatchesToday,
	searchOrgTeams,
	// Público — sitio (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §6)
	getOrgPublicCounts,
	getOrgLeagueCards,
	getPublicLeagueHeader,
	getOrgPublicVenues,
	countRentableOrgVenues,
	// Verificaciones
	listPendingVerifications,
	approveOrganization,
	// Onboarding Parte 2 (Arranque)
	getArranqueState,
	// Escritura
	createOrganization,
	updateOrganization,
	deleteOrganization,
	setUserOrganization,
} from "./queries";

export { findOrgContactByOrgId, upsertOrgContact } from "./contact-queries";
export type { OrgContactValues } from "./contact-queries";

export { deriveArranqueState } from "./lib/derive-arranque-state";
export type { ArranqueState, ArranqueCounts } from "./lib/derive-arranque-state";

export { deriveLeagueSiteStatus } from "./lib/derive-league-site-status";
export type { LeagueSiteStatus, LeagueSiteStatusInput } from "./lib/derive-league-site-status";

export type {
	LeagueSnapshot,
	OrgHubStats,
	OrgFeedMatch,
	LeagueShowcaseItem,
	PendingVerification,
	PublicMatchday,
	PublicMatchInfo,
	PublicZone,
	LeagueWithTeamCount,
	TopScorerRow,
	OrgDirectoryItem,
	OrgDirectoryFilters,
	OrgDirectorySort,
	OrgTopScorer,
	OrgTeamSearchResult,
	OrgPublicCounts,
	OrgLeagueCardDto,
	OrgPublicVenueDto,
	PublicOrganization,
} from "./queries";

// Tema visual (docs/ORG-THEMING.md)
export { findOrgThemeBySlug, findOrgThemeByOrgId, upsertOrgTheme } from "./theme-queries";

// Liguilla pública (página de liga, docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.3)
export { getPublicLeagueBrackets } from "./bracket-queries";
export type { PublicBracketDto, PublicBracketTeam } from "./bracket-queries";
// Temporadas anteriores del índice /ligas (plan §16)
export { getOrgFinishedLeagues } from "./finished-leagues-queries";
export type { OrgFinishedLeagueDto } from "./finished-leagues-queries";
