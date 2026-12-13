import { describe, it, expect } from "vitest";
import { resolveGoals } from "./resolve-goals";

describe("resolveGoals", () => {
	it("usa el marcador guardado en un partido jugado", () => {
		expect(resolveGoals("played", 2, 1)).toEqual({ homeGoals: 2, awayGoals: 1 });
	});

	it("trata un marcador null como 0", () => {
		expect(resolveGoals("played", null, null)).toEqual({ homeGoals: 0, awayGoals: 0 });
	});

	it("walkover_home es 3-0 aunque el score guardado diga otra cosa", () => {
		expect(resolveGoals("walkover_home", 0, 5)).toEqual({ homeGoals: 3, awayGoals: 0 });
	});

	it("walkover_away es 0-3 aunque el score guardado diga otra cosa", () => {
		expect(resolveGoals("walkover_away", 4, 0)).toEqual({ homeGoals: 0, awayGoals: 3 });
	});

	it("un partido importado (completed) usa su marcador real", () => {
		expect(resolveGoals("completed", 3, 3)).toEqual({ homeGoals: 3, awayGoals: 3 });
	});
});
