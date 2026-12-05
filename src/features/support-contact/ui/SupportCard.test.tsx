// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import { SupportCard } from "./SupportCard";
import type { SupportView } from "../types";

vi.mock("@/shared/lib/notify", () => ({
	notify: { success: vi.fn(), error: vi.fn() },
}));

const view: SupportView = {
	email: "adalbertojocobi@gmail.com",
	mailtoHref: "mailto:adalbertojocobi@gmail.com?subject=hola&body=mundo",
	initialTopic: "reglamento",
	fromPath: "/admin/leagues/l1/reglamento",
	topicOptions: [
		{ value: "general", label: "Duda general" },
		{ value: "reglamento", label: "Reglamento de la liga" },
	],
	responseTime: "Respondemos en menos de 24 horas hábiles.",
	checklist: ["Qué liga y jornada", "Qué intentabas hacer"],
};

function renderCard() {
	const { wrapper } = createQueryWrapper();
	return render(<SupportCard view={view} />, { wrapper });
}

describe("SupportCard", () => {
	it("muestra el formulario con el tema inicial seleccionado", () => {
		renderCard();

		expect(screen.getByRole("combobox")).toHaveValue("reglamento");
		expect(screen.getByRole("button", { name: /Enviar mensaje/i })).toBeInTheDocument();
	});

	it("muestra el checklist y el tiempo de respuesta", () => {
		renderCard();

		for (const item of view.checklist) {
			expect(screen.getByText(item)).toBeInTheDocument();
		}
		expect(screen.getByText(view.responseTime)).toBeInTheDocument();
	});

	it("ofrece el correo como respaldo con su mailto", () => {
		renderCard();

		const link = screen.getByRole("link", { name: view.email });
		expect(link).toHaveAttribute("href", view.mailtoHref);
	});
});
