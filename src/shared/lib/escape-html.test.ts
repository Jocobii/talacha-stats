import { describe, it, expect } from "vitest";
import { escapeHtml } from "./escape-html";

describe("escapeHtml", () => {
	it("escapa los caracteres especiales de HTML", () => {
		expect(escapeHtml(`<a href="x">'hola' & adiós</a>`)).toBe(
			"&lt;a href=&quot;x&quot;&gt;&#39;hola&#39; &amp; adiós&lt;/a&gt;",
		);
	});

	it("deja intacto el texto sin caracteres especiales", () => {
		expect(escapeHtml("Liga Casablanca — Jornada 3")).toBe("Liga Casablanca — Jornada 3");
	});

	it("neutraliza un intento de inyección", () => {
		const out = escapeHtml(`<img src=x onerror="alert(1)">`);
		expect(out).not.toContain("<");
		expect(out).not.toContain(">");
	});
});
