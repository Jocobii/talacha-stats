/**
 * features/org-site/lib/format-site-date.ts
 *
 * Formato de fechas/horas del sitio público (§7.3 del plan): fechas cortas
 * tipo "Mar 9 dic" y horas tipo "19:40", siempre en ORG_SITE_TIMEZONE. Puro
 * — sin Date.now() implícito más que el que el caller decida pasar.
 */

import { ORG_SITE_TIMEZONE } from "../constants";

const DATE_FORMATTER = new Intl.DateTimeFormat("es-MX", {
	timeZone: ORG_SITE_TIMEZONE,
	weekday: "short",
	day: "numeric",
	month: "short",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("es-MX", {
	timeZone: ORG_SITE_TIMEZONE,
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

function capitalizeFirst(word: string): string {
	if (!word) return word;
	return word.charAt(0).toUpperCase() + word.slice(1);
}

function getPart(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
	return parts.find((p) => p.type === type)?.value ?? "";
}

/**
 * `isoDateOnly` es una columna `date` de Postgres ("YYYY-MM-DD", sin hora).
 * Se construye a mediodía UTC (no medianoche) para que el día calendario no
 * se corra un día hacia atrás al leerlo en una zona horaria negativa como
 * America/Tijuana (UTC-8): `new Date("2026-03-09")` cae a medianoche UTC,
 * que en Tijuana todavía es 8 de marzo.
 */
export function formatSiteDateLabel(isoDateOnly: string): string {
	const [year, month, day] = isoDateOnly.split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
	const parts = DATE_FORMATTER.formatToParts(date);

	const weekday = capitalizeFirst(getPart(parts, "weekday").replace(".", ""));
	const dayNum = getPart(parts, "day");
	const monthAbbr = getPart(parts, "month").replace(".", "");

	return `${weekday} ${dayNum} ${monthAbbr}`;
}

/** `kickoffAtIso` es un timestamp completo (con hora) — null si el partido
 * no tiene hora capturada (solo fecha). */
export function formatSiteTimeLabel(kickoffAtIso: string | null): string | null {
	if (!kickoffAtIso) return null;
	return TIME_FORMATTER.format(new Date(kickoffAtIso));
}

/** Fecha corta ("Jue 4 dic") de un timestamp completo, en ORG_SITE_TIMEZONE. */
export function formatSiteDateFromInstant(instantIso: string): string {
	const parts = DATE_FORMATTER.formatToParts(new Date(instantIso));
	const weekday = capitalizeFirst(getPart(parts, "weekday").replace(".", ""));
	return `${weekday} ${getPart(parts, "day")} ${getPart(parts, "month").replace(".", "")}`;
}
