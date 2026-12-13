import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/entities/organization", () => ({ findOrgContactByOrgId: vi.fn() }));
vi.mock("@/entities/site-service", () => ({ listActiveSiteServices: vi.fn() }));

import { findOrgContactByOrgId } from "@/entities/organization";
import { listActiveSiteServices } from "@/entities/site-service";
import type { OrgSiteFeatures } from "../types";
import { getOrgServicesView } from "./get-org-services-view";

const contact = vi.mocked(findOrgContactByOrgId);
const list = vi.mocked(listActiveSiteServices);

const ALL: OrgSiteFeatures = { whatsappCta: true, services: true, venueRentals: false };
const NO_SERVICES: OrgSiteFeatures = { ...ALL, services: false };
const NO_WHATSAPP: OrgSiteFeatures = { ...ALL, whatsappCta: false };
const message = (title: string) => title;

const ROW = {
	id: "s1",
	organizationId: "o1",
	title: "Escuelita",
	description: null,
	icon: "graduation",
	priceLabel: null,
	sortOrder: 1,
	isActive: true,
	createdAt: new Date(),
	updatedAt: new Date(),
};

describe("getOrgServicesView", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		list.mockResolvedValue([ROW]);
		contact.mockResolvedValue({ whatsapp: "526641234567" } as never);
	});

	it("sin el módulo de servicios no consulta nada", async () => {
		expect(await getOrgServicesView("o1", NO_SERVICES, message)).toEqual([]);
		expect(list).not.toHaveBeenCalled();
		expect(contact).not.toHaveBeenCalled();
	});

	it("con ambos módulos devuelve tarjetas con botón", async () => {
		const [card] = await getOrgServicesView("o1", ALL, message);
		expect(card.whatsappHref).toContain("https://wa.me/526641234567");
	});

	it("sin el módulo de WhatsApp lista los servicios pero NO lee el contacto", async () => {
		const [card] = await getOrgServicesView("o1", NO_WHATSAPP, message);
		expect(card.whatsappHref).toBeNull();
		expect(contact).not.toHaveBeenCalled();
	});

	it("sin servicios activos devuelve lista vacía", async () => {
		list.mockResolvedValue([]);
		expect(await getOrgServicesView("o1", ALL, message)).toEqual([]);
	});
});
