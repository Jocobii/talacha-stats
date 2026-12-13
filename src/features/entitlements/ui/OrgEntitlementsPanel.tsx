"use client";

/**
 * features/entitlements/ui/OrgEntitlementsPanel.tsx
 *
 * Sección "Módulos" de la ficha de la organización. SOLO la renderiza el
 * Server Component para el owner (la autorización real está en los endpoints).
 */

import { Section } from "@/shared/ui/Section";
import type { FeatureCategory } from "@/shared/entitlements";
import type { EntitlementAdminView } from "../lib/map-entitlement-admin-view";
import { useEntitlementMutations } from "../model/useEntitlementMutations";
import { EntitlementRow } from "./EntitlementRow";

const CATEGORY_LABEL: Record<FeatureCategory, string> = {
	gestion: "Gestión",
	contenido: "Contenido",
	sitio: "Sitio público",
};

type Props = { view: EntitlementAdminView; orgId: string };

export function OrgEntitlementsPanel({ view, orgId }: Props) {
	const { pendingKey, save, remove } = useEntitlementMutations(orgId);
	const categories = [...new Set(view.addons.map((item) => item.category))];

	return (
		<Section title="Módulos" className="mt-8">
			<p className="text-xs text-ink-3">
				Lo que concedas aquí se aplica de inmediato en la siguiente carga de página.
			</p>

			{categories.map((category) => (
				<div key={category} className="flex flex-col gap-2">
					<h3 className="text-xs font-medium uppercase tracking-wide text-ink-3">
						{CATEGORY_LABEL[category]}
					</h3>
					<ul className="flex flex-col gap-2">
						{view.addons
							.filter((item) => item.category === category)
							.map((item) => (
								<EntitlementRow
									key={item.featureKey}
									item={item}
									busy={pendingKey === item.featureKey}
									onSave={save}
									onRemove={remove}
								/>
							))}
					</ul>
				</div>
			))}

			<details className="rounded-lg border border-line bg-surface p-4">
				<summary className="cursor-pointer text-sm font-medium text-ink">Incluido siempre</summary>
				<ul className="mt-2 list-disc pl-5 text-xs text-ink-2">
					{view.coreLabels.map((label) => (
						<li key={label}>{label}</li>
					))}
				</ul>
			</details>
		</Section>
	);
}
