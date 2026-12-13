import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/entities/organization", () => ({
	getOrgPublicVenues: vi.fn(),
	findOrgContactByOrgId: vi.fn(),
}));

import { findOrgContactByOrgId, getOrgPublicVenues } from "@/entities/organization";
import type { OrgPublicVenueDto } from "@/entities/organization";
import type { OrgSiteFeatures } from "../types";
import { getOrgRentalsView } from "./get-org-rentals-view";

const venues = vi.mocked(getOrgPublicVenues);
const contact = vi.mocked(findOrgContactByOrgId);

const ALL: OrgSiteFeatures = { whatsappCta: true, services: false, venueRentals: true };
const NO_RENTALS: OrgSiteFeatures = { ...ALL, venueRentals: false };
const NO_WHATSAPP: OrgSiteFeatures = { ...ALL, whatsappCta: false };
const message = (name: string) => `Hola, ${name}`;

function venue(overrides: Partial<OrgPublicVenueDto>): OrgPublicVenueDto {
	return {
		id: "v1",
		name: "cancha uno",
		address: null,
		city: null,
		color: "#334455",
		capacity: 2,
		isRentable: true,
		pricePerHour: 600,
		amenities: ["lighting"],
		schedule: [],
		...overrides,
	};
}

describe("getOrgRentalsView", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		venues.mockResolvedValue([
			venue({}),
			venue({ id: "v2", name: "cancha dos", isRentable: false }),
		]);
		contact.mockResolvedValue({ whatsapp: "526641234567" } as never);
	});

	it("sin el módulo no consulta nada", async () => {
		expect(await getOrgRentalsView("o1", NO_RENTALS, message)).toEqual([]);
		expect(venues).not.toHaveBeenCalled();
		expect(contact).not.toHaveBeenCalled();
	});

	it("solo devuelve canchas rentables, pidiendo las columnas de renta", async () => {
		const result = await getOrgRentalsView("o1", ALL, message);
		expect(venues).toHaveBeenCalledWith("o1", { includeRental: true });
		expect(result.map((v) => v.name)).toEqual(["Cancha Uno"]);
		expect(result[0].rental?.whatsappHref).toContain("https://wa.me/526641234567");
	});

	it("sin el módulo de WhatsApp lista las canchas pero NO lee el contacto", async () => {
		const [card] = await getOrgRentalsView("o1", NO_WHATSAPP, message);
		expect(card.rental?.whatsappHref).toBeNull();
		expect(contact).not.toHaveBeenCalled();
	});

	it("sin canchas rentables devuelve lista vacía", async () => {
		venues.mockResolvedValue([venue({ isRentable: false })]);
		expect(await getOrgRentalsView("o1", ALL, message)).toEqual([]);
	});
});
