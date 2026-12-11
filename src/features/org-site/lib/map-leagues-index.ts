/**
 * features/org-site/lib/map-leagues-index.ts
 *
 * Agrupa las ligas del índice `/ligas` (plan §16): "En juego" (fase regular,
 * liguilla o por arrancar), "Inscripciones abiertas" y "Temporadas anteriores".
 * El 1er lugar de una temporada terminada es el 1º de la tabla — nunca se
 * le llama campeón (decisión E2).
 */

import type { OrgFinishedLeagueDto } from "@/entities/organization";
import type { FinishedLeagueView, LeagueCardView, LeaguesIndexView } from "../types";

export function mapFinishedLeague(dto: OrgFinishedLeagueDto): FinishedLeagueView {
	return {
		id: dto.id,
		slug: dto.slug,
		name: dto.name,
		season: dto.season,
		href: dto.slug ? `/${dto.slug}` : null,
		firstPlace: dto.firstPlace
			? {
					team: {
						id: dto.firstPlace.teamId,
						name: dto.firstPlace.teamName,
						color: dto.firstPlace.teamColor,
					},
					points: dto.firstPlace.points,
				}
			: null,
	};
}

export function mapLeaguesIndex(
	cards: LeagueCardView[],
	finished: OrgFinishedLeagueDto[],
): LeaguesIndexView {
	return {
		playing: cards.filter((c) => c.status.key !== "registration_open"),
		registration: cards.filter((c) => c.status.key === "registration_open"),
		past: finished.map(mapFinishedLeague),
	};
}
