import { describe, it, expect, vi, beforeEach } from "vitest";

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag }));

import { invalidateLeagueAnalysis, invalidateLeaguesAnalysis, leagueAnalysisTag } from "./cache";

describe("caché del análisis", () => {
	beforeEach(() => revalidateTag.mockReset());

	it("el tag es por liga", () => {
		expect(leagueAnalysisTag("l1")).toBe("analysis:league:l1");
	});

	it("invalida el tag de la liga con expiración inmediata", () => {
		invalidateLeagueAnalysis("l1");
		expect(revalidateTag).toHaveBeenCalledWith("analysis:league:l1", { expire: 0 });
	});

	it("no lanza si revalidateTag falla (p. ej. fuera de un request)", () => {
		const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
		revalidateTag.mockImplementationOnce(() => {
			throw new Error("sin contexto");
		});
		expect(() => invalidateLeagueAnalysis("l1")).not.toThrow();
		expect(consoleError).toHaveBeenCalledOnce();
		consoleError.mockRestore();
	});

	it("invalida varias ligas sin repetir", () => {
		invalidateLeaguesAnalysis(["l1", "l2", "l1"]);
		expect(revalidateTag).toHaveBeenCalledTimes(2);
	});
});
