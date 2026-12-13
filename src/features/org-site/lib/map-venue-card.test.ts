import { describe, expect, it } from "vitest";
import { mapVenueCard } from "./map-venue-card";
import type { OrgPublicVenueDto } from "@/entities/organization";
import type { VenueRentalContext } from "./map-venue-rental";

function buildVenue(overrides: Partial<OrgPublicVenueDto> = {}): OrgPublicVenueDto {
	return {
		id: "v1",
		name: "cancha central",
		address: "Blvd. Insurgentes 123",
		city: "Tijuana",
		color: "#334455",
		capacity: 200,
		isRentable: false,
		pricePerHour: null,
		amenities: [],
		schedule: [],
		...overrides,
	};
}

describe("mapVenueCard", () => {
	it("agrupa ventanas del mismo (liga, día) en un solo label unido por ' · '", () => {
		const venue = buildVenue({
			schedule: [
				{
					leagueId: "l1",
					leagueName: "varonil libre",
					leagueSlug: "varonil-libre",
					dayOfWeek: "martes",
					startTime: "19:40",
					endTime: "22:10",
				},
				{
					leagueId: "l1",
					leagueName: "varonil libre",
					leagueSlug: "varonil-libre",
					dayOfWeek: "martes",
					startTime: "09:00",
					endTime: "11:00",
				},
			],
		});

		const view = mapVenueCard(venue);
		expect(view.schedule).toHaveLength(1);
		expect(view.schedule[0]).toEqual({
			leagueName: "Varonil Libre",
			leagueHref: "/varonil-libre",
			label: "Martes 09:00–11:00 · 19:40–22:10",
		});
	});

	it("separa en entradas distintas el mismo liga en días distintos, ordenadas lunes→domingo", () => {
		const venue = buildVenue({
			schedule: [
				{
					leagueId: "l1",
					leagueName: "liga",
					leagueSlug: "liga",
					dayOfWeek: "sabado",
					startTime: "10:00",
					endTime: "12:00",
				},
				{
					leagueId: "l1",
					leagueName: "liga",
					leagueSlug: "liga",
					dayOfWeek: "lunes",
					startTime: "20:00",
					endTime: "22:00",
				},
			],
		});

		const view = mapVenueCard(venue);
		expect(view.schedule.map((s) => s.label)).toEqual(["Lunes 20:00–22:00", "Sábado 10:00–12:00"]);
	});

	it("conserva address/color/capacity tal cual (y titleCasea el nombre)", () => {
		const view = mapVenueCard(buildVenue());
		expect(view.name).toBe("Cancha Central");
		expect(view.address).toBe("Blvd. Insurgentes 123");
		expect(view.color).toBe("#334455");
		expect(view.capacity).toBe(200);
	});
});

describe("mapVenueCard — renta pública (F6)", () => {
	const rentals: VenueRentalContext = {
		whatsapp: "526641234567",
		messageFor: (venue) => `Quiero rentar ${venue}`,
	};
	const rentable = { isRentable: true, pricePerHour: 600, amenities: ["lighting", "parking"] };

	it("sin contexto de renta (módulo apagado) rental es null aunque la cancha sea rentable", () => {
		expect(mapVenueCard(buildVenue(rentable)).rental).toBeNull();
	});

	it("cancha no rentable → rental null", () => {
		expect(mapVenueCard(buildVenue({ isRentable: false }), rentals).rental).toBeNull();
	});

	it("rentable con precio y WhatsApp → precio, amenidades y link con el nombre de la cancha", () => {
		const { rental } = mapVenueCard(buildVenue(rentable), rentals);
		expect(rental?.priceLabel).toBe("$600");
		expect(rental?.amenities).toEqual(["lighting", "parking"]);
		expect(rental?.whatsappHref).toContain("https://wa.me/526641234567?text=");
		expect(decodeURIComponent(rental?.whatsappHref ?? "")).toContain("Cancha Central");
	});

	it("sin número → whatsappHref null (tarjeta informativa)", () => {
		const { rental } = mapVenueCard(buildVenue(rentable), { ...rentals, whatsapp: null });
		expect(rental?.whatsappHref).toBeNull();
		expect(rental?.priceLabel).toBe("$600");
	});

	it("rentable sin precio → priceLabel null (nunca $0)", () => {
		const { rental } = mapVenueCard(buildVenue({ ...rentable, pricePerHour: null }), rentals);
		expect(rental?.priceLabel).toBeNull();
	});

	it("conserva las 6 amenidades y descarta las desconocidas", () => {
		const amenities = [
			"lighting",
			"parking",
			"restrooms",
			"lockers",
			"bleachers",
			"covered",
			"jacuzzi",
		];
		const { rental } = mapVenueCard(buildVenue({ ...rentable, amenities }), rentals);
		expect(rental?.amenities).toHaveLength(6);
		expect(rental?.amenities).not.toContain("jacuzzi");
	});
});
