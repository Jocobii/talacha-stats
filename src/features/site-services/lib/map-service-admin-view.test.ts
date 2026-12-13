import { describe, expect, it } from "vitest";
import type { SiteService } from "@/db/schema";
import { MAX_SITE_SERVICES } from "../constants";
import { mapServiceAdminView } from "./map-service-admin-view";

function row(patch: Partial<SiteService> = {}): SiteService {
	return {
		id: "s1",
		organizationId: "o1",
		title: "Escuelita",
		description: null,
		icon: "graduation",
		priceLabel: "$300/mes",
		sortOrder: 1,
		isActive: true,
		createdAt: new Date("2026-12-12T00:00:00Z"),
		updatedAt: new Date("2026-12-12T00:00:00Z"),
		...patch,
	};
}

describe("mapServiceAdminView", () => {
	it("sin servicios: lista vacía y se puede agregar", () => {
		expect(mapServiceAdminView([])).toEqual({ items: [], limit: MAX_SITE_SERVICES, canAdd: true });
	});

	it("arma el formulario de edición con cadenas vacías en lugar de null", () => {
		const [item] = mapServiceAdminView([row()]).items;
		expect(item.iconLabel).toBe("Escuelita / clínica");
		expect(item.form).toEqual({
			title: "Escuelita",
			description: "",
			icon: "graduation",
			priceLabel: "$300/mes",
			isActive: true,
		});
	});

	it("ícono desconocido en DB cae al ícono por defecto", () => {
		expect(mapServiceAdminView([row({ icon: "rocket" })]).items[0].icon).toBe("star");
	});

	it("en el límite ya no se puede agregar", () => {
		const rows = Array.from({ length: MAX_SITE_SERVICES }, (_, i) => row({ id: `s${i}` }));
		expect(mapServiceAdminView(rows).canAdd).toBe(false);
	});
});
