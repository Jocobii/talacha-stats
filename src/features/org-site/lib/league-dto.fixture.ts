/**
 * features/org-site/lib/league-dto.fixture.ts
 *
 * Fábrica de `OrgLeagueCardDto` para las pruebas de los mappers del hero.
 * Solo se importa desde `*.test.ts`.
 */

import type { OrgLeagueCardDto } from "@/entities/organization";

export function buildLeagueDto(overrides: Partial<OrgLeagueCardDto> = {}): OrgLeagueCardDto {
	return {
		id: "l1",
		slug: "liga-domingo",
		name: "liga domingo",
		category: "libre",
		dayOfWeek: "domingo",
		season: "2026-A",
		teamsCount: 10,
		lastJornada: 5,
		leader: null,
		topScorer: null,
		status: "regular",
		registrationCutoffMatchday: null,
		...overrides,
	};
}
