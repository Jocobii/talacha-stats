"use client";

import { useMutation } from "@tanstack/react-query";
import type { PasswordResetCompletedResponse } from "@/entities/user";
import { apiFetch } from "@/shared/api/client";
import { notify } from "@/shared/lib/notify";
import { RESET_PASSWORD_API_URL } from "../constants";
import type { ResetPasswordInput } from "./password-recovery-form-schema";

/** Guarda la nueva contraseña (el token va en cookie httpOnly). Feedback obligatorio (§7.2b). */
export function useResetPassword() {
	return useMutation<PasswordResetCompletedResponse, Error, ResetPasswordInput>({
		mutationFn: async (input) => {
			const res = await apiFetch<PasswordResetCompletedResponse>(RESET_PASSWORD_API_URL, {
				method: "POST",
				body: input,
			});
			if (!res.ok) throw new Error(res.error);
			return res.data;
		},
		onSuccess: () => {
			notify.success("Contraseña actualizada. Cerramos tu sesión en otros dispositivos.");
		},
		onError: (error) => {
			notify.error(error.message || "No se pudo cambiar la contraseña");
		},
	});
}
