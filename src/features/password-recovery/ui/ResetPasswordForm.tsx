"use client";

import { LockKeyhole, ShieldCheck } from "lucide-react";
import { Button, Field, Stack } from "@/shared/ui";
import { PASSWORD_MIN_LENGTH } from "../constants";
import { mapPasswordStrength } from "../lib/map-password-strength";
import { useResetPasswordForm } from "../model/useResetPasswordForm";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";
import { RecoveryHeading } from "./RecoveryHeading";

/** /reset-password: nueva contraseña + confirmación. Al guardar entra directo al panel. */
export function ResetPasswordForm() {
	const { form, onValid, mutation } = useResetPasswordForm();
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors },
	} = form;
	const strength = mapPasswordStrength(watch("password") ?? "");

	return (
		<Stack gap="lg">
			<RecoveryHeading icon={LockKeyhole} title="Crea tu nueva contraseña">
				Al guardarla entrarás al panel y cerraremos tu sesión en los demás dispositivos.
			</RecoveryHeading>

			<form onSubmit={handleSubmit(onValid)} noValidate>
				<Stack gap="md">
					<Field label="Nueva contraseña" error={errors.password?.message}>
						<PasswordInput
							placeholder={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres`}
							autoComplete="new-password"
							autoFocus
							{...register("password")}
						/>
					</Field>
					<PasswordStrengthMeter strength={strength} />
					<Field label="Confirmar contraseña" error={errors.confirmPassword?.message}>
						<PasswordInput
							placeholder="Repite la contraseña"
							autoComplete="new-password"
							{...register("confirmPassword")}
						/>
					</Field>
					<Button
						type="submit"
						size="lg"
						icon={ShieldCheck}
						loading={mutation.isPending}
						className="w-full"
					>
						Guardar y entrar
					</Button>
				</Stack>
			</form>
		</Stack>
	);
}
