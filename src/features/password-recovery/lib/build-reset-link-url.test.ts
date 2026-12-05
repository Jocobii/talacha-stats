import { describe, it, expect } from "vitest";
import { buildResetLinkUrl } from "./build-reset-link-url";

describe("buildResetLinkUrl", () => {
	it("apunta al GET del API (no a la página) con el token", () => {
		expect(buildResetLinkUrl("https://talachastats.com", "abc")).toBe(
			"https://talachastats.com/api/auth/reset-password?token=abc",
		);
	});

	it("tolera la base con slash final", () => {
		expect(buildResetLinkUrl("http://localhost:3000/", "abc")).toBe(
			"http://localhost:3000/api/auth/reset-password?token=abc",
		);
	});
});
