import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const sendEmail = vi.fn();
const getOrganizationById = vi.fn();
const checkSupportRateLimit = vi.fn();

vi.mock("@/shared/lib/email", () => ({ sendEmail: (...a: unknown[]) => sendEmail(...a) }));
vi.mock("@/entities/organization", () => ({
	getOrganizationById: (...a: unknown[]) => getOrganizationById(...a),
}));
vi.mock("./lib/support-rate-limit", () => ({
	checkSupportRateLimit: (...a: unknown[]) => checkSupportRateLimit(...a),
}));

import { sendSupportRequest } from "./send-support-request";

const user = {
	id: "u1",
	name: "Juan Pérez",
	email: "juan@example.com",
	role: "organizer" as const,
	organizationId: "org-1",
};

describe("sendSupportRequest", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		delete process.env.SUPPORT_EMAIL;
		checkSupportRateLimit.mockReturnValue({ allowed: true });
		getOrganizationById.mockResolvedValue({ id: "org-1", name: "Liga Casablanca" });
		sendEmail.mockResolvedValue(undefined);
	});

	it("envía al buzón de soporte con sender support y Reply-To del organizador", async () => {
		const result = await sendSupportRequest(user, {
			topic: "cedula",
			message: "No puedo cerrar la cédula del partido",
			fromPath: "/admin/matches/m1",
		});

		expect(result).toEqual({ status: "sent" });
		expect(sendEmail).toHaveBeenCalledTimes(1);
		const call = sendEmail.mock.calls[0][0];
		expect(call).toMatchObject({
			to: "adalbertojocobi@gmail.com",
			sender: "support",
			replyTo: "juan@example.com",
			subject: "[Soporte TalachaStats] Liga Casablanca — Cédula de partido",
		});
		expect(call.html).toContain("No puedo cerrar la cédula del partido");
		expect(call.html).toContain("/admin/matches/m1");
	});

	it("escapa el HTML del mensaje del usuario", async () => {
		await sendSupportRequest(user, {
			topic: "general",
			message: '<img src=x onerror="alert(1)"> ayuda',
		});

		const html: string = sendEmail.mock.calls[0][0].html;
		expect(html).not.toContain("<img src=x");
		expect(html).toContain("&lt;img src=x");
	});

	it("descarta un fromPath externo y usa /admin/soporte", async () => {
		await sendSupportRequest(user, {
			topic: "general",
			message: "Mensaje de prueba largo",
			fromPath: "https://evil.example.com",
		});

		const html: string = sendEmail.mock.calls[0][0].html;
		expect(html).not.toContain("evil.example.com");
		expect(html).toContain("/admin/soporte");
	});

	it("no consulta organización si el usuario no tiene una", async () => {
		await sendSupportRequest(
			{ ...user, role: "owner", organizationId: null },
			{ topic: "general", message: "Mensaje de prueba largo" },
		);

		expect(getOrganizationById).not.toHaveBeenCalled();
		expect(sendEmail.mock.calls[0][0].subject).toContain("Sin organización");
	});

	it("respeta el rate limit sin enviar", async () => {
		checkSupportRateLimit.mockReturnValue({ allowed: false, retryAfterMs: 120000 });

		const result = await sendSupportRequest(user, {
			topic: "general",
			message: "Mensaje de prueba largo",
		});

		expect(result).toEqual({ status: "rate-limited", retryAfterMs: 120000 });
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("reporta send-failed si Resend falla", async () => {
		sendEmail.mockRejectedValue(new Error("resend down"));
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

		const result = await sendSupportRequest(user, {
			topic: "general",
			message: "Mensaje de prueba largo",
		});

		expect(result).toEqual({ status: "send-failed" });
		errorSpy.mockRestore();
	});
});
