import type { ReactNode } from "react";
import { Stack } from "@/shared/ui/layout";
import { ORG_SITE_LIMITS } from "../constants";
import type { OrgHomeView, ServiceCardView } from "../types";
import { OrgHero, type OrgHeroLabels } from "./hero/OrgHero";
import { OrgMatchesSection, type OrgMatchesLabels } from "./matches/OrgMatchesSection";
import { OrgStoriesSection, type OrgStoriesLabels } from "./stories/OrgStoriesSection";
import { OrgWallSection, type OrgWallLabels } from "./wall/OrgWallSection";
import { OrgLeaguesSection, type OrgLeaguesLabels } from "./leagues/OrgLeaguesSection";
import { OrgVenuesSection, type OrgVenuesLabels } from "./venues/OrgVenuesSection";
import { OrgServicesSection, type OrgServicesLabels } from "./services/OrgServicesSection";
import { OrgRulesSection, type OrgRulesLabels } from "./rules/OrgRulesSection";
import { OrgClosingSection, type OrgClosingLabels } from "./closing/OrgClosingSection";

export type OrgHomeSiteLabels = {
	hero: OrgHeroLabels;
	matches: OrgMatchesLabels;
	stories: OrgStoriesLabels;
	wall: OrgWallLabels;
	leagues: OrgLeaguesLabels;
	venues: OrgVenuesLabels;
	services: OrgServicesLabels;
	rules: OrgRulesLabels;
	closing: OrgClosingLabels;
};

/**
 * features/org-site/ui/OrgHomeSite.tsx
 *
 * Composición del home real del sitio público (Fase 4, reemplaza
 * `OrgHomeV2`): renderiza las 8 secciones en el orden de
 * `ORG_HOME_SECTIONS` (constants.ts). Server Component puro — todos los
 * datos ya vienen resueltos en `view` (de `getOrgHomeView`) y `labels`
 * (de `getTranslations`, resuelto por `page.tsx`).
 */
export function OrgHomeSite({
	view,
	services,
	labels,
	search,
	orgDomain,
	trialBanner,
}: {
	view: OrgHomeView;
	/** Servicios activos (ya vacíos si el módulo no está habilitado). */
	services: ServiceCardView[];
	labels: OrgHomeSiteLabels;
	search: ReactNode;
	orgDomain: string;
	trialBanner?: ReactNode;
}) {
	return (
		<>
			{trialBanner && (
				<div className="mx-auto w-full max-w-[1280px] px-5 pt-5 sm:px-10">{trialBanner}</div>
			)}
			<OrgHero view={view.hero} labels={labels.hero} search={search} />
			{/* Ritmo del mockup: 40px entre secciones en móvil, 72px en escritorio. */}
			<Stack
				gap="none"
				className="mx-auto max-w-[1280px] gap-10 px-5 pt-10 sm:gap-[72px] sm:px-10 sm:pt-[72px]"
			>
				<OrgMatchesSection view={view.matches} labels={labels.matches} />
				<OrgStoriesSection stories={view.stories} orgDomain={orgDomain} labels={labels.stories} />
				<OrgWallSection
					view={view.wallOfFame}
					rankingHref={view.rankingHref}
					labels={labels.wall}
				/>
				<OrgLeaguesSection leagues={view.leagues} labels={labels.leagues} />
				<OrgVenuesSection venues={view.venues} labels={labels.venues} />
				<OrgServicesSection
					services={services}
					limit={ORG_SITE_LIMITS.homeServices}
					labels={labels.services}
				/>
				<OrgRulesSection view={view.rules} labels={labels.rules} />
			</Stack>
			<OrgClosingSection orgName={view.hero.name} city={view.hero.city} labels={labels.closing} />
		</>
	);
}
