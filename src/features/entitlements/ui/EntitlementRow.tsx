"use client";

import { useState } from "react";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import type { EntitlementAdminItem } from "../lib/map-entitlement-admin-view";
import type { EntitlementFormBody } from "../model/useEntitlementMutations";
import { EntitlementGrantForm } from "./EntitlementGrantForm";
import { SOURCE_LABEL, STATUS_BADGE } from "./entitlement-status";

type Dialog = "form" | "remove" | "revoke" | null;

type Props = {
	item: EntitlementAdminItem;
	busy: boolean;
	onSave: (featureKey: string, body: EntitlementFormBody) => Promise<boolean>;
	onRemove: (featureKey: string) => Promise<boolean>;
};

function metaLine(item: EntitlementAdminItem): string {
	const parts = [item.source ? SOURCE_LABEL[item.source] : null, item.endsAtLabel, item.note];
	return parts.filter(Boolean).join(" · ");
}

export function EntitlementRow({ item, busy, onSave, onRemove }: Props) {
	const [dialog, setDialog] = useState<Dialog>(null);
	const badge = STATUS_BADGE[item.status];
	const meta = metaLine(item);

	async function confirm(action: () => Promise<boolean>) {
		if (await action()) setDialog(null);
	}

	function revoke() {
		return onSave(item.featureKey, {
			effect: "revoke",
			source: item.source ?? "manual",
			endsAt: null,
			note: item.note,
		});
	}

	return (
		<li className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<p className="text-sm font-semibold text-ink">{item.label}</p>
					<p className="text-xs text-ink-3">{item.description}</p>
				</div>
				<Badge tone={badge.tone}>{badge.label}</Badge>
			</div>

			{meta && <p className="text-xs text-ink-2">{meta}</p>}
			{item.missingDependencies.length > 0 && (
				<p className="text-xs text-amber-300">Requiere: {item.missingDependencies.join(", ")}</p>
			)}

			<div className="flex flex-wrap gap-2">
				<Button size="sm" disabled={busy} onClick={() => setDialog("form")}>
					{item.hasRow ? "Editar" : "Conceder"}
				</Button>
				{item.hasRow && (
					<Button size="sm" variant="danger" disabled={busy} onClick={() => setDialog("remove")}>
						Quitar
					</Button>
				)}
				{item.effect === "grant" && (
					<Button
						size="sm"
						variant="ghost"
						disabled={busy}
						onClick={() => setDialog("revoke")}
						title="Sirve para excepciones sobre paquetes"
					>
						Revocar
					</Button>
				)}
			</div>

			{dialog === "form" && (
				<EntitlementGrantForm
					item={item}
					loading={busy}
					onClose={() => setDialog(null)}
					onSubmit={(body) => confirm(() => onSave(item.featureKey, body))}
				/>
			)}
			{dialog === "remove" && (
				<ConfirmDialog
					title={`Quitar ${item.label}`}
					description="La liga deja de ver este módulo. Sus datos no se borran."
					confirmLabel="Quitar"
					loading={busy}
					onClose={() => setDialog(null)}
					onConfirm={() => confirm(() => onRemove(item.featureKey))}
				/>
			)}
			{dialog === "revoke" && (
				<ConfirmDialog
					title={`Revocar ${item.label}`}
					description="Revocar sirve para quitar algo que un paquete sí incluye (excepciones). Hoy tiene el mismo efecto visible que quitar."
					confirmLabel="Revocar"
					loading={busy}
					onClose={() => setDialog(null)}
					onConfirm={() => confirm(revoke)}
				/>
			)}
		</li>
	);
}
