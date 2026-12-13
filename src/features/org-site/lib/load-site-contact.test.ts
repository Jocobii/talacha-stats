import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OrgSiteFeatures } from "../types";

vi.mock("server-only", () => ({}));

const findOrgContactByOrgId = vi.fn();
vi.mock("@/entities/organization", () => ({
	findOrgContactByOrgId: (id: string) => findOrgContactByOrgId(id),
}));

import { loadSiteContact } from "./load-site-contact";
import { EMPTY_SITE_CONTACT } from "./site-contact";

const FEATURES_ON: OrgSiteFeatures = { whatsappCta: true, services: false, venueRentals: false };
const FEATURES_OFF: OrgSiteFeatures = { whatsappCta: false, services: false, venueRentals: false };

const ROW = {
	whatsapp: "526641234567",
	phone: "6649998888",
	email: "hola@novofut.mx",
	about: "Ligas para todos",
	mapsUrl: "https://maps.app.goo.gl/abc",
	businessHours: "Lun a Vie",
	facebookUrl: "https://facebook.com/novofut",
	instagramUrl: "https://instagram.com/novofut",
	tiktokUrl: null,
};

describe("loadSiteContact", () => {
	beforeEach(() => findOrgContactByOrgId.mockReset());

	it("sin contacto capturado → todo null", async () => {
		findOrgContactByOrgId.mockResolvedValue(null);
		expect(await loadSiteContact("org1", FEATURES_ON)).toEqual(EMPTY_SITE_CONTACT);
	});

	it("con el módulo de WhatsApp entrega el número", async () => {
		findOrgContactByOrgId.mockResolvedValue(ROW);
		expect((await loadSiteContact("org1", FEATURES_ON)).whatsapp).toBe("526641234567");
	});

	it("sin el módulo el número no sale, pero el resto sí", async () => {
		findOrgContactByOrgId.mockResolvedValue(ROW);
		const contact = await loadSiteContact("org1", FEATURES_OFF);

		expect(contact.whatsapp).toBeNull();
		expect(contact.about).toBe("Ligas para todos");
		expect(contact.mapsUrl).toBe("https://maps.app.goo.gl/abc");
	});

	it("nunca expone teléfono ni email", async () => {
		findOrgContactByOrgId.mockResolvedValue(ROW);
		const contact = await loadSiteContact("org1", FEATURES_ON);

		expect(Object.keys(contact).sort()).toEqual(Object.keys(EMPTY_SITE_CONTACT).sort());
		expect(JSON.stringify(contact)).not.toContain("hola@novofut.mx");
		expect(JSON.stringify(contact)).not.toContain("6649998888");
	});

	it("hace una sola consulta", async () => {
		findOrgContactByOrgId.mockResolvedValue(ROW);
		await loadSiteContact("org1", FEATURES_ON);
		expect(findOrgContactByOrgId).toHaveBeenCalledTimes(1);
		expect(findOrgContactByOrgId).toHaveBeenCalledWith("org1");
	});
});
