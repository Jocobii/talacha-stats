import type { ReactNode } from "react";
import { Stack } from "@/shared/ui/layout";
import type { OrgHomeView } from "../types";
import { OrgHero, type OrgHeroLabels } from "./hero/OrgHero";
import { OrgMatchesSection, type OrgMatchesLabels } from "./matches/OrgMatchesSection";
import { OrgStoriesSection, type OrgStoriesLabels } from "./stories/OrgStoriesSection";
import { OrgWallSection, type OrgWallLabels } from "./wall/OrgWallSection";
import { OrgLeaguesSection, type OrgLeaguesLabels } from "./leagues/OrgLeaguesSection";
import { OrgVenuesSection, type OrgVenuesLabels } from "./venues/OrgVenuesSection";
import { OrgRulesSection, type OrgRulesLabels } from "./rules/OrgRulesSection";
import { OrgClosingSection, type OrgClosingLabels } from "./closing/OrgClosingSection";

export type OrgHomeSiteLabels = {
	hero: OrgHeroLabels;
	matches: OrgMatchesLabels;
	stories: OrgStoriesLabels;
	wall: OrgWallLabels;
	leagues: OrgLeaguesLabels;
	venues: OrgVenuesLabels;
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
	labels,
	search,
	orgDomain,
	trialBanner,
}: {
	view: OrgHomeView;
	labels: OrgHomeSiteLabels;
	search: ReactNode;
	orgDomain: string;
	trialBanner?: ReactNode;
}) {
	return (
		<Stack gap="xl" className="px-5 sm:px-7 py-7 pb-16 max-w-[1280px] mx-auto">
			{trialBanner}
			<OrgHero view={view.hero} labels={labels.hero} search={search} />
			<OrgMatchesSection view={view.matches} labels={labels.matches} />
			<OrgStoriesSection stories={view.stories} orgDomain={orgDomain} labels={labels.stories} />
			<OrgWallSection view={view.wallOfFame} rankingHref={view.rankingHref} labels={labels.wall} />
			<OrgLeaguesSection leagues={view.leagues} labels={labels.leagues} />
			<OrgVenuesSection venues={view.venues} labels={labels.venues} />
			<OrgRulesSection view={view.rules} labels={labels.rules} />
			<OrgClosingSection orgName={view.hero.name} city={view.hero.city} labels={labels.closing} />
		</Stack>
	);
}
