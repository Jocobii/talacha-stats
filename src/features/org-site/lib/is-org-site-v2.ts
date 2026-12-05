/**
 * features/org-site/lib/is-org-site-v2.ts
 *
 * Lógica pura del flag de rollout (Fase 0, docs/ORG-SITE-IMPLEMENTATION-PLAN.md).
 * Separada de `page.tsx` para poder testearla sin montar Next ni la DB
 * (§20.3 AGENTS.md — aislar la unidad).
 *
 * Se borra junto con `constants.ts#ORG_SITE_V2_QUERY/ORG_SITE_V2_SLUGS` y la
 * rama condicional en `page.tsx` al cerrar la Fase 8 del plan.
 */

import { ORG_SITE_V2_QUERY, ORG_SITE_V2_SLUGS } from "../constants";

export type OrgSiteSearchParams = Record<string, string | string[] | undefined>;

/**
 * true si el sitio nuevo debe pintarse para este slug/request:
 * - `?v=2` en la URL fuerza el sitio nuevo para CUALQUIER organización (QA).
 * - o el slug está en la lista de rollout por default.
 */
export function isOrgSiteV2(slug: string, searchParams: OrgSiteSearchParams): boolean {
	const queryValue = searchParams[ORG_SITE_V2_QUERY.key];
	const forced = Array.isArray(queryValue)
		? queryValue.includes(ORG_SITE_V2_QUERY.value)
		: queryValue === ORG_SITE_V2_QUERY.value;

	return forced || ORG_SITE_V2_SLUGS.includes(slug);
}
