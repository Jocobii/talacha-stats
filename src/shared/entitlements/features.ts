/**
 * shared/entitlements/features.ts
 *
 * Catálogo de features de la plataforma (docs/ENTITLEMENTS-Y-PERMISOS.md §2).
 * Vive en CÓDIGO; la DB solo guarda keys (mismo patrón que presets de tema y
 * skins). Una key que desaparece del catálogo deja su fila inerte.
 *
 * PURO y client-safe: sin @/db, sin React, sin next/headers.
 *
 * - `core`: siempre habilitada, no se puede revocar. Es lo que alimenta el
 *   dato (registro CURP, cédulas, tabla) — docs/BUSINESS-MODEL.md §2.
 * - `addon`: módulo que el owner concede por organización. Arranca apagado.
 */

export type FeatureTier = "core" | "addon";

export type FeatureCategory = "gestion" | "contenido" | "sitio";

export type FeatureDef = {
	/** Nombre para el owner en la UI. */
	label: string;
	/** Una línea que explica qué habilita. */
	description: string;
	tier: FeatureTier;
	/** Agrupa en la UI del owner. */
	category: FeatureCategory;
	/** Keys del catálogo de las que depende; si falta alguna, esta queda apagada. */
	dependsOn?: readonly string[];
};

export const FEATURES = {
	// ── Core: todo lo que existe hoy (decisión §11.1) ──────────────────────────
	"core.registration": {
		label: "Registro de jugadores (CURP)",
		description: "Alta de jugadores con identidad global anclada al CURP.",
		tier: "core",
		category: "gestion",
	},
	"core.match_sheet": {
		label: "Cédulas de partido",
		description: "Captura de goles, tarjetas y marcador por partido.",
		tier: "core",
		category: "gestion",
	},
	"core.standings": {
		label: "Tabla, goleo y perfiles",
		description: "Tabla de posiciones, goleadores y perfiles de jugador.",
		tier: "core",
		category: "gestion",
	},
	"core.playoffs": {
		label: "Liguilla",
		description: "Brackets de eliminación directa y zonas de clasificación.",
		tier: "core",
		category: "gestion",
	},
	"core.scheduling": {
		label: "Sorteo y calendario",
		description: "Sorteo, jornadas y asignación de horarios y canchas.",
		tier: "core",
		category: "gestion",
	},
	"core.venues": {
		label: "Canchas y horarios",
		description: "Alta de canchas, ventanas de horario y rentas internas.",
		tier: "core",
		category: "gestion",
	},
	"core.discipline": {
		label: "Sanciones",
		description: "Control de tarjetas, suspensiones y fechas cumplidas.",
		tier: "core",
		category: "gestion",
	},
	"core.credentials": {
		label: "Credenciales de jugador",
		description: "Credencial y pase digital del jugador.",
		tier: "core",
		category: "gestion",
	},
	"core.org_site": {
		label: "Sitio público de la organización",
		description: "Home, ligas, ranking y reglamento en el subdominio de la org.",
		tier: "core",
		category: "sitio",
	},
	"core.theming": {
		label: "Identidad visual",
		description: "Paleta y tipografía propias de la organización.",
		tier: "core",
		category: "sitio",
	},
	"core.content": {
		label: "Historias e imágenes para compartir",
		description: "Historias de la jornada, píldoras e imágenes para redes.",
		tier: "core",
		category: "contenido",
	},
	"core.narrator": {
		label: "Análisis del narrador",
		description: "Análisis pre-partido para el narrador del Facebook Live.",
		tier: "core",
		category: "contenido",
	},

	// ── Addons: módulo comercial (docs/ORG-SITE-SERVICIOS.md) ──────────────────
	"site.whatsapp_cta": {
		label: "WhatsApp y contacto en el sitio",
		description: "Datos de contacto, botón flotante de WhatsApp y CTA en el header.",
		tier: "addon",
		category: "sitio",
	},
	"site.services": {
		label: "Catálogo de servicios",
		description: "Página /servicios y servicios destacados en el cierre del home.",
		tier: "addon",
		category: "sitio",
		dependsOn: ["site.whatsapp_cta"],
	},
	"site.venue_rentals": {
		label: "Renta de canchas en el sitio",
		description: "Precio, amenidades y botón de renta por WhatsApp en las canchas.",
		tier: "addon",
		category: "sitio",
		dependsOn: ["site.whatsapp_cta"],
	},
} as const satisfies Record<string, FeatureDef>;

export type FeatureKey = keyof typeof FEATURES;

export const FEATURE_KEYS = Object.keys(FEATURES) as FeatureKey[];

export const CORE_FEATURE_KEYS: readonly FeatureKey[] = FEATURE_KEYS.filter(
	(key) => FEATURES[key].tier === "core",
);

/** Guard de tipo: la DB puede traer keys que ya no existen en el catálogo. */
export function isFeatureKey(value: string): value is FeatureKey {
	return Object.hasOwn(FEATURES, value);
}

export function isCoreFeature(key: FeatureKey): boolean {
	return FEATURES[key].tier === "core";
}

/** Dependencias directas de una feature (vacío si no tiene). */
export function getFeatureDependencies(key: FeatureKey): readonly string[] {
	const def: FeatureDef = FEATURES[key];
	return def.dependsOn ?? [];
}
