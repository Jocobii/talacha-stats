/**
 * features/org-site/lib/map-hero-cta.ts
 *
 * CTA principal del hero. Solo existe con número de WhatsApp (el loader ya lo
 * dejó en null sin el módulo `site.whatsapp_cta`). Hay ligas con inscripción
 * abierta → "register"; si no → "contact". Con UNA liga abierta el mensaje la
 * nombra y se muestra su jornada de corte; con varias, mensaje genérico y sin
 * línea de cierre (no se elige una al azar). Nunca lleva datos del visitante.
 */

import { titleCase } from "@/shared/lib/normalize";
import { buildWhatsappUrl } from "@/shared/lib/whatsapp";
import type { OrgLeagueCardDto } from "@/entities/organization";
import type { HeroCtaView, OrgHomeMessages } from "../types";

type Input = {
	whatsapp: string | null;
	leagues: OrgLeagueCardDto[];
	registerFor: OrgHomeMessages["registerFor"];
	contactMessage: string;
};

function buildDeadline(single: OrgLeagueCardDto | null): HeroCtaView["deadline"] {
	const cutoff = single?.registrationCutoffMatchday;
	if (!single || cutoff == null) return null;
	return { league: titleCase(single.name), cutoffMatchday: cutoff };
}

export function mapHeroCta(input: Input): HeroCtaView | null {
	if (!input.whatsapp) return null;

	const open = input.leagues.filter((league) => league.status === "registration_open");
	const single = open.length === 1 ? open[0] : null;
	const kind = open.length > 0 ? "register" : "contact";
	const message =
		kind === "register"
			? input.registerFor(single ? titleCase(single.name) : null)
			: input.contactMessage;

	const href = buildWhatsappUrl(input.whatsapp, message);
	return href ? { kind, href, deadline: buildDeadline(single) } : null;
}
