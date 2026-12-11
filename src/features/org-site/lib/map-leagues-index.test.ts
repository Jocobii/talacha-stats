import { describe, expect, it } from "vitest";
import type { LeagueCardView } from "../types";
import { mapLeaguesIndex } from "./map-leagues-index";

function card(id: string, key: LeagueCardView["status"]["key"]): LeagueCardView {
	return {
		id,
		slug: id,
		name: id,
		chips: [],
		teamsCount: 4,
		leader: null,
		topScorer: null,
		lastJornada: null,
		status: { key, cutoffMatchday: null },
		href: `/${id}`,
		links: null,
	};
}

describe("mapLeaguesIndex", () => {
	it("separa en juego de inscripciones abiertas", () => {
		const view = mapLeaguesIndex(
			[card("a", "regular"), card("b", "registration_open"), card("c", "playoffs")],
			[],
		);
		expect(view.playing.map((l) => l.id)).toEqual(["a", "c"]);
		expect(view.registration.map((l) => l.id)).toEqual(["b"]);
	});

	it("temporada terminada: 1er lugar de la tabla, o null si no hay partidos", () => {
		const view = mapLeaguesIndex(
			[],
			[
				{
					id: "x",
					slug: "x",
					name: "X",
					category: null,
					season: "2026",
					firstPlace: { teamId: "t", teamName: "Tigres", teamColor: null, points: 20 },
				},
				{ id: "y", slug: null, name: "Y", category: null, season: null, firstPlace: null },
			],
		);
		expect(view.past[0].firstPlace?.team.name).toBe("Tigres");
		expect(view.past[0].href).toBe("/x");
		expect(view.past[1].firstPlace).toBeNull();
		expect(view.past[1].href).toBeNull();
	});
});
