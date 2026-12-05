import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const consumePasswordResetToken = vi.fn();
vi.mock("@/entities/user", () => ({
	consumePasswordResetToken: (...a: unknown[]) => consumePasswordResetToken(...a),
}));
vi.spyOn(console, "warn").mockImplementation(() => {});

import { completePasswordReset } from "./complete-password-reset";
import { verifySession } from "@/shared/lib/session";

const TOKEN = "a".repeat(64);

describe("completePasswordReset", () => {
	beforeEach(() => consumePasswordResetToken.mockReset());

	it("cambia la contraseña y devuelve una cookie de sesión del usuario", async () => {
		consumePasswordResetToken.mockResolvedValue({ id: "u1" });

		const result = await completePasswordReset(TOKEN, { password: "Secreta123" });

		expect(consumePasswordResetToken).toHaveBeenCalledWith(TOKEN, "Secreta123");
		expect(result.status).toBe("ok");
		if (result.status !== "ok") return;
		const token = result.sessionCookie.split(";")[0].replace("ts_session=", "");
		expect(verifySession(token)?.userId).toBe("u1");
	});

	it("token inválido, vencido o ya usado → invalid-token", async () => {
		consumePasswordResetToken.mockResolvedValue(null);
		const result = await completePasswordReset(TOKEN, { password: "Secreta123" });
		expect(result).toEqual({ status: "invalid-token" });
	});
});
