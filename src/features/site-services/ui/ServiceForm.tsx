"use client";

/**
 * features/site-services/ui/ServiceForm.tsx
 * Formulario de un servicio (alta o edición). Sin react-hook-form (AGENTS.md §11):
 * estado local + el mismo Zod que usa el servidor para mostrar errores.
 */

import { useState, type FormEvent } from "react";
import { collectZodFieldErrors } from "@/shared/lib/zod-field-errors";
import { Button } from "@/shared/ui/Button";
import { Field } from "@/shared/ui/Field";
import { Input } from "@/shared/ui/Input";
import { SERVICE_LIMITS } from "../constants";
import { ServiceFormSchema } from "../model/service-schema";
import type { ServiceFieldErrors, ServiceFieldName, ServiceFormValues } from "../types";
import { ServiceIconPicker } from "./ServiceIconPicker";

type Props = {
	initial: ServiceFormValues;
	submitLabel: string;
	pending: boolean;
	onSubmit: (values: ServiceFormValues) => Promise<boolean>;
	onCancel: () => void;
};

export function ServiceForm({ initial, submitLabel, pending, onSubmit, onCancel }: Props) {
	const [values, setValues] = useState<ServiceFormValues>(initial);
	const [errors, setErrors] = useState<ServiceFieldErrors>({});

	function setField<Name extends ServiceFieldName>(name: Name, value: ServiceFormValues[Name]) {
		setValues((previous) => ({ ...previous, [name]: value }));
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault();
		const parsed = ServiceFormSchema.safeParse(values);
		if (!parsed.success) {
			setErrors(collectZodFieldErrors<ServiceFieldName>(parsed.error));
			return;
		}
		setErrors({});
		if (await onSubmit(values)) onCancel();
	}

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-4">
			<Field label="Nombre del servicio" required error={errors.title}>
				<Input
					value={values.title}
					placeholder="Ej. Escuelita infantil"
					onChange={(event) => setField("title", event.target.value)}
				/>
			</Field>
			<Field
				label="Descripción"
				hint={`Opcional. Máximo ${SERVICE_LIMITS.description} caracteres.`}
				error={errors.description}
			>
				<textarea
					value={values.description}
					rows={3}
					onChange={(event) => setField("description", event.target.value)}
					className="w-full rounded-md bg-surface-2 border border-line px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition"
				/>
			</Field>
			<Field
				label="Precio o leyenda"
				hint="Opcional. Ej. “Desde $300/mes”."
				error={errors.priceLabel}
			>
				<Input
					value={values.priceLabel}
					onChange={(event) => setField("priceLabel", event.target.value)}
				/>
			</Field>
			<div className="flex flex-col gap-1.5">
				<span className="text-[13px] font-medium text-ink">Ícono</span>
				<ServiceIconPicker value={values.icon} onChange={(icon) => setField("icon", icon)} />
				{errors.icon && <span className="text-xs text-red-400">{errors.icon}</span>}
			</div>
			<label className="flex items-center gap-2 text-sm text-ink">
				<input
					type="checkbox"
					checked={values.isActive}
					onChange={(event) => setField("isActive", event.target.checked)}
				/>
				Visible en el sitio público
			</label>
			<div className="flex justify-end gap-2">
				<Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>
					Cancelar
				</Button>
				<Button type="submit" variant="primary" loading={pending}>
					{submitLabel}
				</Button>
			</div>
		</form>
	);
}
