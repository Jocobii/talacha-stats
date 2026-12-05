import { describe, it, expect } from "vitest";
import {
	buildResetTokenCookies,
	clearResetTokenCookies,
	isWellFormedResetToken,
	readResetTokenCookie,
} from "./reset-token-cookie";

const TOKEN = "a".repeat(64);

describe("buildResetTokenCookies", () => {
	it("emite una cookie httpOnly por cada path que la usa", () => {
		const cookies = buildResetTokenCookies(TOKEN, false);
		expect(cookies).toHaveLength(2);
		expect(cookies[0]).toContain(`ts_pwreset=${TOKEN}`);
		expect(cookies[0]).toContain("Path=/reset-password");
		expect(cookies[1]).toContain("Path=/api/auth/reset-password");
		cookies.forEach((cookie) => {
			expect(cookie).toContain("HttpOnly");
			expect(cookie).toContain("SameSite=Lax");
			expect(cookie).not.toContain("Secure");
		});
	});

	it("agrega Secure en producción", () => {
		buildResetTokenCookies(TOKEN, true).forEach((cookie) => expect(cookie).toContain("Secure"));
	});
});

describe("clearResetTokenCookies", () => {
	it("vacía la cookie con Max-Age=0 en ambos paths", () => {
		const cookies = clearResetTokenCookies(false);
		expect(cookies).toHaveLength(2);
		cookies.forEach((cookie) => {
			expect(cookie).toMatch(/^ts_pwreset=;/);
			expect(cookie).toContain("Max-Age=0");
		});
	});
});

describe("isWellFormedResetToken", () => {
	it("solo acepta 64 caracteres hex", () => {
		expect(isWellFormedResetToken(TOKEN)).toBe(true);
		expect(isWellFormedResetToken("A".repeat(64))).toBe(false);
		expect(isWellFormedResetToken("a".repeat(63))).toBe(false);
		expect(isWellFormedResetToken("' OR 1=1 --")).toBe(false);
		expect(isWellFormedResetToken(null)).toBe(false);
		expect(isWellFormedResetToken(undefined)).toBe(false);
	});
});

describe("readResetTokenCookie", () => {
	function requestWithCookie(cookie: string) {
		return new Request("https://talachastats.test/api/auth/reset-password", {
			headers: { cookie },
		});
	}

	it("lee el token entre otras cookies", () => {
		const request = requestWithCookie(`ts_session=abc; ts_pwreset=${TOKEN}; otra=1`);
		expect(readResetTokenCookie(request)).toBe(TOKEN);
	});

	it("devuelve null si falta o está malformado", () => {
		expect(readResetTokenCookie(requestWithCookie("ts_session=abc"))).toBeNull();
		expect(readResetTokenCookie(requestWithCookie("ts_pwreset=basura"))).toBeNull();
		expect(readResetTokenCookie(new Request("https://talachastats.test/"))).toBeNull();
	});
});
