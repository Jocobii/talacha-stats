/**
 * features/org-site/index.ts
 *
 * Punto único de import externo del slice (FSD, §3.1 AGENTS.md). Por ahora
 * solo expone lo de la Fase 0 (flag de rollout); el loader, las secciones de
 * UI y los ViewModels se agregan en las fases 3–4 del plan
 * (docs/ORG-SITE-IMPLEMENTATION-PLAN.md).
 */

export { isOrgSiteV2 } from "./lib/is-org-site-v2";
export { default as OrgHomeV2 } from "./ui/OrgHomeV2";
export type { OrgSiteSearchParams } from "./lib/is-org-site-v2";
export {
	ORG_SITE_V2_QUERY,
	ORG_SITE_V2_SLUGS,
	ORG_SITE_LIMITS,
	ORG_HOME_SECTIONS,
} from "./constants";
export type { OrgHomeSectionId } from "./constants";
