import { describe, expect, it } from "vitest";
import { getPlayerInitials } from "./get-player-initials";

describe("getPlayerInitials", () => {
	it("usa la primera letra de nombre + apellido", () => {
		expect(getPlayerInitials("juan perez")).toBe("JP");
	});

	it("funciona con nombres de una sola palabra", () => {
		expect(getPlayerInitials("Cuauhtemoc")).toBe("C");
	});

	it("cae a 'JG' si el nombre viene vacío", () => {
		expect(getPlayerInitials("")).toBe("JG");
	});
});
