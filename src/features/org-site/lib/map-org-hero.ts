/**
 * features/org-site/lib/map-org-hero.ts
 *
 * Arma `OrgHeroView` (§7.3 del plan). `isEmpty` = sin resultados jugados
 * todavía (home de temporada que no ha arrancado) Y sin goles acumulados —
 * ambas condiciones porque una organización puede tener un walkover ya
 * jugado (hasResults true) sin que eso cuente como "temporada arrancada"
 * desde el punto de vista futbolístico, pero alcanza con cualquiera de las
 * dos señales para considerar que YA hay algo que mostrar.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { OrgPublicCounts } from "@/entities/organization";
import type { OrgHeroView } from "../types";

const NAME_STOPWORDS = new Set(["de", "del", "la", "los", "las", "el", "un", "una"]);

/** Primera letra significativa del nombre de la organización, ignorando
 * artículos iniciales ("La Liga Norte" → "L"... no: ignora "la" → "Liga" → "L"). */
function firstSignificantInitial(name: string): string {
	const words = name.trim().split(/\s+/);
	const word = words.find((w) => !NAME_STOPWORDS.has(w.toLowerCase())) ?? words[0] ?? "";
	return word.charAt(0).toUpperCase();
}

export function mapOrgHero(input: {
	name: string;
	city: string;
	logoUrl: string | null;
	status: string;
	counts: OrgPublicCounts;
	hasResults: boolean;
}): OrgHeroView {
	return {
		name: titleCase(input.name),
		city: titleCase(input.city),
		logoUrl: input.logoUrl,
		initial: firstSignificantInitial(input.name),
		isVerified: input.status === "verified",
		isTrial: input.status === "trial",
		isEmpty: !input.hasResults && input.counts.seasonGoals === 0,
		counts: input.counts,
	};
}
