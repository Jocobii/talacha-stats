import { describe, expect, it } from "vitest";
import type { TopScorerRow } from "@/entities/organization";
import { mapScorerRows } from "./map-scorer-rows";

function scorer(overrides: Partial<TopScorerRow> = {}): TopScorerRow {
	return {
		playerId: "p1",
		fullName: "abraham salinas",
		alias: null,
		goals: 14,
		assists: 2,
		matchesPlayed: 5,
		teamName: "tigres del valle",
		teamId: "t1",
		teamColor: "#f59e0b",
		...overrides,
	};
}

describe("mapScorerRows", () => {
	it("rango absoluto según la página", () => {
		const rows = mapScorerRows([scorer(), scorer({ playerId: "p2" })], 2, 10);
		expect(rows.map((r) => r.rank)).toEqual([11, 12]);
	});

	it("nombre, iniciales, equipo y link al perfil", () => {
		const [row] = mapScorerRows([scorer()], 1, 10);
		expect(row).toEqual({
			rank: 1,
			playerHref: "/player/p1",
			name: "Abraham Salinas",
			initials: "AS",
			team: { id: "t1", name: "Tigres del Valle", color: "#f59e0b" },
			goals: 14,
		});
	});

	it("alias entre comillas, sin perfil ni equipo", () => {
		const [row] = mapScorerRows(
			[scorer({ alias: "el tigre", playerId: null, teamId: null })],
			1,
			10,
		);
		expect(row.name).toBe('"El Tigre"');
		expect(row.playerHref).toBeNull();
		expect(row.team).toBeNull();
	});
});
