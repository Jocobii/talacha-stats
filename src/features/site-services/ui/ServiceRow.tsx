"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { ServiceIcon } from "@/shared/site-services/ServiceIcon";
import type { ServiceAdminItem } from "../types";

type Props = {
	item: ServiceAdminItem;
	pending: boolean;
	onEdit: () => void;
	onToggleActive: () => void;
	onRemove: () => void;
};

export function ServiceRow({ item, pending, onEdit, onToggleActive, onRemove }: Props) {
	const [confirming, setConfirming] = useState(false);

	return (
		<li className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-2 p-3">
			<span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface text-brand-ink">
				<ServiceIcon id={item.icon} size={20} />
			</span>
			<div className="min-w-0 flex-1">
				<p className="truncate text-sm font-semibold text-ink">{item.title}</p>
				<p className="truncate text-xs text-ink-3">
					{[item.priceLabel, item.isActive ? "Visible" : "Pausado"].filter(Boolean).join(" · ")}
				</p>
			</div>
			{confirming ? (
				<div className="flex items-center gap-2">
					<span className="text-xs text-ink-2">¿Eliminar?</span>
					<Button size="sm" variant="primary" disabled={pending} onClick={onRemove}>
						Sí, eliminar
					</Button>
					<Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
						No
					</Button>
				</div>
			) : (
				<div className="flex items-center gap-1.5">
					<Button size="sm" variant="ghost" disabled={pending} onClick={onToggleActive}>
						{item.isActive ? "Pausar" : "Activar"}
					</Button>
					<Button size="sm" variant="ghost" disabled={pending} onClick={onEdit}>
						Editar
					</Button>
					<Button size="sm" variant="ghost" disabled={pending} onClick={() => setConfirming(true)}>
						Eliminar
					</Button>
				</div>
			)}
		</li>
	);
}
