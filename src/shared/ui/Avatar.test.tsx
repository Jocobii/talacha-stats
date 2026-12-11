// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
	it("tone brand (default) renderiza iniciales con fondo de marca", () => {
		render(<Avatar initials="JD" />);
		expect(screen.getByText("JD").className).toContain("bg-brand/15");
	});

	it("tone neutral renderiza fondo neutral", () => {
		render(<Avatar initials="JD" tone="neutral" />);
		expect(screen.getByText("JD").className).toContain("bg-surface-2");
	});

	it("shape circle aplica rounded-full", () => {
		render(<Avatar initials="JD" shape="circle" />);
		expect(screen.getByText("JD").className).toContain("rounded-full");
	});

	it("shape rounded (default) aplica rounded-md", () => {
		render(<Avatar initials="JD" />);
		expect(screen.getByText("JD").className).toContain("rounded-md");
	});

	it("color dinámico va por style y calcula tinta por contraste", () => {
		render(<Avatar initials="JD" color="#101010" />);
		const el = screen.getByText("JD");
		expect(el.style.backgroundColor).toBe("rgb(16, 16, 16)");
		expect(el.style.color).toBe("rgb(247, 249, 248)");
	});

	it("con src renderiza una imagen en vez de iniciales", () => {
		render(<Avatar initials="JD" src="https://example.com/foto.jpg" name="Juan Díaz" />);
		const img = screen.getByRole("img", { name: "Juan Díaz" });
		expect(img.tagName).toBe("IMG");
		expect(img.getAttribute("src")).toBe("https://example.com/foto.jpg");
	});

	it("src null cae a iniciales", () => {
		render(<Avatar initials="JD" src={null} />);
		expect(screen.getByText("JD")).toBeInTheDocument();
	});

	it("size 2xl existe para el #1 del muro de goleo", () => {
		render(<Avatar initials="JD" size="2xl" />);
		expect(screen.getByText("JD").className).toContain("w-24");
	});
});
