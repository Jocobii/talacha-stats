import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { cn } from "@/shared/lib/cn";
import type { MessageView, StakeRowView } from "../../types";
import { RichMessage } from "./RichMessage";
import { StakeOutcomeText } from "./StakeOutcomeText";

type Props = { rows: StakeRowView[]; messages: MessageView[] };

export function StakesTable({ rows, messages }: Props) {
	const t = useTranslations("analysis.league.stakes");
	const sideTone = (side: "a" | "b") => (side === "a" ? "text-blue" : "text-rose");
	return (
		<Card className="space-y-3 p-4">
			<h3 className="text-xs font-bold uppercase tracking-[0.1em] text-amber-400">{t("title")}</h3>
			<div className="overflow-x-auto">
				<table className="w-full text-sm">
					<thead>
						<tr className="text-left text-xs text-ink-3">
							<th scope="col" className="pb-2 font-medium">
								{t("team")}
							</th>
							<th scope="col" className="pb-2 font-medium">
								{t("win")}
							</th>
							<th scope="col" className="pb-2 font-medium">
								{t("draw")}
							</th>
							<th scope="col" className="pb-2 font-medium">
								{t("loss")}
							</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr key={row.side} className="border-t border-line">
								<th
									scope="row"
									className={cn(
										"max-w-28 py-2 pr-2 text-left font-bold leading-tight",
										sideTone(row.side),
									)}
								>
									{row.team}
								</th>
								<td className="py-2">
									<StakeOutcomeText outcome={row.win} />
								</td>
								<td className="py-2">
									<StakeOutcomeText outcome={row.draw} />
								</td>
								<td className="py-2">
									<StakeOutcomeText outcome={row.loss} />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{messages.map((m, i) => (
				<p key={`${m.key}-${i}`} className="text-base leading-snug text-ink-2">
					<RichMessage message={m} />
				</p>
			))}
		</Card>
	);
}
