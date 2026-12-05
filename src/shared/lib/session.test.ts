import { describe, it, expect, vi, afterEach } from "vitest";
import { createHmac } from "crypto";
import { signSession, verifySession, isSessionRevoked } from "./session";

const DEV_SECRET = "dev-secret-talachastats-32-chars!!";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

vi.spyOn(console, "warn").mockImplementation(() => {});

/** Token con el formato anterior ({userId}|{exp}|{hmac}), sin issuedAt. */
function legacyToken(userId: string, exp: number): string {
	const payload = `${userId}|${exp}`;
	const hmac = createHmac("sha256", DEV_SECRET).update(payload).digest("hex");
	return Buffer.from(`${payload}|${hmac}`).toString("base64url");
}

describe("signSession / verifySession", () => {
	afterEach(() => vi.useRealTimers());

	it("incluye la fecha de emisión en el token", () => {
		vi.useFakeTimers({ now: 1_000_000 });
		const session = verifySession(signSession("u1"));
		expect(session).toEqual({ userId: "u1", issuedAt: 1_000_000 });
	});

	it("rechaza un token expirado", () => {
		vi.useFakeTimers({ now: 1_000_000 });
		const token = signSession("u1", 1000);
		vi.setSystemTime(1_002_000);
		expect(verifySession(token)).toBeNull();
	});

	it("rechaza un token con firma alterada", () => {
		const decoded = Buffer.from(signSession("u1"), "base64url").toString("utf8");
		const tampered = Buffer.from(decoded.replace("u1|", "u2|")).toString("base64url");
		expect(verifySession(tampered)).toBeNull();
	});

	it("rechaza basura sin lanzar", () => {
		expect(verifySession("no-es-un-token")).toBeNull();
		expect(verifySession("")).toBeNull();
	});

	it("acepta tokens legacy y estima su emisión de forma conservadora (duración máxima)", () => {
		const exp = Date.now() + 60_000;
		const session = verifySession(legacyToken("u1", exp));
		expect(session).toEqual({ userId: "u1", issuedAt: exp - SEVEN_DAYS });
	});
});

describe("isSessionRevoked", () => {
	it("no revoca si nunca se cambió la contraseña", () => {
		expect(isSessionRevoked(1000, null)).toBe(false);
	});

	it("revoca sesiones emitidas antes del cambio de contraseña", () => {
		expect(isSessionRevoked(999, new Date(1000))).toBe(true);
	});

	it("conserva la sesión emitida en el mismo instante o después del cambio", () => {
		expect(isSessionRevoked(1000, new Date(1000))).toBe(false);
		expect(isSessionRevoked(1001, new Date(1000))).toBe(false);
	});
});
