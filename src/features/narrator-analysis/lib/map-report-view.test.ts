import { describe, it, expect } from "vitest";
import { mapReportView } from "./map-report-view";
import { analysis } from "./report/report-fixtures";

describe("mapReportView", () => {
	it("arma el encabezado con la liga corta", () => {
		const v = mapReportView(analysis(), { tab: "narrador", me: "a", editing: false });
		expect(v.header).toEqual({
			teamA: "Aguilas",
			teamB: "Tecos",
			league: "Liga Uno",
			season: "2026",
			matchday: 5,
		});
	});
	it("solo calcula la pestaña activa", () => {
		expect(
			mapReportView(analysis(), { tab: "narrador", me: "a", editing: false }).narrator,
		).not.toBeNull();
		expect(
			mapReportView(analysis(), { tab: "tecnico", me: "a", editing: false }).narrator,
		).toBeNull();
	});
	it("jornada nula se conserva", () => {
		const v = mapReportView(analysis({}, {}, { lastMatchday: null }), {
			tab: "narrador",
			me: "a",
			editing: false,
		});
		expect(v.header.matchday).toBeNull();
	});
});
