import { describe, it, expect } from "vitest";
import { resolveReportParams } from "./resolve-report-params";

describe("resolveReportParams", () => {
	it("sin parámetros usa los defaults", () => {
		expect(resolveReportParams({})).toEqual({ tab: "narrador", me: "a", editing: false });
	});
	it("acepta valores válidos", () => {
		expect(resolveReportParams({ vista: "tecnico", yo: "b", editar: "1" })).toEqual({
			tab: "tecnico",
			me: "b",
			editing: true,
		});
	});
	it("valores inválidos caen al default", () => {
		expect(resolveReportParams({ vista: "x", yo: "z", editar: "0" })).toEqual({
			tab: "narrador",
			me: "a",
			editing: false,
		});
	});
	it("arrays: toma el primer valor", () => {
		expect(resolveReportParams({ vista: ["tecnico", "narrador"], yo: ["b"] })).toMatchObject({
			tab: "tecnico",
			me: "b",
		});
		expect(resolveReportParams({ vista: [] })).toMatchObject({ tab: "narrador" });
	});
});
