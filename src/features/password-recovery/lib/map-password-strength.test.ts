import { describe, it, expect } from "vitest";
import { mapPasswordStrength, STRENGTH_BAR_COUNT } from "./map-password-strength";

describe("mapPasswordStrength", () => {
	it("se oculta con la contraseña vacía", () => {
		const view = mapPasswordStrength("");
		expect(view.isVisible).toBe(false);
		expect(view.score).toBe(0);
		expect(view.barClassNames.every((barClass) => barClass === "bg-line")).toBe(true);
	});

	it("enciende una barra por punto de fuerza", () => {
		const view = mapPasswordStrength("abc");
		expect(view.isVisible).toBe(true);
		expect(view.score).toBe(1);
		expect(view.label).toBe("Débil");
		expect(view.barClassNames).toEqual(["bg-rose", "bg-line", "bg-line", "bg-line"]);
	});

	it("contraseña fuerte enciende todas las barras en verde", () => {
		const view = mapPasswordStrength("Secreta123!");
		expect(view.score).toBe(4);
		expect(view.label).toBe("Excelente");
		expect(view.labelClassName).toBe("text-brand");
		expect(view.barClassNames).toHaveLength(STRENGTH_BAR_COUNT);
		expect(view.barClassNames.every((barClass) => barClass === "bg-brand")).toBe(true);
	});
});
