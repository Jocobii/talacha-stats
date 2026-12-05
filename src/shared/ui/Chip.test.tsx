// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Chip } from "./Chip";

describe("Chip", () => {
	it("aplica tone neutral y size md por default", () => {
		render(<Chip>En curso</Chip>);
		const el = screen.getByText("En curso");
		expect(el.className).toContain("bg-surface-2");
		expect(el.className).toContain("h-[26px]");
	});

	it("aplica el tone pedido", () => {
		render(<Chip tone="accent">Playoffs</Chip>);
		expect(screen.getByText("Playoffs").className).toContain("bg-skin-accent/10");
	});

	it("size sm reduce la altura", () => {
		render(<Chip size="sm">J5</Chip>);
		expect(screen.getByText("J5").className).toContain("h-[22px]");
	});

	it("dot renderiza el puntito con el color del tone", () => {
		render(
			<Chip tone="rose" dot>
				Pausada
			</Chip>,
		);
		const dot = screen.getByText("Pausada").querySelector("span");
		expect(dot?.className).toContain("bg-rose-400");
	});

	it("sin dot no renderiza el puntito", () => {
		render(<Chip>Activa</Chip>);
		expect(screen.getByText("Activa").querySelector("span")).toBeNull();
	});

	it("className externo se combina con las clases del tone", () => {
		render(
			<Chip tone="neutral" className="uppercase">
				Info
			</Chip>,
		);
		expect(screen.getByText("Info").className).toContain("uppercase");
	});
});
