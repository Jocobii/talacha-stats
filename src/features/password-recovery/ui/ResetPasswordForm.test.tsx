// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import * as apiClient from "@/shared/api/client";
import { ResetPasswordForm } from "./ResetPasswordForm";

vi.mock("@/shared/api/client");
const mockedApiFetch = vi.mocked(apiClient.apiFetch);
vi.mock("@/shared/lib/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

function renderForm() {
	const { wrapper } = createQueryWrapper();
	render(<ResetPasswordForm />, { wrapper });
	return {
		password: screen.getByPlaceholderText(/Mínimo 8/i),
		confirm: screen.getByPlaceholderText(/Repite/i),
		submit: screen.getByRole("button", { name: /Guardar y entrar/i }),
	};
}

describe("ResetPasswordForm", () => {
	beforeEach(() => vi.resetAllMocks());

	it("muestra el medidor de fuerza al escribir", () => {
		const { password } = renderForm();
		expect(screen.queryByText("Débil")).not.toBeInTheDocument();
		fireEvent.change(password, { target: { value: "abc" } });
		expect(screen.getByText("Débil")).toBeInTheDocument();
	});

	it("no envía si las contraseñas no coinciden", async () => {
		const { password, confirm, submit } = renderForm();
		fireEvent.change(password, { target: { value: "Secreta123" } });
		fireEvent.change(confirm, { target: { value: "Secreta124" } });
		fireEvent.click(submit);

		expect(await screen.findByText("Las contraseñas no coinciden")).toBeInTheDocument();
		expect(mockedApiFetch).not.toHaveBeenCalled();
	});

	it("no envía una contraseña corta", async () => {
		const { password, confirm, submit } = renderForm();
		fireEvent.change(password, { target: { value: "123" } });
		fireEvent.change(confirm, { target: { value: "123" } });
		fireEvent.click(submit);

		expect(await screen.findByText("Mínimo 8 caracteres")).toBeInTheDocument();
		expect(mockedApiFetch).not.toHaveBeenCalled();
	});

	it("guarda y entra al panel (inicio de sesión automático)", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { redirect: "/admin" } });
		const { password, confirm, submit } = renderForm();
		fireEvent.change(password, { target: { value: "Secreta123" } });
		fireEvent.change(confirm, { target: { value: "Secreta123" } });
		fireEvent.click(submit);

		await waitFor(() => expect(replace).toHaveBeenCalledWith("/admin"));
		expect(mockedApiFetch).toHaveBeenCalledWith("/api/auth/reset-password", {
			method: "POST",
			body: { password: "Secreta123" },
		});
	});

	it("si el enlace venció, no navega", async () => {
		mockedApiFetch.mockResolvedValue({ ok: false, error: "El enlace ya no es válido" });
		const { password, confirm, submit } = renderForm();
		fireEvent.change(password, { target: { value: "Secreta123" } });
		fireEvent.change(confirm, { target: { value: "Secreta123" } });
		fireEvent.click(submit);

		await waitFor(() => expect(mockedApiFetch).toHaveBeenCalled());
		expect(replace).not.toHaveBeenCalled();
	});

	it("el botón del ojo alterna la visibilidad", () => {
		const { password } = renderForm();
		expect(password).toHaveAttribute("type", "password");
		fireEvent.click(screen.getAllByRole("button", { name: /Mostrar contraseña/i })[0]);
		expect(password).toHaveAttribute("type", "text");
	});
});
