"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { Field } from "@/shared/ui/Field";
import { Input } from "@/shared/ui/Input";
import { Modal } from "@/shared/ui/Modal";
import { Select } from "@/shared/ui/Select";
import type { EntitlementFormBody } from "../model/useEntitlementMutations";
import type { EntitlementAdminItem } from "../lib/map-entitlement-admin-view";
import { SOURCE_LABEL } from "./entitlement-status";

type Props = {
	item: EntitlementAdminItem;
	loading: boolean;
	onSubmit: (body: EntitlementFormBody) => void;
	onClose: () => void;
};

/** "2027-01-31" → fin de ese día (hora local del navegador del owner). */
function dateToEndsAt(date: string): string | null {
	return date ? new Date(`${date}T23:59:59`).toISOString() : null;
}

export function EntitlementGrantForm({ item, loading, onSubmit, onClose }: Props) {
	const [source, setSource] = useState<EntitlementFormBody["source"]>(item.source ?? "pilot");
	const [endsAtDate, setEndsAtDate] = useState(item.endsAtDate ?? "");
	const [note, setNote] = useState(item.note ?? "");

	function handleSubmit() {
		onSubmit({
			effect: item.effect ?? "grant",
			source,
			endsAt: dateToEndsAt(endsAtDate),
			note: note.trim() || null,
		});
	}

	return (
		<Modal onClose={onClose} title={item.label} size="sm">
			<div className="flex flex-col gap-4 p-6">
				<Field label="Origen">
					<Select
						value={source}
						onChange={(e) => setSource(e.target.value as EntitlementFormBody["source"])}
					>
						{(Object.keys(SOURCE_LABEL) as (keyof typeof SOURCE_LABEL)[]).map((key) => (
							<option key={key} value={key}>
								{SOURCE_LABEL[key]}
							</option>
						))}
					</Select>
				</Field>
				<Field label="Vence el" hint="Déjalo vacío para que no venza.">
					<Input type="date" value={endsAtDate} onChange={(e) => setEndsAtDate(e.target.value)} />
				</Field>
				<Field label="Nota" hint="Ej. Piloto acordado en reunión.">
					<Input value={note} maxLength={280} onChange={(e) => setNote(e.target.value)} />
				</Field>
				<div className="flex justify-end gap-2">
					<Button variant="ghost" onClick={onClose} disabled={loading}>
						Cancelar
					</Button>
					<Button onClick={handleSubmit} loading={loading}>
						Guardar
					</Button>
				</div>
			</div>
		</Modal>
	);
}
