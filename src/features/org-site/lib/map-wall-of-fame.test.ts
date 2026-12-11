import { describe, expect, it } from "vitest";
import { mapWallOfFame } from "./map-wall-of-fame";
import type { OrgTopScorer } from "@/entities/organization";

function buildScorer(overrides: Partial<OrgTopScorer> = {}): OrgTopScorer {
	return {
		playerId: "p1",
		fullName: "juan perez",
		teamId: "t1",
		teamName: "tigres fc",
		teamColor: "#abcdef",
		avatarUrl: null,
		leagueName: "varonil libre",
		goals: 10,
		...overrides,
	};
}

describe("mapWallOfFame", () => {
	it("isEmpty cuando no hay goleadores", () => {
		expect(mapWallOfFame([])).toEqual({ leader: null, rest: [], isEmpty: true });
	});

	it("el primero es leader, el resto va en rest, con posición consecutiva", () => {
		const scorers = [buildScorer({ goals: 15 }), buildScorer({ playerId: "p2", goals: 9 })];
		const view = mapWallOfFame(scorers);

		expect(view.leader?.position).toBe(1);
		expect(view.leader?.goals).toBe(15);
		expect(view.rest).toHaveLength(1);
		expect(view.rest[0].position).toBe(2);
		expect(view.isEmpty).toBe(false);
	});

	it("team es null cuando el goleador no tiene equipo actual", () => {
		const view = mapWallOfFame([buildScorer({ teamId: null, teamName: null })]);
		expect(view.leader?.team).toBeNull();
	});

	it("href usa /player/{id}, o null si no hay playerId", () => {
		expect(mapWallOfFame([buildScorer({ playerId: "abc" })]).leader?.href).toBe("/player/abc");
		expect(mapWallOfFame([buildScorer({ playerId: null })]).leader?.href).toBeNull();
	});
});
