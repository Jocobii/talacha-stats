"use client";

import Link from "next/link";
import type { UseFormReturn } from "react-hook-form";
import { KeyRound, Send } from "lucide-react";
import { Button, Field, Input, Stack } from "@/shared/ui";
import { LOGIN_PATH, RESET_LINK_EXPIRES_LABEL } from "../constants";
import type { ForgotPasswordInput } from "../model/password-recovery-form-schema";
import { RecoveryHeading } from "./RecoveryHeading";

type ForgotPasswordFormProps = {
	form: UseFormReturn<ForgotPasswordInput>;
	onValid: (values: ForgotPasswordInput) => void;
	isPending: boolean;
};

/** Paso 1: pedir el correo. */
export function ForgotPasswordForm({ form, onValid, isPending }: ForgotPasswordFormProps) {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = form;

	return (
		<Stack gap="lg">
			<RecoveryHeading icon={KeyRound} title="¿Olvidaste tu contraseña?">
				Escribe el correo con el que entras al panel y te mandamos un enlace para crear una nueva.
				Dura {RESET_LINK_EXPIRES_LABEL}.
			</RecoveryHeading>

			<form onSubmit={handleSubmit(onValid)} noValidate>
				<Stack gap="md">
					<Field label="Correo electrónico" error={errors.email?.message}>
						<Input
							type="email"
							placeholder="organizador@ejemplo.com"
							autoComplete="email"
							autoFocus
							{...register("email")}
						/>
					</Field>
					<Button type="submit" size="lg" icon={Send} loading={isPending} className="w-full">
						Enviarme el enlace
					</Button>
				</Stack>
			</form>

			<Link
				href={LOGIN_PATH}
				className="text-center text-[13.5px] font-semibold text-brand-ink hover:text-brand-dim"
			>
				← Volver a iniciar sesión
			</Link>
		</Stack>
	);
}
