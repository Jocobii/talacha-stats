// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import * as apiClient from "@/shared/api/client";
import { ForgotPasswordFlow } from "./ForgotPasswordFlow";

vi.mock("@/shared/api/client");
const mockedApiFetch = vi.mocked(apiClient.apiFetch);
vi.mock("@/shared/lib/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

function renderFlow(initialEmail = "") {
	const { wrapper } = createQueryWrapper();
	return render(<ForgotPasswordFlow initialEmail={initialEmail} />, { wrapper });
}

describe("ForgotPasswordFlow", () => {
	beforeEach(() => vi.resetAllMocks());

	it("prellena el correo que venía del login", () => {
		renderFlow("org@ejemplo.com");
		expect(screen.getByRole("textbox")).toHaveValue("org@ejemplo.com");
	});

	it("valida el correo antes de enviar", async () => {
		renderFlow();
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "no-es-correo" } });
		fireEvent.click(screen.getByRole("button", { name: /Enviarme el enlace/i }));

		expect(await screen.findByText(/correo válido/i)).toBeInTheDocument();
		expect(mockedApiFetch).not.toHaveBeenCalled();
	});

	it("al enviar muestra 'Revisa tu correo' con el correo y el cooldown de reenvío", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { email: "org@ejemplo.com" } });
		renderFlow();
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "Org@Ejemplo.com" } });
		fireEvent.click(screen.getByRole("button", { name: /Enviarme el enlace/i }));

		expect(await screen.findByText("Revisa tu correo")).toBeInTheDocument();
		expect(screen.getByText("org@ejemplo.com")).toBeInTheDocument();
		expect(screen.getByText(/Reenviar en/i)).toBeInTheDocument();
	});

	it("'Usar otro correo' regresa al formulario", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { email: "org@ejemplo.com" } });
		renderFlow("org@ejemplo.com");
		fireEvent.click(screen.getByRole("button", { name: /Enviarme el enlace/i }));
		fireEvent.click(await screen.findByRole("button", { name: /Usar otro correo/i }));

		await waitFor(() =>
			expect(screen.getByRole("button", { name: /Enviarme el enlace/i })).toBeInTheDocument(),
		);
	});

	it("si la API falla se queda en el formulario", async () => {
		mockedApiFetch.mockResolvedValue({ ok: false, error: "Error del servidor" });
		renderFlow("org@ejemplo.com");
		fireEvent.click(screen.getByRole("button", { name: /Enviarme el enlace/i }));

		await waitFor(() => expect(mockedApiFetch).toHaveBeenCalled());
		expect(screen.queryByText("Revisa tu correo")).not.toBeInTheDocument();
	});
});
