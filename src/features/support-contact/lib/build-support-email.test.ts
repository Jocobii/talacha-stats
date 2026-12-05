import { describe, it, expect } from "vitest";
import { buildSupportEmail } from "./build-support-email";

const NOW = new Date("2026-12-04T22:00:00.000Z");
const user = {
	id: "u1",
	name: "Juan Pérez",
	email: "juan@example.com",
	role: "organizer" as const,
};

describe("buildSupportEmail", () => {
	it("arma asunto y datos con la organización", () => {
		const result = buildSupportEmail({
			organization: { id: "org-1", name: "Liga Casablanca" },
			user,
			topic: "cedula",
			message: "No me deja cerrar la cédula",
			fromPath: "/admin/matches/m1",
			now: NOW,
		});

		expect(result.subject).toBe("[Soporte TalachaStats] Liga Casablanca — Cédula de partido");
		expect(result.template).toMatchObject({
			topicLabel: "Cédula de partido",
			message: "No me deja cerrar la cédula",
			organization: "Liga Casablanca (org-1)",
			userName: "Juan Pérez",
			userEmail: "juan@example.com",
			userId: "u1",
			role: "organizer",
			fromPath: "/admin/matches/m1",
			sentAt: NOW.toISOString(),
		});
	});

	it("usa 'Sin organización' cuando no hay organización", () => {
		const result = buildSupportEmail({
			organization: null,
			user: { ...user, role: "owner" },
			topic: "general",
			message: "Duda general de prueba",
			fromPath: "/admin/soporte",
			now: NOW,
		});

		expect(result.subject).toContain("Sin organización");
		expect(result.template.organization).toBe("Sin organización");
	});
});
