"use client";

/**
 * features/site-services/ui/OrgServicesPanel.tsx
 * Catálogo de servicios de la org (admin del hub). El dato llega del servidor ya
 * mapeado (ServiceAdminView); aquí solo se edita y se pide el refresco.
 */

import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { Card } from "@/shared/ui/Card";
import { useServiceMutations } from "../model/useServiceMutations";
import { EMPTY_SERVICE_FORM } from "../lib/map-service-admin-view";
import type { ServiceAdminView } from "../types";
import { ServiceForm } from "./ServiceForm";
import { ServiceRow } from "./ServiceRow";

type Props = { organizationId: string; view: ServiceAdminView };

/** null = nada abierto · "new" = alta · id = editando ese servicio. */
type Editing = string | "new" | null;

export function OrgServicesPanel({ organizationId, view }: Props) {
	const [editing, setEditing] = useState<Editing>(null);
	const { pending, create, update, remove } = useServiceMutations(organizationId);
	const close = () => setEditing(null);

	return (
		<Card className="p-6">
			<div className="mb-4 flex items-center justify-between gap-3">
				<p className="text-sm text-ink-2">
					{view.items.length} de {view.limit} servicios
				</p>
				{view.canAdd && editing === null && (
					<Button variant="primary" size="sm" onClick={() => setEditing("new")}>
						Nuevo servicio
					</Button>
				)}
			</div>

			{editing === "new" && (
				<div className="mb-4 rounded-lg border border-line p-4">
					<ServiceForm
						initial={EMPTY_SERVICE_FORM}
						submitLabel="Crear servicio"
						pending={pending}
						onSubmit={create}
						onCancel={close}
					/>
				</div>
			)}

			{view.items.length === 0 && editing !== "new" ? (
				<p className="text-sm text-ink-3">
					Aún no tienes servicios. Agrega escuelita, torneos, arbitraje, tienda… lo que ofrezcas.
				</p>
			) : (
				<ul className="flex flex-col gap-2">
					{view.items.map((item) =>
						editing === item.id ? (
							<li key={item.id} className="rounded-lg border border-line p-4">
								<ServiceForm
									initial={item.form}
									submitLabel="Guardar cambios"
									pending={pending}
									onSubmit={(values) => update(item.id, values)}
									onCancel={close}
								/>
							</li>
						) : (
							<ServiceRow
								key={item.id}
								item={item}
								pending={pending}
								onEdit={() => setEditing(item.id)}
								onToggleActive={() =>
									void update(item.id, { ...item.form, isActive: !item.isActive })
								}
								onRemove={() => void remove(item.id)}
							/>
						),
					)}
				</ul>
			)}
		</Card>
	);
}
