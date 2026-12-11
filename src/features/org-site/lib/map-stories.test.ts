import { describe, expect, it } from "vitest";
import { mapOrgStories } from "./map-stories";
import type { OrgLeagueCardDto } from "@/entities/organization";

function buildLeague(overrides: Partial<OrgLeagueCardDto> = {}): OrgLeagueCardDto {
	return {
		id: "l1",
		slug: "varonil-libre",
		name: "varonil libre",
		category: "libre",
		dayOfWeek: "martes",
		season: "2026-A",
		teamsCount: 10,
		lastJornada: 6,
		leader: {
			teamId: "t1",
			teamName: "tigres fc",
			teamColor: "#112233",
			points: 16,
			wins: 5,
			draws: 1,
			losses: 0,
			played: 6,
		},
		topScorer: {
			playerId: "p1",
			fullName: "juan perez",
			goals: 11,
			teamId: "t1",
			teamColor: null,
		},
		status: "regular",
		registrationCutoffMatchday: null,
		...overrides,
	};
}

describe("mapOrgStories", () => {
	it("genera 2 historias (goleador + líder) cuando ambos existen", () => {
		const stories = mapOrgStories([buildLeague()]);
		expect(stories).toHaveLength(2);
		expect(stories[0].tag).toBe("GOLEADOR");
		expect(stories[0].kind).toBe("goleo");
		expect(stories[0].headline).toContain("Juan Perez");
		expect(stories[1].kind).toBe("lider");
		expect(stories[1].headline).toContain("Tigres Fc");
	});

	it("omite la historia de goleador si topScorer es null, y la de líder si leader es null", () => {
		expect(mapOrgStories([buildLeague({ topScorer: null })])).toHaveLength(1);
		expect(mapOrgStories([buildLeague({ leader: null })])).toHaveLength(1);
		expect(mapOrgStories([buildLeague({ topScorer: null, leader: null })])).toHaveLength(0);
	});

	it("usa la temporada como jornada cuando lastJornada es null", () => {
		const stories = mapOrgStories([buildLeague({ lastJornada: null })]);
		expect(stories[0].eyebrow).toContain("2026-A");
	});

	it("aplana historias de varias ligas en un solo arreglo", () => {
		const stories = mapOrgStories([
			buildLeague(),
			buildLeague({ id: "l2", name: "varonil mayor" }),
		]);
		expect(stories).toHaveLength(4);
	});
});
