import { describe, expect, it } from "vitest";
import { formatMxPhoneNational, normalizeMxPhone } from "./phone";

describe("normalizeMxPhone", () => {
	it.each([
		["664 123 4567", "526641234567"],
		["(664) 123-4567", "526641234567"],
		["+52 664 123 4567", "526641234567"],
		["52 664 123 4567", "526641234567"],
		["+52 1 664 123 4567", "526641234567"],
	])("normaliza %s", (raw, expected) => {
		expect(normalizeMxPhone(raw)).toBe(expected);
	});

	it.each(["", "123", "0641234567", "+1 619 555 0100", "664 123 456", "abc"])(
		"rechaza %s",
		(raw) => {
			expect(normalizeMxPhone(raw)).toBeNull();
		},
	);
});

describe("formatMxPhoneNational", () => {
	it("agrupa 3-3-4", () => {
		expect(formatMxPhoneNational("526641234567")).toBe("664 123 4567");
	});

	it("deja igual lo que no es formato guardado", () => {
		expect(formatMxPhoneNational("12345")).toBe("12345");
	});
});
