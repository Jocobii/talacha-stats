/**
 * features/org-site/ui/hero/hero-text.ts
 *
 * Textos del hero armados con datos reales (H1) y las plantillas i18n. Puro: sin React ni
 * next-intl, para poder probarlo. El locale solo decide cómo se une una lista ("a, b y c").
 */

import type { HeroCtaView, HeroLiveView, HeroTaglineView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";

export function interpolate(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (match, key: string) =>
		key in values ? String(values[key]) : match,
	);
}

export function formatList(items: string[], locale: string): string {
	return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(items);
}

export function liveText(live: HeroLiveView, labels: OrgHeroLabels["live"]): string {
	if (live.kind === "idle") return labels.idle;
	if (live.kind === "next") {
		const when = live.timeLabel ? `${live.dateLabel} · ${live.timeLabel}` : live.dateLabel;
		return interpolate(labels.next, { date: when });
	}
	const base = interpolate(live.count === 1 ? labels.todayOne : labels.todayMany, {
		count: live.count,
	});
	if (!live.firstTimeLabel) return base;
	return `${base} ${interpolate(labels.since, { time: live.firstTimeLabel })}`;
}

type GeneratedTagline = Extract<HeroTaglineView, { kind: "generated" }>;

function generatedSentence(view: GeneratedTagline, labels: OrgHeroLabels, locale: string): string {
	const days = formatList(
		view.days.map((day) => labels.days[day]),
		locale,
	);
	if (view.categories.length === 0) {
		return interpolate(labels.tagline.generatedPlain, { days, city: view.city });
	}
	const categories = formatList(
		view.categories.map((category) => category.toLowerCase()),
		locale,
	);
	return interpolate(labels.tagline.generated, { categories, days, city: view.city });
}

/** Frase del hero. «Acerca de» tal cual; si no, la generada (oración de ligas + sedes). */
export function taglineText(view: HeroTaglineView, labels: OrgHeroLabels, locale: string): string {
	if (view.kind === "about") return view.text;
	const sentence = generatedSentence(view, labels, locale);
	if (view.venues <= 0) return sentence;
	const venues = view.venues === 1 ? labels.tagline.venuesOne : labels.tagline.venuesMany;
	return `${sentence} ${interpolate(venues, { count: view.venues })}`;
}

/** Parte la frase en [primera oración, resto] para pintarla en dos tonos. */
export function splitTagline(text: string): { first: string; rest: string } {
	const match = /^([\s\S]+?[.!?])\s+([\s\S]+)$/.exec(text.trim());
	return match ? { first: match[1], rest: match[2] } : { first: text.trim(), rest: "" };
}

export function deadlineText(cta: HeroCtaView, labels: OrgHeroLabels["cta"]): string | null {
	if (cta.kind !== "register" || !cta.deadline) return null;
	return interpolate(labels.deadline, {
		matchday: cta.deadline.cutoffMatchday,
		league: cta.deadline.league,
	});
}

export function teamsText(count: number, labels: OrgHeroLabels["rail"]): string {
	return interpolate(count === 1 ? labels.teamsOne : labels.teamsMany, { count });
}
