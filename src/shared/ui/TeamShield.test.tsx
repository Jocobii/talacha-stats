// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TeamShield } from "./TeamShield";

describe("TeamShield", () => {
	it("usa el color del equipo cuando está presente", () => {
		render(<TeamShield teamId="t1" name="Real Otay" color="#112233" />);
		const el = screen.getByRole("img", { name: "Real Otay" });
		expect(el.style.backgroundColor).toBe("rgb(17, 34, 51)");
	});

	it("cae a teamColorFromId cuando color es null (determinístico)", () => {
		const { rerender } = render(<TeamShield teamId="abc" name="Rayos" color={null} />);
		const first = screen.getByRole("img", { name: "Rayos" }).style.backgroundColor;
		rerender(<TeamShield teamId="abc" name="Rayos" color={null} />);
		const second = screen.getByRole("img", { name: "Rayos" }).style.backgroundColor;
		expect(first).toBe(second);
	});

	it("deriva iniciales del nombre cuando no se pasan explícitas", () => {
		render(<TeamShield teamId="t2" name="Tigres del Valle" color="#000000" />);
		expect(screen.getByText("TV")).toBeInTheDocument();
	});

	it("usa initials explícitas si se pasan", () => {
		render(<TeamShield teamId="t3" name="Tigres del Valle" color="#000000" initials="XY" />);
		expect(screen.getByText("XY")).toBeInTheDocument();
	});

	it("la tinta de texto contrasta con el fondo (blanco sobre oscuro)", () => {
		render(<TeamShield teamId="t4" name="Oscuros" color="#101010" />);
		const el = screen.getByRole("img", { name: "Oscuros" });
		expect(el.style.color).toBe("rgb(247, 249, 248)");
	});

	it("la tinta de texto contrasta con el fondo (oscuro sobre claro)", () => {
		render(<TeamShield teamId="t5" name="Claros" color="#fafafa" />);
		const el = screen.getByRole("img", { name: "Claros" });
		expect(el.style.color).toBe("rgb(16, 19, 18)");
	});
});
