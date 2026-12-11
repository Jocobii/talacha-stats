import { Typography } from "@/shared/ui";
import type { RulesPageLabels } from "./rules-page-types";

/** Criterios de desempate numerados en el orden configurado por la org
 * (ya sin "name" — tiebreaker técnico interno, nunca expuesto, §14). */
export function RulesTiebreakersSection({
	criteria,
	labels,
}: {
	criteria: string[];
	labels: RulesPageLabels["tiebreakers"];
}) {
	return (
		<section id="desempate" className="flex flex-col gap-3">
			<Typography variant="h3">{labels.title}</Typography>
			<ol className="flex flex-col gap-2 list-none">
				{criteria.map((criterion, idx) => (
					<li key={criterion} className="flex items-start gap-3">
						<span className="shrink-0 w-6 h-6 rounded-full bg-brand/15 border border-brand/40 grid place-items-center font-display font-black text-xs text-brand-ink">
							{idx + 1}
						</span>
						<span className="text-sm text-ink pt-0.5">
							{labels[criterion as keyof typeof labels] ?? criterion}
						</span>
					</li>
				))}
			</ol>
		</section>
	);
}
