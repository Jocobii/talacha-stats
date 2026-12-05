import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const requestPasswordReset = vi.fn();
vi.mock("@/features/password-recovery/request-password-reset", () => ({
	requestPasswordReset: (...a: unknown[]) => requestPasswordReset(...a),
}));
vi.mock("@/features/password-recovery", async () => ({
	...(await import("@/features/password-recovery/model/password-recovery-form-schema")),
}));

import { POST } from "./route";

function postWith(body: unknown) {
	return new Request("https://talachastats.test/api/auth/forgot-password", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
	});
}

describe("POST /api/auth/forgot-password", () => {
	beforeEach(() => vi.resetAllMocks());

	it("responde 200 con el correo normalizado (exista o no la cuenta)", async () => {
		requestPasswordReset.mockResolvedValue(undefined);
		const response = await POST(postWith({ email: " Org@Ejemplo.com " }));
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true, data: { email: "org@ejemplo.com" } });
		expect(requestPasswordReset).toHaveBeenCalledWith("org@ejemplo.com");
	});

	it("correo inválido → 400 sin tocar la BD", async () => {
		const response = await POST(postWith({ email: "nope" }));
		expect(response.status).toBe(400);
		expect(requestPasswordReset).not.toHaveBeenCalled();
	});
});
