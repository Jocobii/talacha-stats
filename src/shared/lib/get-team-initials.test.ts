import { describe, it, expect } from "vitest";
import { getTeamInitials } from "./get-team-initials";

describe("getTeamInitials", () => {
	it("ignora stopwords (del, de, la, los, las, y)", () => {
		expect(getTeamInitials("Tigres del Valle")).toBe("TV");
	});

	it("ignora sufijos de persona moral salvo que sea la única palabra", () => {
		expect(getTeamInitials("Unidos FC")).toBe("UF");
	});

	it("nombre sin stopwords ni sufijos usa las primeras dos palabras", () => {
		expect(getTeamInitials("Real Otay")).toBe("RO");
	});

	it("combina stopword + sufijo en un nombre de 4 palabras", () => {
		expect(getTeamInitials("Santos del Norte FC")).toBe("SN");
	});

	it("una sola palabra usa sus primeras 2 letras", () => {
		expect(getTeamInitials("Rayos")).toBe("RA");
	});

	it("string vacío o solo espacios devuelve cadena vacía", () => {
		expect(getTeamInitials("   ")).toBe("");
	});

	it("no colapsa a 1 letra cuando todas las palabras son stopwords/sufijos", () => {
		expect(getTeamInitials("La FC")).toBe("LF");
	});
});
