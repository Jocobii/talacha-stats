// @vitest-environment jsdom
import { beforeEach, describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/shared/i18n/messages/es/analysis.json";
import { mapNarratorTab } from "../../lib/report/map-narrator-tab";
import { analysis } from "../../lib/report/report-fixtures";
import type { ReportHeaderView } from "../../types";
import { NarratorTab } from "./NarratorTab";

const HEADER: ReportHeaderView = {
	teamA: "Aguilas",
	teamB: "Tecos",
	league: "Liga Uno",
	season: "2026",
	matchday: 5,
};

function setup(storageKey = "k") {
	return render(
		<NextIntlClientProvider locale="es" messages={{ analysis: messages }}>
			<NarratorTab view={mapNarratorTab(analysis())} header={HEADER} storageKey={storageKey} />
		</NextIntlClientProvider>,
	);
}

beforeEach(() => window.localStorage.clear());

describe("NarratorTab · tachar lo ya dicho", () => {
	it("al inicio nada está tachado y se muestra la ayuda", () => {
		setup();
		screen
			.getAllByRole("checkbox")
			.forEach((c) => expect(c).toHaveAttribute("aria-checked", "false"));
		expect(screen.getByText(/Toca una frase/)).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Reiniciar" })).toBeNull();
	});
	it("tocar una frase la tacha y muestra el avance", () => {
		setup();
		const [first] = screen.getAllByRole("checkbox");
		fireEvent.click(first);
		expect(first).toHaveAttribute("aria-checked", "true");
		expect(screen.getByText(/1 de \d+ dichas/)).toBeInTheDocument();
	});
	it("se puede tachar con el teclado (espacio)", () => {
		setup();
		const [first] = screen.getAllByRole("checkbox");
		fireEvent.keyDown(first, { key: " " });
		expect(first).toHaveAttribute("aria-checked", "true");
	});
	it("tocarla otra vez la destacha", () => {
		setup();
		const [first] = screen.getAllByRole("checkbox");
		fireEvent.click(first);
		fireEvent.click(first);
		expect(first).toHaveAttribute("aria-checked", "false");
	});
	it("lo tachado se conserva al recargar (mismo cruce)", () => {
		const { unmount } = setup("persist");
		fireEvent.click(screen.getAllByRole("checkbox")[0]);
		unmount();
		setup("persist");
		expect(screen.getAllByRole("checkbox")[0]).toHaveAttribute("aria-checked", "true");
	});
	it("otro cruce no hereda lo tachado", () => {
		const { unmount } = setup("uno");
		fireEvent.click(screen.getAllByRole("checkbox")[0]);
		unmount();
		setup("dos");
		expect(screen.getAllByRole("checkbox")[0]).toHaveAttribute("aria-checked", "false");
	});
	it("Reiniciar destacha todo", () => {
		setup();
		fireEvent.click(screen.getAllByRole("checkbox")[0]);
		fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
		screen
			.getAllByRole("checkbox")
			.forEach((c) => expect(c).toHaveAttribute("aria-checked", "false"));
	});
	it("datos guardados corruptos no rompen la vista", () => {
		window.localStorage.setItem("roto", "{no es json");
		setup("roto");
		expect(screen.getAllByRole("checkbox")[0]).toHaveAttribute("aria-checked", "false");
	});
});

describe("NarratorTab · tarjetas de equipo plegables", () => {
	const toggle = (team: string) => screen.getByRole("button", { name: new RegExp(team) });
	it("el equipo A arranca abierto y el B cerrado", () => {
		setup();
		expect(toggle("Aguilas")).toHaveAttribute("aria-expanded", "true");
		expect(toggle("Tecos")).toHaveAttribute("aria-expanded", "false");
	});
	it("tocar el encabezado despliega y pliega la tarjeta", () => {
		setup();
		fireEvent.click(toggle("Tecos"));
		expect(toggle("Tecos")).toHaveAttribute("aria-expanded", "true");
		fireEvent.click(toggle("Aguilas"));
		expect(toggle("Aguilas")).toHaveAttribute("aria-expanded", "false");
	});
	it("muestra cuántas frases faltan y cambia a «Completo» al tachar todas", () => {
		setup();
		expect(toggle("Aguilas")).toHaveTextContent(/\d+ pendientes?/);
		const panel = document.getElementById(
			toggle("Aguilas").getAttribute("aria-controls") ?? "",
		) as HTMLElement;
		panel.querySelectorAll<HTMLElement>('[role="checkbox"]').forEach((c) => fireEvent.click(c));
		expect(toggle("Aguilas")).toHaveTextContent("Completo");
	});
	it("lo tachado en una tarjeta cerrada se conserva al abrirla", () => {
		setup();
		const b = toggle("Tecos");
		fireEvent.click(b);
		const panel = document.getElementById(b.getAttribute("aria-controls") ?? "") as HTMLElement;
		fireEvent.click(panel.querySelector('[role="checkbox"]') as HTMLElement);
		fireEvent.click(b);
		fireEvent.click(b);
		expect(panel.querySelector('[role="checkbox"]')).toHaveAttribute("aria-checked", "true");
	});
});
