// Escala canónica de tipografía — fuente única (docs/FRONTEND-UI-REFACTOR-PLAN.md Fase 1b).
// No inventar tamaños/pesos/tonos/variantes fuera de esta tabla.

import type { ElementType } from "react";

type VariantPreset = { as: ElementType; className: string };

/** Cada variante resuelve tag semántico + tamaño + peso + fuente en un solo lugar.
 *  `weight`/`as` en `Typography` pueden sobreescribir el preset puntualmente. */
export const TYPOGRAPHY_VARIANTS = {
	display: {
		as: "h1",
		className: "font-display text-3xl sm:text-[34px] font-black leading-none tracking-tight",
	},
	h2: {
		as: "h2",
		className: "font-display text-2xl font-black leading-tight tracking-tight",
	},
	h3: {
		as: "h3",
		className: "font-display text-xl font-bold leading-tight tracking-tight",
	},
	h4: {
		as: "h4",
		className: "font-display text-lg font-bold leading-snug tracking-tight",
	},
	lead: { as: "p", className: "text-lg font-normal" },
	body: { as: "p", className: "text-base font-normal" },
	bodySm: { as: "p", className: "text-sm font-normal" },
	caption: { as: "span", className: "text-xs font-normal" },
	/** Etiqueta superior tipo "LIGA MARTES · J5" (sitio público de organización,
	 *  docs/ORG-SITE-IMPLEMENTATION-PLAN.md §5.2). Suele usarse con `tone="ink-2"`. */
	eyebrow: {
		as: "span",
		className: "text-[11px] uppercase tracking-[0.14em] font-semibold",
	},
	/** Cifra protagonista (hero, muro de goleo). Requiere `size` — ver `STAT_SIZES`. */
	stat: {
		as: "span",
		className: "font-display tabular-nums leading-[0.9] font-extrabold",
	},
	/** Título de sección del sitio público, uppercase condensado. Requiere `size` —
	 *  ver `SITE_TITLE_SIZES`. */
	siteTitle: {
		as: "h2",
		className: "font-display uppercase leading-[0.95] tracking-[0.01em] font-extrabold",
	},
} satisfies Record<string, VariantPreset>;

export const WEIGHT = {
	normal: "font-normal",
	medium: "font-medium",
	semibold: "font-semibold",
	bold: "font-bold",
	black: "font-black",
} as const;

export const TONE = {
	ink: "text-ink",
	"ink-2": "text-ink-2",
	"ink-3": "text-ink-3",
	brand: "text-brand-ink",
	/** Texto sobre un fondo de marca pleno (botón principal). */
	"on-brand": "text-pitch",
	/** Primario de la marca SIN suavizar — solo cifras grandes (el mockup las
	 *  pinta con el color de marca pleno; `brand` es el texto legible AA). */
	primary: "text-brand",
	danger: "text-red-400",
	warn: "text-amber-300",
} as const;

/** Escala de tamaño de `variant="stat"`. Valores `mobile sm:desktop` medidos del
 *  mockup de diseño (tableros "Home móvil/escritorio", dic 2026) — no redondear. */
export const STAT_SIZES = {
	sm: "text-[30px]",
	md: "text-[24px] sm:text-[40px]",
	/** Número de #posición en listas (muro de la fama). */
	rank: "text-[24px] sm:text-[30px]",
	/** Cifra del marcador del hero (equipos / jugadores / sedes). */
	heroStat: "text-[34px] sm:text-[44px]",
	/** Día de la semana en la tarjeta de liga del hero. */
	leagueDay: "text-[40px]",
	/** Cifra de los tiles del hero. */
	tile: "text-[30px] sm:text-[44px]",
	/** Hora del partido y valor de reglamento. */
	time: "text-[28px] sm:text-[32px]",
	/** Marcador de un resultado. */
	score: "text-[32px] sm:text-[40px]",
	lg: "text-[34px] sm:text-[52px]",
	/** Cifra protagonista del hero (goles de la temporada). */
	xl: "text-[72px] sm:text-[112px]",
	/** Cifra de una historia. */
	story: "text-[104px] sm:text-[120px]",
	/** Inicial de la org dentro del logo del hero (76px móvil / 112px escritorio). */
	logo: "text-[46px] sm:text-[68px]",
	"2xl": "text-[96px] sm:text-[140px]",
} as const;

/** Escala de tamaño de `variant="siteTitle"`. Mismos criterios que `STAT_SIZES`. */
export const SITE_TITLE_SIZES = {
	/** Titular de una historia compacta del home. */
	sm: "text-[18px] sm:text-[20px]",
	md: "text-[28px] sm:text-[30px]",
	/** Titular de una historia. */
	story: "text-[26px] sm:text-[30px]",
	lg: "text-[32px] sm:text-[44px]",
	xl: "text-[36px] sm:text-[52px]",
	/** Nombre de la org en la banda de cierre. */
	closing: "text-[46px] sm:text-[88px]",
	hero: "text-[52px] sm:text-[104px]",
	/** Nombre de la org en el hero según su largo (≤8, ≤14 y más caracteres). Los valores
	 *  de escritorio salen del artboard HeroLaptop; confirmar con el diseño aprobado. */
	wordmark: "text-[84px] sm:text-[120px]",
	wordmarkMd: "text-[64px] sm:text-[96px]",
	wordmarkSm: "text-[48px] sm:text-[72px]",
	/** Nombre de la liga en su página (mockup B1/B2: 40px móvil / 72px escritorio). */
	league: "text-[40px] lg:text-[72px]",
} as const;

/** Tamaño por default cuando `variant` lo requiere y no se pasa `size`. */
export const DEFAULT_SIZE: Partial<Record<TypographyVariant, string>> = {
	stat: "md",
	siteTitle: "md",
};

export type TypographyVariant = keyof typeof TYPOGRAPHY_VARIANTS;
export type Weight = keyof typeof WEIGHT;
export type Tone = keyof typeof TONE;
export type StatSize = keyof typeof STAT_SIZES;
export type SiteTitleSize = keyof typeof SITE_TITLE_SIZES;
export type TypographySize = StatSize | SiteTitleSize;
