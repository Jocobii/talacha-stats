/**
 * features/org-site/constants.ts
 *
 * Magic strings, límites y flags del rediseño del sitio público de la
 * organización (docs/ORG-SITE-IMPLEMENTATION-PLAN.md). Nada de esto se
 * hardcodea en componentes o mappers — todo vive aquí (§3.5 AGENTS.md).
 */

import { DAYS_OF_WEEK, type DayOfWeek } from "@/db/schema";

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

/**
 * Zona horaria del sitio público. `organizations` no tiene columna de
 * timezone (verificado contra src/db/schema.ts — solo `name/slug/logoUrl/
 * city/status`) y toda la plataforma opera hoy en Tijuana/Baja California,
 * así que se hardcodea. Si en el futuro se agrega timezone por organización,
 * este constante pasa a ser el default y format-site-date.ts recibe el valor
 * real como parámetro.
 */
export const ORG_SITE_TIMEZONE = "America/Tijuana";

/**
 * Orden lunes→domingo para ordenar horarios de canchas y chips de día
 * (§7.3 del plan). Reexporta `DAYS_OF_WEEK` de `@/db/schema` — es la misma
 * lista que ya usa `leagues.dayOfWeek`/`venue_time_windows.dayOfWeek`, no se
 * duplica el orden, solo el nombre con el que el slice lo consume.
 */
export const WEEKDAY_ORDER: readonly DayOfWeek[] = DAYS_OF_WEEK;

/**
 * Etiquetas con acento para mostrar el día de la semana ("miercoles" en DB →
 * "Miércoles" en UI). Duplicado intencional de
 * features/league-admin/lib/chips.ts#DAY_LABELS: FSD prohíbe que
 * features/org-site importe de otra feature (§3.1 AGENTS.md), y es una
 * constante de 7 líneas — más barato duplicarla aquí que mover el día a
 * shared/ solo por este caso.
 */
export const DAY_LABELS: Record<DayOfWeek, string> = {
	lunes: "Lunes",
	martes: "Martes",
	miercoles: "Miércoles",
	jueves: "Jueves",
	viernes: "Viernes",
	sabado: "Sábado",
	domingo: "Domingo",
};
