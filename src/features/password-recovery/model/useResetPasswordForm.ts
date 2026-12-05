"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	ResetPasswordFormSchema,
	type ResetPasswordFormValues,
} from "./password-recovery-form-schema";
import { useResetPassword } from "./useResetPassword";

/** Formulario de nueva contraseña. Al guardar, el server ya dejó la sesión iniciada. */
export function useResetPasswordForm() {
	const router = useRouter();
	const mutation = useResetPassword();
	const form = useForm<ResetPasswordFormValues>({
		resolver: zodResolver(ResetPasswordFormSchema),
		mode: "onBlur",
		defaultValues: { password: "", confirmPassword: "" },
	});

	function onValid({ password }: ResetPasswordFormValues) {
		mutation.mutate({ password }, { onSuccess: (data) => router.replace(data.redirect) });
	}

	return { form, onValid, mutation };
}
