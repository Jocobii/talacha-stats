// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/shared/i18n/messages/es/analysis.json";
import { mapNarratorTab } from "../../lib/report/map-narrator-tab";
import { analysis, player } from "../../lib/report/report-fixtures";
import type { ReportHeaderView } from "../../types";
import { NarratorTab } from "./NarratorTab";

const HEADER: ReportHeaderView = {
	teamA: "Aguilas",
	teamB: "Tecos",
	league: "Liga Uno",
	season: "2026",
	matchday: 5,
};

function setup(a = analysis()) {
	return render(
		<NextIntlClientProvider locale="es" messages={{ analysis: messages }}>
			<NarratorTab view={mapNarratorTab(a)} header={HEADER} storageKey="test-key" />
		</NextIntlClientProvider>,
	);
}

describe("NarratorTab", () => {
	it("muestra esenciales y el guion con cifras", () => {
		setup();
		expect(screen.getByText("MARCADOR PROBABLE")).toBeInTheDocument();
		expect(screen.getByText("Guion del narrador")).toBeInTheDocument();
		expect(screen.getByText(/de probabilidad/)).toBeInTheDocument();
	});
	it("oculta el marcador probable si no hay datos de predicción", () => {
		const base = analysis();
		setup({ ...base, matchPrediction: { ...base.matchPrediction, hasData: false } });
		expect(screen.queryByText("MARCADOR PROBABLE")).toBeNull();
		expect(screen.getByText("CARA A CARA")).toBeInTheDocument();
	});
	it("avisa cuando hay pocos datos", () => {
		const base = analysis();
		setup({ ...base, winProbability: { ...base.winProbability, method: "sin_datos" } });
		expect(screen.getByRole("note")).toHaveTextContent(/pocos partidos/);
	});
	it("sin amenazas ni datos curiosos no pinta esas tarjetas", () => {
		setup();
		expect(screen.queryByText("OJO CON ELLOS")).toBeNull();
		expect(screen.queryByText("DATOS CURIOSOS")).toBeNull();
	});
	it("pinta la amenaza cuando existe y '—' si falta un escenario", () => {
		setup(
			analysis({
				topScoringThreats: [player({ fullName: "Mario", goals: 13, goalsPerMatch: 3.25 })],
			}),
		);
		expect(screen.getByText("Mario")).toBeInTheDocument();
		expect(screen.getAllByText("—").length).toBeGreaterThan(0);
	});
});
