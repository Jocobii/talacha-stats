// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MatchupSelector } from "./MatchupSelector";
import type { TeamOption } from "../../types";
import type { SelectorLabels } from "./types";

vi.mock("@/shared/i18n/navigation", () => ({
	Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

const LABELS: SelectorLabels = {
	teamA: "Equipo A",
	teamB: "Equipo B",
	emptySlot: "Sin elegir",
	swap: "Intercambiar",
	submit: "Ver análisis",
	hintPickA: "Elige el primero",
	hintPickB: "Elige el rival",
	hintReady: "Listo",
	searchLabel: "Buscar",
	searchPlaceholder: "Buscar…",
	noResults: "Sin resultados",
	teamsList: "Equipos",
	ptsSuffix: "pts",
};

const TEAMS: TeamOption[] = [
	{ id: "t1", name: "águilas", position: 1, points: 9, played: 3 },
	{ id: "t2", name: "tiburones", position: 2, points: 6, played: 3 },
	{ id: "t3", name: "tecos", position: 3, points: 3, played: 3 },
];

function setup(initialA = "", initialB = "") {
	return render(
		<MatchupSelector
			teams={TEAMS}
			initialA={initialA}
			initialB={initialB}
			basePath="/liga/analisis"
			labels={LABELS}
		/>,
	);
}

describe("MatchupSelector", () => {
	it("sin selección: CTA deshabilitado y pista del primer equipo", () => {
		setup();
		expect(screen.queryByRole("link", { name: "Ver análisis" })).toBeNull();
		expect(screen.getByText("Elige el primero")).toBeInTheDocument();
	});

	it("dos toques habilitan el enlace con a y b", () => {
		setup();
		fireEvent.click(screen.getByRole("button", { name: /Águilas/ }));
		expect(screen.getByText("Elige el rival")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: /Tiburones/ }));
		expect(screen.getByRole("link", { name: "Ver análisis" })).toHaveAttribute(
			"href",
			"/liga/analisis?a=t1&b=t2",
		);
	});

	it("tocar de nuevo un equipo elegido lo quita", () => {
		setup("t1", "t2");
		fireEvent.click(screen.getByRole("button", { name: /Águilas/ }));
		expect(screen.queryByRole("link", { name: "Ver análisis" })).toBeNull();
	});

	it("intercambiar invierte A y B en el URL", () => {
		setup("t1", "t2");
		fireEvent.click(screen.getByRole("button", { name: "Intercambiar" }));
		expect(screen.getByRole("link", { name: "Ver análisis" })).toHaveAttribute(
			"href",
			"/liga/analisis?a=t2&b=t1",
		);
	});

	it("el buscador filtra sin acentos y muestra vacío", () => {
		setup();
		fireEvent.change(screen.getByLabelText("Buscar"), { target: { value: "aguilas" } });
		expect(screen.getByRole("button", { name: /Águilas/ })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: /Tiburones/ })).toBeNull();
		fireEvent.change(screen.getByLabelText("Buscar"), { target: { value: "zzz" } });
		expect(screen.getByText("Sin resultados")).toBeInTheDocument();
	});

	it("ids iniciales inválidos se ignoran", () => {
		setup("nope", "t2");
		expect(screen.queryByRole("link", { name: "Ver análisis" })).toBeNull();
	});
});
