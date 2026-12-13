import { describe, expect, it } from "vitest";
import { mapHeroLive } from "./map-hero-live";
import type { MatchesSectionView, UpcomingMatchView } from "../types";

function buildMatch(overrides: Partial<UpcomingMatchView> = {}): UpcomingMatchView {
	return {
		id: "m1",
		home: { id: "t1", name: "Tigres", color: null },
		away: { id: "t2", name: "Leones", color: null },
		leagueLabel: "Liga Domingo · J3",
		leagueHref: null,
		dateLabel: "Dom 14 dic",
		timeLabel: "19:40",
		...overrides,
	};
}

function buildMatches(overrides: Partial<MatchesSectionView> = {}): MatchesSectionView {
	return {
		today: [],
		upcoming: [],
		recent: [],
		defaultTab: "recent",
		isEmpty: true,
		...overrides,
	};
}

describe("mapHeroLive", () => {
	it("con partidos hoy: cantidad y hora del primero", () => {
		const matches = buildMatches({
			today: [
				buildMatch({ id: "a", timeLabel: "19:40" }),
				buildMatch({ id: "b", timeLabel: "21:00" }),
			],
		});
		expect(mapHeroLive(matches, false)).toEqual({
			kind: "today",
			count: 2,
			firstTimeLabel: "19:40",
		});
	});

	it("sin partidos hoy pero con próximos → próxima jornada", () => {
		const matches = buildMatches({
			upcoming: [buildMatch({ dateLabel: "Mar 16 dic", timeLabel: "19:40" })],
		});
		expect(mapHeroLive(matches, false)).toEqual({
			kind: "next",
			dateLabel: "Mar 16 dic",
			timeLabel: "19:40",
		});
	});

	it("sin hoy ni próximos y temporada sin arrancar → idle", () => {
		expect(mapHeroLive(buildMatches(), true)).toEqual({ kind: "idle" });
	});

	it("sin hoy ni próximos con temporada en curso → null", () => {
		expect(mapHeroLive(buildMatches(), false)).toBeNull();
	});
});
