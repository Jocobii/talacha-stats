import { describe, it, expect } from "vitest";
import {
	createInitialSelection,
	matchupSelectionReducer as reduce,
} from "./matchup-selection-reducer";

describe("createInitialSelection", () => {
	it("conserva ids válidos", () => {
		expect(createInitialSelection(["x", "y"], "x", "y")).toEqual({ a: "x", b: "y" });
	});
	it("descarta ids inexistentes", () => {
		expect(createInitialSelection(["x"], "z", "x")).toEqual({ a: "", b: "x" });
	});
	it("descarta B si es igual a A", () => {
		expect(createInitialSelection(["x"], "x", "x")).toEqual({ a: "x", b: "" });
	});
	it("vacío no truena", () => {
		expect(createInitialSelection([], "", "")).toEqual({ a: "", b: "" });
	});
});

describe("matchupSelectionReducer", () => {
	it("primer toque llena A, segundo llena B", () => {
		const s1 = reduce({ a: "", b: "" }, { type: "pick", teamId: "x" });
		expect(s1).toEqual({ a: "x", b: "" });
		expect(reduce(s1, { type: "pick", teamId: "y" })).toEqual({ a: "x", b: "y" });
	});
	it("tocar un equipo elegido lo quita", () => {
		expect(reduce({ a: "x", b: "y" }, { type: "pick", teamId: "x" })).toEqual({ a: "", b: "y" });
		expect(reduce({ a: "x", b: "y" }, { type: "pick", teamId: "y" })).toEqual({ a: "x", b: "" });
	});
	it("tras quitar A, el siguiente toque vuelve a llenar A", () => {
		expect(reduce({ a: "", b: "y" }, { type: "pick", teamId: "z" })).toEqual({ a: "z", b: "y" });
	});
	it("con ambos llenos reemplaza B", () => {
		expect(reduce({ a: "x", b: "y" }, { type: "pick", teamId: "z" })).toEqual({ a: "x", b: "z" });
	});
	it("swap intercambia, incluso con un slot vacío", () => {
		expect(reduce({ a: "x", b: "y" }, { type: "swap" })).toEqual({ a: "y", b: "x" });
		expect(reduce({ a: "x", b: "" }, { type: "swap" })).toEqual({ a: "", b: "x" });
	});
});
