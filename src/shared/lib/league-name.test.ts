import { describe, it, expect } from "vitest";
import { shortLeagueName } from "./league-name";

describe("shortLeagueName", () => {
	it("toma lo anterior a ' — '", () => {
		expect(shortLeagueName("liga domingo libre femenil — liga fraccionamiento independencia")).toBe(
			"Liga Domingo Libre Femenil",
		);
	});
	it("sin separador devuelve el nombre completo", () => {
		expect(shortLeagueName("liga unica")).toBe("Liga Unica");
	});
	it("cadena vacía no truena", () => {
		expect(shortLeagueName("")).toBe("");
	});
});
