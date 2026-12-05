import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const isPasswordResetTokenValid = vi.fn();
const completePasswordReset = vi.fn();
vi.mock("@/entities/user", () => ({
	isPasswordResetTokenValid: (...a: unknown[]) => isPasswordResetTokenValid(...a),
}));
vi.mock("@/features/password-recovery/complete-password-reset", () => ({
	completePasswordReset: (...a: unknown[]) => completePasswordReset(...a),
}));
// El barrel re-exporta UI cliente; el route solo usa schema/constantes/cookies.
vi.mock("@/features/password-recovery", async () => ({
	...(await import("@/features/password-recovery/model/password-recovery-form-schema")),
	...(await import("@/features/password-recovery/lib/reset-token-cookie")),
	...(await import("@/features/password-recovery/constants")),
}));

import { GET, POST } from "./route";

const TOKEN = "b".repeat(64);
const URL_BASE = "https://talachastats.test/api/auth/reset-password";

function postWith(body: unknown, cookie?: string) {
	return new Request(URL_BASE, {
		method: "POST",
		headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
		body: JSON.stringify(body),
	});
}

describe("GET /api/auth/reset-password", () => {
	beforeEach(() => vi.resetAllMocks());

	it("token válido → cookie httpOnly + redirect a /reset-password sin token en la URL", async () => {
		isPasswordResetTokenValid.mockResolvedValue(true);
		const response = await GET(new Request(`${URL_BASE}?token=${TOKEN}`));

		expect(response.status).toBe(302);
		expect(response.headers.get("location")).toBe("/reset-password");
		const cookies = response.headers.getSetCookie();
		expect(cookies.some((c) => c.startsWith(`ts_pwreset=${TOKEN}`))).toBe(true);
	});

	it("token vencido → redirect que limpia la cookie", async () => {
		isPasswordResetTokenValid.mockResolvedValue(false);
		const response = await GET(new Request(`${URL_BASE}?token=${TOKEN}`));
		expect(response.headers.get("location")).toBe("/reset-password");
		expect(response.headers.getSetCookie().every((c) => c.includes("Max-Age=0"))).toBe(true);
	});

	it("token malformado no consulta la BD", async () => {
		await GET(new Request(`${URL_BASE}?token=basura`));
		expect(isPasswordResetTokenValid).not.toHaveBeenCalled();
	});
});

describe("POST /api/auth/reset-password", () => {
	beforeEach(() => vi.resetAllMocks());

	it("sin cookie → 400 con mensaje de enlace inválido", async () => {
		const response = await POST(postWith({ password: "Secreta123" }));
		expect(response.status).toBe(400);
		expect((await response.json()).error).toMatch(/enlace/i);
		expect(completePasswordReset).not.toHaveBeenCalled();
	});

	it("contraseña corta → 400 con el mensaje del schema", async () => {
		const response = await POST(postWith({ password: "123" }, `ts_pwreset=${TOKEN}`));
		expect(response.status).toBe(400);
		expect((await response.json()).error).toBe("Mínimo 8 caracteres");
	});

	it("éxito → inicia sesión y borra la cookie del token", async () => {
		completePasswordReset.mockResolvedValue({
			status: "ok",
			sessionCookie: "ts_session=nuevo; Path=/",
		});
		const response = await POST(postWith({ password: "Secreta123" }, `ts_pwreset=${TOKEN}`));

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true, data: { redirect: "/admin" } });
		expect(completePasswordReset).toHaveBeenCalledWith(TOKEN, { password: "Secreta123" });
		const cookies = response.headers.getSetCookie();
		expect(cookies[0]).toBe("ts_session=nuevo; Path=/");
		expect(cookies.filter((c) => c.startsWith("ts_pwreset=;"))).toHaveLength(2);
	});

	it("token ya usado → 400", async () => {
		completePasswordReset.mockResolvedValue({ status: "invalid-token" });
		const response = await POST(postWith({ password: "Secreta123" }, `ts_pwreset=${TOKEN}`));
		expect(response.status).toBe(400);
	});
});
