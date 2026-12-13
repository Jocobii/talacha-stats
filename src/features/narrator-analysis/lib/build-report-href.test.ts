import { describe, it, expect } from "vitest";
import { buildReportHref } from "./build-report-href";

describe("buildReportHref", () => {
	it("incluye a y b", () => {
		expect(buildReportHref("/x/analisis", "A1", "B2")).toBe("/x/analisis?a=A1&b=B2");
	});
	it("modo edición agrega editar=1", () => {
		expect(buildReportHref("/x/analisis", "A1", "B2", { editing: true })).toBe(
			"/x/analisis?a=A1&b=B2&editar=1",
		);
	});
	it("sin equipos devuelve la ruta base", () => {
		expect(buildReportHref("/x/analisis", "", "")).toBe("/x/analisis");
	});
	it("omite el equipo vacío", () => {
		expect(buildReportHref("/x/analisis", "A1", "")).toBe("/x/analisis?a=A1");
	});
	it("agrega vista y yo=b; yo=a se omite por ser el default", () => {
		expect(buildReportHref("/x", "A1", "B2", { vista: "tecnico", yo: "b" })).toBe(
			"/x?a=A1&b=B2&vista=tecnico&yo=b",
		);
		expect(buildReportHref("/x", "A1", "B2", { vista: "narrador", yo: "a" })).toBe(
			"/x?a=A1&b=B2&vista=narrador",
		);
	});
});
