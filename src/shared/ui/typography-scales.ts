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
		className: "font-display tabular-nums leading-[0.9] font-black",
	},
	/** Título de sección del sitio público, uppercase condensado. Requiere `size` —
	 *  ver `SITE_TITLE_SIZES`. */
	siteTitle: {
		as: "h2",
		className: "font-display uppercase leading-[0.95] tracking-[0.01em] font-black",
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
	danger: "text-red-400",
	warn: "text-amber-300",
} as const;

/** Escala de tamaño de `variant="stat"` (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §5.2).
 *  Mobile-first: el valor mobile es ~60% del desktop donde el plan lo pide. */
export const STAT_SIZES = {
	sm: "text-[30px]",
	md: "text-[24px] sm:text-[40px]",
	lg: "text-[31px] sm:text-[52px]",
	xl: "text-[70px] sm:text-[116px]",
	"2xl": "text-[84px] sm:text-[140px]",
} as const;

/** Escala de tamaño de `variant="siteTitle"` (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §5.2). */
export const SITE_TITLE_SIZES = {
	md: "text-[30px]",
	lg: "text-[44px]",
	xl: "text-[52px]",
	hero: "text-[64px] sm:text-[104px]",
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
