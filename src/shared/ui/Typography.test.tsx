// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Typography } from "./Typography";

describe("Typography", () => {
	it("variant body (default) renderiza <p> con text-base y tone ink", () => {
		render(<Typography>Hola</Typography>);
		const el = screen.getByText("Hola");
		expect(el.tagName).toBe("P");
		expect(el.className).toContain("text-base");
		expect(el.className).toContain("text-ink");
	});

	it("variant display renderiza <h1> con font-display y font-black", () => {
		render(<Typography variant="display">Título</Typography>);
		const el = screen.getByText("Título");
		expect(el.tagName).toBe("H1");
		expect(el.className).toContain("font-display");
		expect(el.className).toContain("font-black");
	});

	it("variant h3 renderiza <h3> con font-bold", () => {
		render(<Typography variant="h3">Sub</Typography>);
		const el = screen.getByText("Sub");
		expect(el.tagName).toBe("H3");
		expect(el.className).toContain("font-bold");
	});

	it("variant caption renderiza <span> con text-xs", () => {
		render(<Typography variant="caption">Nota</Typography>);
		const el = screen.getByText("Nota");
		expect(el.tagName).toBe("SPAN");
		expect(el.className).toContain("text-xs");
	});

	it("weight explícito sobreescribe el default del variant", () => {
		render(
			<Typography variant="display" weight="bold">
				Título
			</Typography>,
		);
		expect(screen.getByText("Título").className).toContain("font-bold");
	});

	it("as sobreescribe el tag sin perder las clases del variant", () => {
		render(
			<Typography variant="h2" as="div">
				Título
			</Typography>,
		);
		const el = screen.getByText("Título");
		expect(el.tagName).toBe("DIV");
		expect(el.className).toContain("font-black");
	});

	it("aplica tone y truncate", () => {
		render(
			<Typography tone="danger" truncate>
				Error
			</Typography>,
		);
		const el = screen.getByText("Error");
		expect(el.className).toContain("text-red-400");
		expect(el.className).toContain("truncate");
	});

	it("no emite style inline", () => {
		render(<Typography>Hola</Typography>);
		expect(screen.getByText("Hola").getAttribute("style")).toBeNull();
	});

	it("variant eyebrow renderiza <span> uppercase tracking ancho", () => {
		render(<Typography variant="eyebrow">Liga Martes · J5</Typography>);
		const el = screen.getByText("Liga Martes · J5");
		expect(el.tagName).toBe("SPAN");
		expect(el.className).toContain("uppercase");
		expect(el.className).toContain("tracking-[0.14em]");
	});

	it("variant stat sin size usa el default md", () => {
		render(<Typography variant="stat">42</Typography>);
		expect(screen.getByText("42").className).toContain("sm:text-[40px]");
	});

	it("variant stat con size xl usa la escala xl", () => {
		render(
			<Typography variant="stat" size="xl">
				120
			</Typography>,
		);
		expect(screen.getByText("120").className).toContain("sm:text-[116px]");
	});

	it("variant siteTitle con size hero usa el tamaño responsive de hero", () => {
		render(
			<Typography variant="siteTitle" size="hero">
				Liga Martes
			</Typography>,
		);
		const el = screen.getByText("Liga Martes");
		expect(el.className).toContain("text-[64px]");
		expect(el.className).toContain("sm:text-[104px]");
	});

	it("clamp=2 agrega line-clamp-2", () => {
		render(<Typography clamp={2}>Texto largo</Typography>);
		expect(screen.getByText("Texto largo").className).toContain("line-clamp-2");
	});
});
