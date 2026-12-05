// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import * as apiClient from "@/shared/api/client";
import { SupportForm } from "./SupportForm";

vi.mock("@/shared/api/client");
const mockedApiFetch = vi.mocked(apiClient.apiFetch);

vi.mock("@/shared/lib/notify", () => ({
	notify: { success: vi.fn(), error: vi.fn() },
}));

const options = [
	{ value: "general" as const, label: "Duda general" },
	{ value: "cedula" as const, label: "Cédula de partido" },
];

function renderForm() {
	const { wrapper } = createQueryWrapper();
	return render(
		<SupportForm initialTopic="general" fromPath="/admin/matches/m1" topicOptions={options} />,
		{ wrapper },
	);
}

describe("SupportForm", () => {
	beforeEach(() => vi.resetAllMocks());

	it("no envía y muestra error si el mensaje es muy corto", async () => {
		renderForm();

		fireEvent.change(screen.getByRole("textbox"), { target: { value: "ayuda" } });
		fireEvent.click(screen.getByRole("button", { name: /Enviar mensaje/i }));

		expect(await screen.findByText(/mínimo 10 caracteres/i)).toBeInTheDocument();
		expect(mockedApiFetch).not.toHaveBeenCalled();
	});

	it("envía tema, mensaje y pantalla de origen, y limpia el mensaje", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { sent: true } });
		renderForm();

		fireEvent.change(screen.getByRole("combobox"), { target: { value: "cedula" } });
		fireEvent.change(screen.getByRole("textbox"), {
			target: { value: "No puedo cerrar la cédula del partido" },
		});
		fireEvent.click(screen.getByRole("button", { name: /Enviar mensaje/i }));

		await waitFor(() =>
			expect(mockedApiFetch).toHaveBeenCalledWith("/api/support", {
				method: "POST",
				body: {
					topic: "cedula",
					message: "No puedo cerrar la cédula del partido",
					fromPath: "/admin/matches/m1",
				},
			}),
		);
		await waitFor(() => expect(screen.getByRole("textbox")).toHaveValue(""));
		// El tema se conserva para un segundo mensaje.
		expect(screen.getByRole("combobox")).toHaveValue("cedula");
	});
});
