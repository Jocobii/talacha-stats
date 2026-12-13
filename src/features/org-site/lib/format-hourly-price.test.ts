import { describe, expect, it } from "vitest";
import { formatHourlyPrice } from "./format-hourly-price";

describe("formatHourlyPrice", () => {
	it("formatea en pesos sin decimales", () => {
		expect(formatHourlyPrice(600)).toBe("$600");
		expect(formatHourlyPrice(1250)).toBe("$1,250");
	});

	it("sin precio devuelve null", () => {
		expect(formatHourlyPrice(null)).toBeNull();
	});

	it("nunca pinta $0 ni valores inválidos", () => {
		expect(formatHourlyPrice(0)).toBeNull();
		expect(formatHourlyPrice(-5)).toBeNull();
		expect(formatHourlyPrice(Number.NaN)).toBeNull();
	});
});
