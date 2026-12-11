import { describe, expect, it } from "vitest";
import { mapMatchesSection } from "./map-matches-section";
import type { OrgFeedMatch } from "@/entities/organization";

function buildMatch(overrides: Partial<OrgFeedMatch> = {}): OrgFeedMatch {
	return {
		matchId: "m1",
		leagueName: "Liga",
		leagueSlug: "liga",
		homeTeamId: "h1",
		homeTeamName: "Home",
		homeTeamColor: null,
		awayTeamId: "a1",
		awayTeamName: "Away",
		awayTeamColor: null,
		venueName: null,
		kickoffAt: null,
		matchDate: "2026-03-09",
		homeScore: null,
		awayScore: null,
		status: "scheduled",
		matchdayNumber: null,
		isMakeup: false,
		...overrides,
	};
}

describe("mapMatchesSection", () => {
	it("defaultTab es 'today' si hay partidos hoy", () => {
		const section = mapMatchesSection({
			today: [buildMatch()],
			upcoming: [buildMatch()],
			recent: [],
		});
		expect(section.defaultTab).toBe("today");
	});

	it("defaultTab es 'upcoming' si no hay hoy pero sí próximos", () => {
		const section = mapMatchesSection({ today: [], upcoming: [buildMatch()], recent: [] });
		expect(section.defaultTab).toBe("upcoming");
	});

	it("defaultTab es 'recent' si no hay hoy ni próximos", () => {
		const section = mapMatchesSection({ today: [], upcoming: [], recent: [] });
		expect(section.defaultTab).toBe("recent");
	});

	it("isEmpty es true solo cuando los tres feeds están vacíos", () => {
		expect(mapMatchesSection({ today: [], upcoming: [], recent: [] }).isEmpty).toBe(true);
		expect(
			mapMatchesSection({ today: [], upcoming: [], recent: [buildMatch({ status: "played" })] })
				.isEmpty,
		).toBe(false);
	});
});
