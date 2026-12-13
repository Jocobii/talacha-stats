// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/shared/i18n/messages/es/analysis.json";
import { ReportTabs } from "./ReportTabs";

vi.mock("@/shared/i18n/navigation", () => ({
	Link: ({
		href,
		children,
		scroll: _scroll,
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

function setup(tab: "narrador" | "tecnico", me: "a" | "b" = "a") {
	return render(
		<NextIntlClientProvider locale="es" messages={{ analysis: messages }}>
			<ReportTabs
				basePath="/liga/analisis"
				teamA="A1"
				teamB="B2"
				params={{ tab, me, editing: false }}
			/>
		</NextIntlClientProvider>,
	);
}

describe("ReportTabs", () => {
	it("marca la pestaña activa con aria-current", () => {
		setup("narrador");
		expect(screen.getByRole("link", { name: "Narrador" })).toHaveAttribute("aria-current", "page");
		expect(screen.getByRole("link", { name: "Cuerpo técnico" })).not.toHaveAttribute(
			"aria-current",
		);
	});
	it("los enlaces conservan equipos y perspectiva", () => {
		setup("tecnico", "b");
		expect(screen.getByRole("link", { name: "Cuerpo técnico" })).toHaveAttribute(
			"href",
			"/liga/analisis?a=A1&b=B2&vista=tecnico&yo=b",
		);
	});
});
