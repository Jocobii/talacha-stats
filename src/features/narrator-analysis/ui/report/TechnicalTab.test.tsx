// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/shared/i18n/messages/es/analysis.json";
import { mapTechnicalTab } from "../../lib/report/map-technical-tab";
import { analysis, player } from "../../lib/report/report-fixtures";
import { TechnicalTab } from "./TechnicalTab";

vi.mock("@/shared/i18n/navigation", () => ({
	Link: ({
		href,
		children,
		scroll: _s,
		...rest
	}: {
		href: string;
		children: React.ReactNode;
		scroll?: boolean;
	}) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

function setup(a = analysis(), me: "a" | "b" = "a") {
	return render(
		<NextIntlClientProvider locale="es" messages={{ analysis: messages }}>
			<TechnicalTab view={mapTechnicalTab(a, me)} basePath="/liga/analisis" teamA="A1" teamB="B2" />
		</NextIntlClientProvider>,
	);
}

describe("PerspectiveToggle (en TechnicalTab)", () => {
	it("marca mi equipo y los enlaces cambian yo", () => {
		setup(analysis(), "b");
		expect(screen.getByRole("link", { name: "Soy Tecos" })).toHaveAttribute("aria-current", "true");
		expect(screen.getByRole("link", { name: "Soy Aguilas" })).toHaveAttribute(
			"href",
			"/liga/analisis?a=A1&b=B2&vista=tecnico",
		);
	});
});

describe("TechnicalTab", () => {
	it("muestra al rival según la perspectiva", () => {
		setup(analysis(), "a");
		expect(screen.getByText("Tecos", { selector: "p" })).toBeInTheDocument();
		expect(screen.getByText(/4° en tabla/)).toBeInTheDocument();
	});
	it("oculta claves y amenazas cuando no hay", () => {
		setup();
		expect(screen.queryByText(/para ganarle/)).toBeNull();
		expect(screen.queryByText("A quién marcar")).toBeNull();
		expect(screen.getByText("Tú vs ellos")).toBeInTheDocument();
	});
	it("muestra claves y amenazas con datos", () => {
		const star = player({
			fullName: "Miguel Núñez",
			goals: 4,
			goalsPerMatch: 1.33,
			dangerRating: "ALTO",
		});
		setup(
			analysis({}, { defenseRank: 9, topScorer: star, goalsFor: 10, topScoringThreats: [star] }),
		);
		expect(screen.getByText("2 claves para ganarle")).toBeInTheDocument();
		expect(screen.getByText("Anula a Miguel Núñez")).toBeInTheDocument();
		expect(screen.getByText("Peligro alto")).toBeInTheDocument();
	});
	it("primer duelo cuando no hay historial", () => {
		setup();
		expect(screen.getByText("Primer duelo entre ustedes")).toBeInTheDocument();
	});
	it("fila de ranking oculta si falta el ranking", () => {
		setup(analysis({ attackRank: null }));
		expect(screen.queryByText("Ataque (ranking)")).toBeNull();
		expect(screen.getByText("Defensa (ranking)")).toBeInTheDocument();
	});
});
