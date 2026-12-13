import { describe, it, expect, vi } from "vitest";

// analysis-cache importa el loader, que importa `@/db` (valida variables de entorno al cargar).
// Solo se prueba la función pura de la key, así que se corta esa cadena.
vi.mock("./get-league-analysis-base", () => ({ getLeagueAnalysisBase: vi.fn() }));

import { analysisCacheDay } from "./analysis-cache";

describe("analysisCacheDay", () => {
	it("usa la fecha UTC (la misma que la vigencia de las suspensiones)", () => {
		expect(analysisCacheDay(new Date("2026-12-13T23:30:00Z"))).toBe("2026-12-13");
		expect(analysisCacheDay(new Date("2026-12-14T00:05:00Z"))).toBe("2026-12-14");
	});
});
