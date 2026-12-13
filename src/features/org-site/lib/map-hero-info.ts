/**
 * features/org-site/lib/map-hero-info.ts
 *
 * Datos prácticos del hero: Cómo llegar, horario y redes. Cada uno existe solo
 * si la organización lo capturó; sin ninguno → null (no se pinta la lista).
 * Solo se aceptan URLs `https:`.
 */

import type { HeroInfoView } from "../types";
import type { SiteContact } from "./site-contact";

type InfoInput = Pick<
	SiteContact,
	"mapsUrl" | "businessHours" | "facebookUrl" | "instagramUrl" | "tiktokUrl"
>;

function toHttpsUrl(url: string | null): string | null {
	if (!url?.trim()) return null;
	try {
		const parsed = new URL(url.trim());
		return parsed.protocol === "https:" ? parsed.toString() : null;
	} catch {
		return null;
	}
}

function buildSocials(contact: InfoInput): HeroInfoView["socials"] {
	const candidates: HeroInfoView["socials"] = [];
	const entries = [
		{ kind: "instagram", url: contact.instagramUrl },
		{ kind: "facebook", url: contact.facebookUrl },
		{ kind: "tiktok", url: contact.tiktokUrl },
	] as const;
	for (const { kind, url } of entries) {
		const href = toHttpsUrl(url);
		if (href) candidates.push({ kind, href });
	}
	return candidates;
}

export function mapHeroInfo(contact: InfoInput): HeroInfoView | null {
	const info: HeroInfoView = {
		mapsHref: toHttpsUrl(contact.mapsUrl),
		hours: contact.businessHours?.trim() || null,
		socials: buildSocials(contact),
	};
	const isEmpty = !info.mapsHref && !info.hours && info.socials.length === 0;
	return isEmpty ? null : info;
}
