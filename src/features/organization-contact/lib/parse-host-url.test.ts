import { describe, expect, it } from "vitest";
import { parseHostUrl } from "./parse-host-url";

const FB = ["facebook.com", "fb.com"] as const;

describe("parseHostUrl", () => {
	it("acepta el dominio y sus subdominios", () => {
		expect(parseHostUrl("https://facebook.com/mi.liga", FB)).toBe("https://facebook.com/mi.liga");
		expect(parseHostUrl("https://m.facebook.com/mi.liga", FB)).not.toBeNull();
	});

	it("rechaza http, otros dominios y dominios que solo terminan igual", () => {
		expect(parseHostUrl("http://facebook.com/x", FB)).toBeNull();
		expect(parseHostUrl("https://evil.com/facebook.com", FB)).toBeNull();
		expect(parseHostUrl("https://notfacebook.com/x", FB)).toBeNull();
	});

	it("rechaza texto que no es URL", () => {
		expect(parseHostUrl("@miliga", FB)).toBeNull();
	});
});
