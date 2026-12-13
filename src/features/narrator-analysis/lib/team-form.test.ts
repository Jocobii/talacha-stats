import { describe, it, expect } from "vitest";
import { getLast5, calcStreak } from "./team-form";
import type { BaseMatch } from "../types";

function match(home: string, away: string, hs: number, as: number, jornada: number): BaseMatch {
	return {
		homeTeamId: home,
		awayTeamId: away,
		homeScore: hs,
		awayScore: as,
		matchDate: "2026-01-01",
		jornada,
	};
}

describe("getLast5", () => {
	it("toma solo partidos del equipo, del más reciente al más antiguo, máximo 5", () => {
		const ms = [
			match("a", "b", 2, 0, 7),
			match("c", "d", 1, 1, 7),
			match("e", "a", 1, 1, 6),
			match("a", "f", 0, 3, 5),
			match("g", "a", 0, 1, 4),
			match("a", "h", 2, 2, 3),
			match("a", "i", 5, 0, 2),
		];
		expect(getLast5("a", ms)).toEqual(["W", "D", "L", "W", "D"]);
	});

	it("evalúa bien cuando el equipo juega de visitante", () => {
		expect(getLast5("a", [match("b", "a", 0, 1, 1)])).toEqual(["W"]);
	});

	it("un W.O. ya viene resuelto como 3-0", () => {
		expect(getLast5("a", [match("b", "a", 3, 0, 1)])).toEqual(["L"]);
	});
});

describe("calcStreak", () => {
	it("sin partidos no hay racha", () => {
		expect(calcStreak([])).toBeNull();
	});

	it("una sola victoria no es racha", () => {
		expect(calcStreak(["W", "L"])).toBeNull();
	});

	it("cuenta los resultados iguales consecutivos desde el más reciente", () => {
		expect(calcStreak(["W", "W", "W", "L", "W"])).toEqual({ type: "W", count: 3 });
	});

	it("si los 5 son iguales, la racha es de 5", () => {
		expect(calcStreak(["L", "L", "L", "L", "L"])).toEqual({ type: "L", count: 5 });
	});
});
