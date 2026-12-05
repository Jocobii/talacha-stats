import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const issuePasswordResetToken = vi.fn();
const sendEmail = vi.fn();
vi.mock("@/entities/user", () => ({
	issuePasswordResetToken: (...a: unknown[]) => issuePasswordResetToken(...a),
}));
vi.mock("@/shared/lib/email", () => ({ sendEmail: (...a: unknown[]) => sendEmail(...a) }));

import { requestPasswordReset } from "./request-password-reset";

const user = { id: "u1", email: "org@ejemplo.com", name: "Juan <b>Pérez</b>" };

describe("requestPasswordReset", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	it("manda el correo desde security@ con el enlace al GET del API", async () => {
		issuePasswordResetToken.mockResolvedValue({ status: "ok", user, token: "t0k3n" });
		sendEmail.mockResolvedValue(undefined);

		await requestPasswordReset("org@ejemplo.com");

		expect(sendEmail).toHaveBeenCalledTimes(1);
		const call = sendEmail.mock.calls[0][0];
		expect(call).toMatchObject({ to: "org@ejemplo.com", sender: "security" });
		expect(call.html).toContain("/api/auth/reset-password?token=t0k3n");
		expect(call.html).toContain("1 hora");
	});

	it("escapa el nombre del usuario en el HTML", async () => {
		issuePasswordResetToken.mockResolvedValue({ status: "ok", user, token: "t" });
		await requestPasswordReset("org@ejemplo.com");
		const html: string = sendEmail.mock.calls[0][0].html;
		expect(html).not.toContain("<b>Pérez</b>");
		expect(html).toContain("&lt;b&gt;");
	});

	it.each(["skipped", "cooldown"])("no manda correo si el resultado es %s", async (status) => {
		issuePasswordResetToken.mockResolvedValue({ status, retryAfterMs: 1000 });
		await requestPasswordReset("nadie@ejemplo.com");
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("si Resend falla, registra el error y no lanza (respuesta neutra)", async () => {
		issuePasswordResetToken.mockResolvedValue({ status: "ok", user, token: "t" });
		sendEmail.mockRejectedValue(new Error("resend down"));
		await expect(requestPasswordReset("org@ejemplo.com")).resolves.toBeUndefined();
		expect(console.error).toHaveBeenCalled();
	});

	it("propaga errores de la BD (no los silencia)", async () => {
		issuePasswordResetToken.mockRejectedValue(new Error("db down"));
		await expect(requestPasswordReset("org@ejemplo.com")).rejects.toThrow("db down");
	});
});
