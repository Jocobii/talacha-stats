import { describe, expect, it } from "vitest";
import type { MatchesSectionView, UpcomingMatchView } from "../types";
import { mapHeroSearchSuggestions } from "./map-hero-search-suggestions";

function match(id: string, home: string, away: string): UpcomingMatchView {
	return {
		id,
		home: { id: `${id}-h`, name: home, color: null },
		away: { id: `${id}-a`, name: away, color: null },
		leagueLabel: "Liga · J1",
		leagueHref: null,
		dateLabel: "Vie 15 ene",
		timeLabel: "19:40",
	};
}

function view(today: UpcomingMatchView[], upcoming: UpcomingMatchView[]): MatchesSectionView {
	return { today, upcoming, recent: [], defaultTab: "today", isEmpty: false };
}

describe("mapHeroSearchSuggestions", () => {
	it("hoy primero, luego próximos, sin repetir y con tope de 4", () => {
		const result = mapHeroSearchSuggestions(
			view(
				[match("m1", "Real Aztecas", "Los Carnales")],
				[match("m2", "Real Aztecas", "Deportivo Norte"), match("m3", "Atlas Sur", "Halcones")],
			),
		);
		expect(result).toEqual(["Real Aztecas", "Los Carnales", "Deportivo Norte", "Atlas Sur"]);
	});

	it("sin partidos no hay atajos", () => {
		expect(mapHeroSearchSuggestions(view([], []))).toEqual([]);
	});
});
