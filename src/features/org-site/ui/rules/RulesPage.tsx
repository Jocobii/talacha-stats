/**
 * features/org-site/ui/rules/RulesPage.tsx
 *
 * Contenido de `/reglamento` (Fase 6, docs/ORG-SITE-IMPLEMENTATION-PLAN.md
 * §10.2): versión completa del reglamento en corto que ya vive en el home
 * (`OrgRulesSection`). Mismo `RulesView` (§7.3) — sin mapper nuevo, solo una
 * presentación más explicativa de los mismos datos crudos (`view.raw`),
 * repartida en un componente por sección (Puntos/Desempate/Tarjetas/
 * Refuerzos) para mantener cada archivo bajo el límite de 150 líneas.
 */

import type { ReactNode } from "react";
import { Typography } from "@/shared/ui";
import type { RulesView } from "../../types";
import type { RulesPageLabels } from "./rules-page-types";
import { RulesAnchors } from "./RulesAnchors";
import { RulesPointsSection } from "./RulesPointsSection";
import { RulesTiebreakersSection } from "./RulesTiebreakersSection";
import { RulesCardsSection } from "./RulesCardsSection";
import { RulesReinforcementsSection } from "./RulesReinforcementsSection";

export type { RulesPageLabels } from "./rules-page-types";

export function RulesPage({
	view,
	labels,
	share,
}: {
	view: RulesView;
	labels: RulesPageLabels;
	share: ReactNode;
}) {
	return (
		<div className="flex flex-col gap-7">
			<div className="flex flex-col gap-3">
				<div className="flex items-start justify-between gap-3">
					<div>
						<Typography variant="siteTitle" size="lg">
							{labels.title}
						</Typography>
						<p className="text-sm text-ink-3 mt-1">{labels.subtitle}</p>
					</div>
					{share}
				</div>
				<RulesAnchors labels={labels.anchors} />
			</div>

			<RulesPointsSection raw={view.raw} labels={labels.points} />
			<RulesTiebreakersSection criteria={view.tiebreakers} labels={labels.tiebreakers} />
			<RulesCardsSection raw={view.raw} labels={labels.cards} />
			<RulesReinforcementsSection raw={view.raw} labels={labels.reinforcements} />
		</div>
	);
}
