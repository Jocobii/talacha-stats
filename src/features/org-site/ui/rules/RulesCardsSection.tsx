import { Typography } from "@/shared/ui";
import { BLUE_CARD_TEMP_DURATION_MINUTES } from "@/entities/organization-config";
import type { RulesView } from "../../types";
import type { RulesPageLabels } from "./rules-page-types";

function CardRow({ dot, label, text }: { dot: string; label: string; text: string }) {
	return (
		<li className="flex items-start gap-3 bg-surface border border-line rounded-xl p-4">
			<span className={`shrink-0 w-3 h-4 rounded-sm mt-0.5 ${dot}`} />
			<div>
				<p className="text-sm font-semibold text-ink">{label}</p>
				<p className="text-[13px] text-ink-3 mt-0.5">{text}</p>
			</div>
		</li>
	);
}

/** Tarjetas: amarilla, roja y azul (con texto explicativo según
 * `blueCardMeaning` — omitida por completo si `"none"`, igual que el
 * tile corto del home, ver `map-rules.ts#buildBlueTile`). */
export function RulesCardsSection({
	raw,
	labels,
}: {
	raw: RulesView["raw"];
	labels: RulesPageLabels["cards"];
}) {
	return (
		<section id="tarjetas" className="flex flex-col gap-3">
			<Typography variant="h3">{labels.title}</Typography>
			<ul className="flex flex-col gap-3">
				<CardRow
					dot="bg-amber-400"
					label={labels.yellowLabel}
					text={labels.yellow(raw.yellowThreshold)}
				/>
				<CardRow dot="bg-rose-400" label={labels.redLabel} text={labels.red(raw.redCardMatches)} />
				{raw.blueCardMeaning !== "none" && (
					<CardRow
						dot="bg-blue-400"
						label={labels.blueLabel}
						text={
							raw.blueCardMeaning === "temp"
								? labels.blueTemp(BLUE_CARD_TEMP_DURATION_MINUTES)
								: labels.blueYellow
						}
					/>
				)}
			</ul>
		</section>
	);
}
