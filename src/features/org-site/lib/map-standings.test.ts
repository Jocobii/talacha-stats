import { describe, expect, it } from "vitest";
import type { PublicZone } from "@/entities/organization";
import {
	computeDirectSeeds,
	mapStandingsRows,
	mapZoneLegend,
	type StandingsInputRow,
} from "./map-standings";

const zone = (id: string, from: number, to: number, color = "green"): PublicZone => ({
	id,
	name: id,
	fromPosition: from,
	toPosition: to,
	color,
});

function row(id: string, gf: number, gc: number): StandingsInputRow {
	return {
		team: { id, name: `equipo ${id}lfa`, color: null },
		played: 5,
		wins: 3,
		draws: 1,
		losses: 1,
		goalsFor: gf,
		goalsAgainst: gc,
		points: 10,
	};
}

describe("mapStandingsRows", () => {
	it("calcula posición, diferencia de goles y nombre en title case", () => {
		const [first, second] = mapStandingsRows([row("a", 18, 7), row("b", 5, 13)], []);
		expect(first).toMatchObject({ position: 1, goalDiff: 11, team: { name: "Equipo Alfa" } });
		expect(second.goalDiff).toBe(-8);
	});

	it("asigna el color de la zona por posición y null fuera de zonas", () => {
		const rows = mapStandingsRows(
			[row("a", 1, 0), row("b", 1, 0), row("c", 1, 0)],
			[zone("liguilla", 1, 1, "green"), zone("copa", 2, 2, "blue")],
		);
		expect(rows.map((r) => r.zoneColor)).toEqual(["green", "blue", null]);
	});
});

describe("computeDirectSeeds", () => {
	it("6 equipos → bracket de 8: 1º y 2º directo a semis", () => {
		expect(computeDirectSeeds(6)).toEqual({ directSeeds: 2, directRound: "semis" });
	});

	it("3 equipos → bracket de 4: 1º directo a la final", () => {
		expect(computeDirectSeeds(3)).toEqual({ directSeeds: 1, directRound: "final" });
	});

	it("tamaños exactos (4, 8), 2 y más de 8 no tienen byes", () => {
		for (const size of [2, 4, 8, 10]) {
			expect(computeDirectSeeds(size)).toEqual({ directSeeds: 0, directRound: null });
		}
	});
});

describe("mapZoneLegend", () => {
	it("sin zonas no hay leyenda", () => {
		expect(mapZoneLegend([], 12)).toEqual([]);
	});

	it("ordena zonas y agrega el rango sin clasificación", () => {
		const items = mapZoneLegend([zone("copa", 7, 10, "blue"), zone("liguilla", 1, 6)], 12);
		expect(items.map((i) => [i.id, i.from, i.to])).toEqual([
			["liguilla", 1, 6],
			["copa", 7, 10],
			["unclassified", 11, 12],
		]);
		expect(items[0]).toMatchObject({ directSeeds: 2, directRound: "semis" });
		expect(items[2].color).toBeNull();
	});

	it("no agrega sin clasificación si las zonas cubren la tabla", () => {
		expect(mapZoneLegend([zone("liguilla", 1, 8)], 8)).toHaveLength(1);
	});
});
