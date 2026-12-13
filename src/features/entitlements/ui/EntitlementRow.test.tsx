// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { EntitlementAdminItem } from "../lib/map-entitlement-admin-view";
import { EntitlementRow } from "./EntitlementRow";

function item(overrides: Partial<EntitlementAdminItem> = {}): EntitlementAdminItem {
	return {
		featureKey: "site.services",
		label: "Catálogo de servicios",
		description: "desc",
		category: "sitio",
		status: "off",
		source: null,
		effect: null,
		endsAtLabel: null,
		endsAtDate: null,
		note: null,
		missingDependencies: [],
		hasRow: false,
		...overrides,
	};
}

const noop = vi.fn().mockResolvedValue(true);

describe("EntitlementRow", () => {
	it("sin fila muestra Conceder y no Editar/Quitar", () => {
		render(<EntitlementRow item={item()} busy={false} onSave={noop} onRemove={noop} />);
		expect(screen.getByRole("button", { name: "Conceder" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Editar" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Quitar" })).toBeNull();
	});

	it("con fila muestra Editar y Quitar", () => {
		const row = item({ hasRow: true, effect: "grant", status: "active", source: "pilot" });
		render(<EntitlementRow item={row} busy={false} onSave={noop} onRemove={noop} />);
		expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Quitar" })).toBeInTheDocument();
		expect(screen.getByText("Activo")).toBeInTheDocument();
	});

	it("muestra 'Requiere: …' si faltan dependencias", () => {
		const row = item({
			hasRow: true,
			status: "blocked",
			missingDependencies: ["WhatsApp y contacto en el sitio"],
		});
		render(<EntitlementRow item={row} busy={false} onSave={noop} onRemove={noop} />);
		expect(screen.getByText(/Requiere: WhatsApp y contacto en el sitio/)).toBeInTheDocument();
	});

	it("Quitar pide confirmación y llama onRemove con la key", () => {
		const onRemove = vi.fn().mockResolvedValue(true);
		const row = item({ hasRow: true, effect: "grant", status: "active" });
		render(<EntitlementRow item={row} busy={false} onSave={noop} onRemove={onRemove} />);
		fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
		expect(screen.getByText(/Sus datos no se borran/)).toBeInTheDocument();
		fireEvent.click(screen.getAllByRole("button", { name: "Quitar" }).at(-1) as HTMLElement);
		expect(onRemove).toHaveBeenCalledWith("site.services");
	});
});
