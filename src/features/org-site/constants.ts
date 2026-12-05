/**
 * features/org-site/constants.ts
 *
 * Magic strings, límites y flags del rediseño del sitio público de la
 * organización (docs/ORG-SITE-IMPLEMENTATION-PLAN.md). Nada de esto se
 * hardcodea en componentes o mappers — todo vive aquí (§3.5 AGENTS.md).
 */

/**
 * Rollout del rediseño (Fase 0). Mientras el home nuevo se valida visualmente,
 * `?v=2` en la URL lo fuerza para cualquier organización (QA manual) y
 * `ORG_SITE_V2_SLUGS` lo activa por default para slugs específicos.
 *
 * Al cerrar la Fase 8 (home viejo eliminado), este flag y
 * `lib/is-org-site-v2.ts` se borran junto con la rama condicional en
 * `org/[slug]/page.tsx`.
 */
export const ORG_SITE_V2_QUERY = { key: "v", value: "2" } as const;

/** Slugs con el sitio nuevo activo por default (vacío hasta validar en producción). */
export const ORG_SITE_V2_SLUGS: readonly string[] = [];

/** Límites de las listas del home — evita paginar/traer de más en los feeds cross-liga. */
export const ORG_SITE_LIMITS = {
	upcoming: 6,
	recent: 6,
	today: 8,
	topScorers: 5,
	storiesPerLeague: 4,
} as const;

/**
 * Orden de las secciones del home. Hoy es una constante de código; si en el
 * futuro cada organización puede reordenar/ocultar secciones desde su panel
 * (opción C del plan), este arreglo se reemplaza por una columna de DB sin
 * tocar el contrato de cada sección (§0 del plan, decisión D1).
 */
export const ORG_HOME_SECTIONS = [
	"hero",
	"matches",
	"stories",
	"wallOfFame",
	"leagues",
	"venues",
	"rules",
	"closing",
] as const;

export type OrgHomeSectionId = (typeof ORG_HOME_SECTIONS)[number];
