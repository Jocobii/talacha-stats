/**
 * features/org-site/lib/map-stories.ts
 *
 * Arma los `StoryView[]` de la sección "stories" del home (constante
 * ORG_HOME_SECTIONS, §0 del plan) a partir de `OrgLeagueCardDto[]` — los
 * mismos datos ya cargados para la sección "leagues", sin pedir nada nuevo
 * a la DB.
 *
 * NOTA: el contrato de ViewModels del plan (§7.2) define `StoryView` y dice
 * que debe ser "estructuralmente compatible con `Story` de org-hub — SIN
 * importarlo (FSD)", pero no lista un `map-stories.ts` en la estructura de
 * carpetas ni un campo `stories` en `OrgHomeView`. Dado que `ORG_HOME_SECTIONS`
 * (Fase 0) sí incluye "stories" como sección real del home, se resuelve el
 * vacío agregando ambos aquí: este mapper y el campo `stories` en
 * `OrgHomeView` (types.ts). La lógica es una versión acotada de
 * `buildLeagueStories` de features/org-hub/stories.ts (goleador + líder de
 * tabla), reimplementada localmente — no importada — por la misma regla FSD.
 */

import { titleCase } from "@/shared/lib/normalize";
import type { OrgLeagueCardDto } from "@/entities/organization";
import type { StoryView } from "../types";
import { ORG_SITE_LIMITS } from "../constants";

function jornadaLabel(league: OrgLeagueCardDto): string {
	return league.lastJornada != null ? `J${league.lastJornada}` : league.season;
}

function buildScorerStory(
	league: OrgLeagueCardDto,
	name: string,
	jLabel: string,
): StoryView | null {
	if (!league.topScorer) return null;
	return {
		eyebrow: `${name} · ${jLabel}`,
		tag: "GOLEADOR",
		headline: `${titleCase(league.topScorer.fullName)} lidera el ataque`,
		stat: String(league.topScorer.goals),
		context: "goles en lo que va de la temporada",
		kind: "goleo",
	};
}

function buildLeaderStory(
	league: OrgLeagueCardDto,
	name: string,
	jLabel: string,
): StoryView | null {
	if (!league.leader) return null;
	return {
		eyebrow: `${name} · Tabla`,
		tag: null,
		headline: `${titleCase(league.leader.teamName)} comanda la tabla`,
		stat: `${league.leader.points} pts`,
		context: `Equipo líder al corte de ${jLabel}`,
		kind: "lider",
	};
}

function buildLeagueStories(league: OrgLeagueCardDto): StoryView[] {
	const name = titleCase(league.name);
	const jLabel = jornadaLabel(league);

	return [buildScorerStory(league, name, jLabel), buildLeaderStory(league, name, jLabel)].filter(
		(story): story is StoryView => story !== null,
	);
}

/** Reparte por rondas (1ª historia de cada liga, luego la 2ª…) para que un tope bajo no deje
 * fuera a las demás ligas. */
function interleave(groups: StoryView[][]): StoryView[] {
	const rounds = Math.max(0, ...groups.map((group) => group.length));
	return Array.from({ length: rounds }, (_, round) =>
		groups.flatMap((group) => group[round] ?? []),
	).flat();
}

export function mapOrgStories(
	leagueCards: OrgLeagueCardDto[],
	limit: number = ORG_SITE_LIMITS.homeStories,
): StoryView[] {
	return interleave(leagueCards.map(buildLeagueStories)).slice(0, limit);
}
