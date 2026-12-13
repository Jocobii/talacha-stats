"use client";

/**
 * features/organization-contact/ui/OrgContactPanel.tsx
 * Formulario de contacto público de la organización (admin del hub).
 * Lógica en useOrgContactForm; aquí solo se pinta (§7.3).
 */

import type { FormEvent } from "react";
import { Clock, Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Card } from "@/shared/ui/Card";
import { Field } from "@/shared/ui/Field";
import { SaveButton } from "@/shared/ui/SaveButton";
import { CONTACT_LIMITS } from "../constants";
import { useOrgContactForm } from "../model/useOrgContactForm";
import type { OrgContactFormValues } from "../types";
import { ContactTextField } from "./ContactTextField";

type Props = { organizationId: string; initial: OrgContactFormValues };

export function OrgContactPanel({ organizationId, initial }: Props) {
	const { values, errors, status, serverError, setField, submit } = useOrgContactForm(
		organizationId,
		initial,
	);
	const shared = { values, errors, onChange: setField };

	function handleSubmit(event: FormEvent) {
		event.preventDefault();
		void submit();
	}

	return (
		<Card className="p-6">
			<form onSubmit={handleSubmit} className="flex flex-col gap-5">
				<div className="grid gap-4 sm:grid-cols-2">
					<ContactTextField
						{...shared}
						name="whatsapp"
						label="WhatsApp"
						icon={MessageCircle}
						placeholder="664 123 4567"
						hint="Aquí te escriben para inscribirse o rentar. 10 dígitos."
					/>
					<ContactTextField
						{...shared}
						name="phone"
						label="Teléfono"
						icon={Phone}
						placeholder="664 123 4567"
					/>
					<ContactTextField
						{...shared}
						name="email"
						label="Correo"
						icon={Mail}
						placeholder="liga@correo.com"
					/>
					<ContactTextField
						{...shared}
						name="businessHours"
						label="Horario de atención"
						icon={Clock}
						placeholder="Lun–Vie 9:00–21:00"
					/>
				</div>

				<div className="grid gap-4 sm:grid-cols-2">
					<ContactTextField
						{...shared}
						name="facebookUrl"
						label="Facebook"
						icon={Globe}
						placeholder="https://facebook.com/tu.liga"
					/>
					<ContactTextField
						{...shared}
						name="instagramUrl"
						label="Instagram"
						icon={Globe}
						placeholder="https://instagram.com/tu.liga"
					/>
					<ContactTextField
						{...shared}
						name="tiktokUrl"
						label="TikTok"
						icon={Globe}
						placeholder="https://tiktok.com/@tu.liga"
					/>
					<ContactTextField
						{...shared}
						name="mapsUrl"
						label="Cómo llegar (Google Maps)"
						icon={MapPin}
						placeholder="https://maps.app.goo.gl/…"
					/>
				</div>

				<Field
					label="Sobre la liga"
					hint={`Una o dos frases para la página pública. Máximo ${CONTACT_LIMITS.about} caracteres.`}
					error={errors.about}
				>
					<textarea
						value={values.about}
						onChange={(event) => setField("about", event.target.value)}
						rows={3}
						className="w-full rounded-md bg-surface-2 border border-line px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition"
					/>
				</Field>

				<div className="pt-5 border-t border-line flex justify-end">
					<SaveButton
						type="submit"
						variant="primary"
						status={status}
						errorMessage={serverError}
						label="Guardar contacto"
					/>
				</div>
			</form>
		</Card>
	);
}
