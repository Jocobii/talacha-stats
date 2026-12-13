import { describe, it, expect } from "vitest";
import { getTeamInitials } from "./get-team-initials";

describe("getTeamInitials", () => {
	it("dos palabras → iniciales", () => {
		expect(getTeamInitials("tecos fc")).toBe("TF");
	});
	it("una palabra → dos primeras letras", () => {
		expect(getTeamInitials("tiburones")).toBe("TI");
	});
	it("más de dos palabras usa solo las dos primeras", () => {
		expect(getTeamInitials("real de la sierra")).toBe("RD");
	});
	it("vacío → ?", () => {
		expect(getTeamInitials("   ")).toBe("?");
	});
});
