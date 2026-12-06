import { Typography } from "@/shared/ui";
import type { RulesView } from "../../types";
import type { RulesPageLabels } from "./rules-page-types";

/** Sistema de puntos: victoria/empate/derrota=0 (§10.2). */
export function RulesPointsSection({
	raw,
	labels,
}: {
	raw: RulesView["raw"];
	labels: RulesPageLabels["points"];
}) {
	const rows = [
		{ key: "win", label: labels.win, value: raw.pointsWin },
		{ key: "draw", label: labels.draw, value: raw.pointsDraw },
		{ key: "loss", label: labels.loss, value: 0 },
	];

	return (
		<section id="puntos" className="flex flex-col gap-3">
			<Typography variant="h3">{labels.title}</Typography>
			<div className="grid grid-cols-3 gap-3">
				{rows.map((row) => (
					<div key={row.key} className="bg-surface border border-line rounded-xl p-4 text-center">
						<Typography variant="stat" size="sm" tone="brand">
							{row.value}
						</Typography>
						<Typography variant="caption" tone="ink-2">
							{row.label} · {labels.ptsSuffix}
						</Typography>
					</div>
				))}
			</div>
		</section>
	);
}
