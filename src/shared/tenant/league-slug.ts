/**
 * shared/tenant/league-slug.ts
 *
 * Slugs de liga que NO se pueden usar porque chocan con rutas fijas del sitio
 * público de la org (`/[leagueSlug]` pierde contra `/ligas`, `/ranking`, etc.).
 * Puro y client-safe: lo consumen el Zod del body y los generadores de slug.
 * Distinto de `RESERVED_ORG_SLUGS` (subdominios de org): espacios separados.
 *
 * docs/org-site-servicios/F0-slugs-reservados-liga.md
 */

/** Segmentos de ruta del sitio de la org que no pueden ser slug de liga.
 *  Incluye rutas actuales y las planeadas en docs/ORG-SITE-SERVICIOS.md.
 *  `league-slug.routes.test.ts` verifica que toda carpeta estática de
 *  `app/[locale]/(public)/org/[slug]/` esté aquí. */
export const RESERVED_LEAGUE_SLUGS: ReadonlySet<string> = new Set([
	// rutas actuales
	"ligas",
	"ranking",
	"reglamento",
	"player",
	// módulo comercial (planeadas)
	"servicios",
	"canchas",
	"inscripciones",
	"anunciate",
	"patrocinadores",
	"agentes-libres",
	"contacto",
	// otras probables del sitio
	"jornadas",
	"analisis",
	"goleo",
	"noticias",
	"galeria",
	"api",
]);

export const RESERVED_LEAGUE_SLUG_MESSAGE =
	"Ese slug está reservado por el sitio de la organización. Elige otro.";

export function isReservedLeagueSlug(slug: string): boolean {
	return RESERVED_LEAGUE_SLUGS.has(slug);
}

/** Si el slug generado choca con uno reservado le agrega "-liga".
 *  Defensa en profundidad para los generadores automáticos. */
export function avoidReservedLeagueSlug(slug: string): string {
	return isReservedLeagueSlug(slug) ? `${slug}-liga` : slug;
}
