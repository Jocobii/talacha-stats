import { Typography } from "@/shared/ui";
import type { RulesView } from "../../types";
import type { RulesPageLabels } from "./rules-page-types";

/** Refuerzos por partido: cifra o "sin límite" (§14 decisión — igual que el
 * tile corto del home). */
export function RulesReinforcementsSection({
	raw,
	labels,
}: {
	raw: RulesView["raw"];
	labels: RulesPageLabels["reinforcements"];
}) {
	const text =
		raw.reinforcementLimit != null ? labels.limited(raw.reinforcementLimit) : labels.unlimited;

	return (
		<section id="refuerzos" className="flex flex-col gap-3">
			<Typography variant="h3">{labels.title}</Typography>
			<p className="text-sm text-ink-3">{text}</p>
		</section>
	);
}
