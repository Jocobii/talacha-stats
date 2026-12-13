import { describe, it, expect } from "vitest";
import { computeYellowCycle } from "./yellow-cycle";

describe("computeYellowCycle", () => {
	it("umbral 5, 4 amarillas, sin ciclos: falta 1 y no hay nada que sancionar", () => {
		expect(computeYellowCycle({ totalYellows: 4, priorCycles: 0, threshold: 5 })).toEqual({
			yellowsInCycle: 4,
			toNextSuspension: 1,
			cyclesToIssue: 0,
		});
	});

	it("umbral 5, 5 amarillas, sin ciclos: hay un ciclo por sancionar", () => {
		const r = computeYellowCycle({ totalYellows: 5, priorCycles: 0, threshold: 5 });
		expect(r.cyclesToIssue).toBe(1);
		expect(r.toNextSuspension).toBe(0);
	});

	it("umbral 5, 5 amarillas con 1 ciclo ya sancionado: el ciclo en curso está vacío", () => {
		expect(computeYellowCycle({ totalYellows: 5, priorCycles: 1, threshold: 5 })).toEqual({
			yellowsInCycle: 0,
			toNextSuspension: 5,
			cyclesToIssue: 0,
		});
	});

	it("umbral 5, 9 amarillas con 1 ciclo: lleva 4 y le falta 1", () => {
		expect(computeYellowCycle({ totalYellows: 9, priorCycles: 1, threshold: 5 })).toEqual({
			yellowsInCycle: 4,
			toNextSuspension: 1,
			cyclesToIssue: 0,
		});
	});

	it("umbral 5, 10 amarillas con 1 ciclo: hay otro ciclo por sancionar", () => {
		expect(
			computeYellowCycle({ totalYellows: 10, priorCycles: 1, threshold: 5 }).cyclesToIssue,
		).toBe(1);
	});

	it("cruzar varios múltiplos en una sola cédula crea varios ciclos", () => {
		expect(
			computeYellowCycle({ totalYellows: 11, priorCycles: 0, threshold: 5 }).cyclesToIssue,
		).toBe(2);
	});

	it("umbral 3: 2 amarillas faltan 1", () => {
		expect(
			computeYellowCycle({ totalYellows: 2, priorCycles: 0, threshold: 3 }).toNextSuspension,
		).toBe(1);
	});

	it("una suspensión levantada sigue contando como ciclo (priorCycles incluye lifted)", () => {
		// 7 amarillas, 1 ciclo previo (aunque se perdonó): en curso 2, no re-sanciona.
		const r = computeYellowCycle({ totalYellows: 7, priorCycles: 1, threshold: 5 });
		expect(r.yellowsInCycle).toBe(2);
		expect(r.cyclesToIssue).toBe(0);
	});

	it("umbral inválido (0): sin acumulación, no sanciona ni entra en bucle", () => {
		expect(computeYellowCycle({ totalYellows: 9, priorCycles: 0, threshold: 0 })).toEqual({
			yellowsInCycle: 0,
			toNextSuspension: null,
			cyclesToIssue: 0,
		});
	});
});
