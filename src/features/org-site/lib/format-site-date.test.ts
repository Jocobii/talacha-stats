import { describe, expect, it } from "vitest";
import { formatSiteDateLabel, formatSiteTimeLabel } from "./format-site-date";

describe("formatSiteDateLabel", () => {
	it("formatea una fecha YYYY-MM-DD como 'Weekday día mes'", () => {
		// 2026-03-09 es lunes.
		expect(formatSiteDateLabel("2026-03-09")).toBe("Lun 9 mar");
	});

	it("no corre el día hacia atrás en una zona horaria negativa (America/Tijuana, UTC-8)", () => {
		// Si se construyera la fecha a medianoche UTC, "2026-01-01" caería el
		// 31 de diciembre en Tijuana. Mediodía UTC evita ese corrimiento.
		expect(formatSiteDateLabel("2026-01-01")).toContain("1 ene");
	});

	it("funciona en una fecha de fin de año", () => {
		expect(formatSiteDateLabel("2026-12-31")).toContain("31 dic");
	});
});

describe("formatSiteTimeLabel", () => {
	it("retorna null si no hay kickoff capturado", () => {
		expect(formatSiteTimeLabel(null)).toBeNull();
	});

	it("formatea un timestamp ISO como HH:mm en America/Tijuana", () => {
		// 2026-06-10T02:40:00Z → 19:40 del día anterior en Tijuana (UTC-7 en
		// verano, DST activo en junio).
		expect(formatSiteTimeLabel("2026-06-10T02:40:00Z")).toBe("19:40");
	});
});
