/**
 * features/org-site/constants.ts
 *
 * Magic strings, límites y flags del rediseño del sitio público de la
 * organización (docs/ORG-SITE-IMPLEMENTATION-PLAN.md). Nada de esto se
 * hardcodea en componentes o mappers — todo vive aquí (§3.5 AGENTS.md).
 */

import { DAYS_OF_WEEK, type DayOfWeek } from "@/db/schema";

/** Límites de las listas del home — evita paginar/traer de más en los feeds cross-liga. */
export const ORG_SITE_LIMITS = {
	upcoming: 6,
	/** Resultados del home: uno por liga, hasta este número de ligas. */
	recent: 8,
	today: 8,
	/** Muro de la Fama del home: líder + 2. El ranking completo vive en /ranking. */
	topScorers: 3,
	storiesPerLeague: 4,
	/** Historias del home en total (repartidas entre ligas, no 2 por liga). */
	homeStories: 4,
	/** Servicios que se muestran en el home antes del enlace a /servicios. */
	homeServices: 4,
	/** Ligas visibles en el hero; el resto se alcanza con "Ver todas". */
	heroLeagues: 4,
	/** Categorías que caben en la frase generada del hero ("libre, femenil y mixto"). */
	heroTaglineCategories: 3,
	/** Atajos bajo el buscador del hero (equipos que juegan hoy o en la próxima jornada). */
	heroSearchSuggestions: 4,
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
	"venues",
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

/** Día abreviado de las tarjetas del hero (la UI lo pone en mayúsculas). Duplicado
 * intencional de `DAY_LABELS` por la misma razón: FSD no deja importar de otra feature. */
export const DAY_SHORT_LABELS: Record<DayOfWeek, string> = {
	lunes: "Lun",
	martes: "Mar",
	miercoles: "Mié",
	jueves: "Jue",
	viernes: "Vie",
	sabado: "Sáb",
	domingo: "Dom",
};

/** Umbrales de longitud (caracteres) para el tamaño del nombre en el hero:
 * hasta `lg` → escala grande, hasta `md` → mediana, más → chica (2 líneas). */
export const HERO_NAME_TIERS = { lg: 8, md: 14 } as const;

/**
 * Color pleno de cada zona de clasificación (`league_playoff_zones.color`)
 * para la barra lateral de la tabla y la leyenda de la página de liga
 * (mockup B1/B2: Liguilla #34d399, Copa #60a5fa). Se aplica por `style`
 * (color dinámico, §7.2 AGENTS.md); key desconocida → verde.
 */
export const ZONE_SWATCH: Record<string, string> = {
	green: "#34d399",
	blue: "#60a5fa",
	amber: "#fbbf24",
	rose: "#fb7185",
	purple: "#c084fc",
	orange: "#fb923c",
	cyan: "#22d3ee",
};

/**
 * Destino de "Ligas" (breadcrumb y "Ver todas las ligas…" del selector).
 * Índice de ligas de la organización (`/ligas`, plan §16.3).
 */
export const LEAGUES_INDEX_HREF = "/ligas";

/** `id` del campo del buscador del hero: lo usa el `<label>` del hero y lo recibe `GlobalSearch`
 * desde `page.tsx`. */
export const HERO_SEARCH_INPUT_ID = "org-hero-search";
