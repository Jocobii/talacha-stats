import { describe, expect, it } from "vitest";
import type { SiteService } from "@/db/schema";
import { mapServiceCards } from "./map-service-cards";

function row(patch: Partial<SiteService> = {}): SiteService {
	return {
		id: "s1",
		organizationId: "o1",
		title: "Escuelita",
		description: "Para niños de 6 a 12",
		icon: "graduation",
		priceLabel: "$300/mes",
		sortOrder: 1,
		isActive: true,
		createdAt: new Date("2026-12-12T00:00:00Z"),
		updatedAt: new Date("2026-12-12T00:00:00Z"),
		...patch,
	};
}

const message = (title: string) => `Info de ${title}`;

describe("mapServiceCards", () => {
	it("con número arma el link de WhatsApp con el nombre del servicio", () => {
		const [card] = mapServiceCards([row()], "526641234567", message);
		expect(card.whatsappHref).toBe("https://wa.me/526641234567?text=Info%20de%20Escuelita");
		expect(card).toMatchObject({ title: "Escuelita", priceLabel: "$300/mes", icon: "graduation" });
	});

	it("sin número (o sin módulo de WhatsApp) no hay botón", () => {
		expect(mapServiceCards([row()], null, message)[0].whatsappHref).toBeNull();
	});

	it("número con formato inválido no arma un link roto", () => {
		expect(mapServiceCards([row()], "123", message)[0].whatsappHref).toBeNull();
	});

	it("ícono desconocido cae al ícono por defecto y conserva el orden", () => {
		const cards = mapServiceCards(
			[row({ id: "a", icon: "rocket" }), row({ id: "b" })],
			null,
			message,
		);
		expect(cards.map((card) => card.id)).toEqual(["a", "b"]);
		expect(cards[0].icon).toBe("star");
	});
});
