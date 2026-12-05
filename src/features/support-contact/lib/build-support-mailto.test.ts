import { describe, it, expect } from "vitest";
import { buildSupportMailto } from "./build-support-mailto";

const FIXED_DATE = new Date("2026-12-04T22:00:00.000Z");

const baseParams = {
	supportEmail: "adalbertojocobi@gmail.com",
	organizationName: "Liga Casablanca",
	organizationId: "org-123",
	userEmail: "organizador@example.com",
	userId: "user-456",
	role: "organizer" as const,
	fromPath: "/admin/leagues/liga-1/reglamento",
	topic: "reglamento" as const,
	now: FIXED_DATE,
};

describe("buildSupportMailto", () => {
	it("arma el mailto con el correo de destino y asunto con organización y tema", () => {
		const href = buildSupportMailto(baseParams);

		expect(href.startsWith("mailto:adalbertojocobi@gmail.com?")).toBe(true);
		expect(href).toContain(
			`subject=${encodeURIComponent("[Soporte TalachaStats] Liga Casablanca — Reglamento de la liga")}`,
		);
	});

	it("el cuerpo incluye organización, usuario, rol, pantalla y fecha", () => {
		const href = buildSupportMailto(baseParams);
		const bodyParam = new URLSearchParams(href.split("?")[1]).get("body") ?? "";

		expect(bodyParam).toContain("Liga Casablanca (org-123)");
		expect(bodyParam).toContain("organizador@example.com (user-456)");
		expect(bodyParam).toContain("Rol: organizer");
		expect(bodyParam).toContain("Pantalla: /admin/leagues/liga-1/reglamento");
		expect(bodyParam).toContain(FIXED_DATE.toISOString());
	});

	it("usa 'Sin organización' cuando no hay organización (owner sin org)", () => {
		const href = buildSupportMailto({
			...baseParams,
			organizationName: null,
			organizationId: null,
		});
		const bodyParam = new URLSearchParams(href.split("?")[1]).get("body") ?? "";

		expect(href).toContain(encodeURIComponent("Sin organización"));
		expect(bodyParam).toContain("Organización: Sin organización");
	});

	it("codifica espacios como %20 y no como '+' (mailto, no form-urlencoded)", () => {
		const href = buildSupportMailto(baseParams);

		expect(href).not.toContain("+");
		expect(href).toContain("%20");
	});

	it("codifica acentos y caracteres especiales del nombre de la organización", () => {
		const href = buildSupportMailto({
			...baseParams,
			organizationName: 'Liga "Los Güeros" & Cía',
		});

		expect(href).toContain(encodeURIComponent('Liga "Los Güeros" & Cía'));
	});
});
