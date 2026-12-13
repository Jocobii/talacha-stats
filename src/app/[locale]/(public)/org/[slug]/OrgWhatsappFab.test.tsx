// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrgWhatsappFab } from "./OrgWhatsappFab";

describe("OrgWhatsappFab", () => {
	it("es un link accesible que abre WhatsApp en pestaña nueva", () => {
		render(
			<OrgWhatsappFab href="https://wa.me/526641234567?text=Hola" label="Escribir por WhatsApp" />,
		);
		const link = screen.getByRole("link", { name: "Escribir por WhatsApp" });
		expect(link.getAttribute("href")).toBe("https://wa.me/526641234567?text=Hola");
		expect(link.getAttribute("target")).toBe("_blank");
		expect(link.getAttribute("rel")).toContain("noopener");
	});
});
