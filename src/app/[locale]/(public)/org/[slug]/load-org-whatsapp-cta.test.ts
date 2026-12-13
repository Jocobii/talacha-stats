import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/entities/organization", () => ({ findOrgContactByOrgId: vi.fn() }));

import { findOrgContactByOrgId } from "@/entities/organization";
import type { OrgSiteFeatures } from "@/features/org-site/types";
import { loadOrgWhatsappCta } from "./load-org-whatsapp-cta";

const contactMock = vi.mocked(findOrgContactByOrgId);
const ON: OrgSiteFeatures = { whatsappCta: true, services: false, venueRentals: false };
const OFF: OrgSiteFeatures = { ...ON, whatsappCta: false };

describe("loadOrgWhatsappCta", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		contactMock.mockResolvedValue({ whatsapp: "526641234567" } as never);
	});

	it("sin el módulo → null y NO consulta el contacto", async () => {
		expect(await loadOrgWhatsappCta("org-1", OFF, "Hola")).toBeNull();
		expect(contactMock).not.toHaveBeenCalled();
	});

	it("con módulo y número → link de WhatsApp", async () => {
		expect(await loadOrgWhatsappCta("org-1", ON, "Hola")).toEqual({
			href: "https://wa.me/526641234567?text=Hola",
		});
	});

	it("con módulo pero sin contacto capturado → null", async () => {
		contactMock.mockResolvedValue(null);
		expect(await loadOrgWhatsappCta("org-1", ON, "Hola")).toBeNull();
	});
});
