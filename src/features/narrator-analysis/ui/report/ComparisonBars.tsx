import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import type { CompareRowView } from "../../types";

type Props = { rows: CompareRowView[]; myName: string; rivalName: string };

function Bar({ width, tone }: { width: number; tone: string }) {
	return (
		<div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
			<div className={`h-full rounded-full ${tone}`} style={{ width: `${width}%` }} />
		</div>
	);
}

export function ComparisonBars({ rows, myName, rivalName }: Props) {
	const t = useTranslations("analysis.league.technical");
	return (
		<section aria-labelledby="compare-title" className="space-y-3">
			<h2
				id="compare-title"
				className="font-display text-[22px] font-extrabold uppercase leading-none"
			>
				{t("compareTitle")}
			</h2>
			<Card className="space-y-4 p-4">
				<div className="flex justify-between text-xs font-bold">
					<span className="truncate text-blue">{myName}</span>
					<span className="truncate text-rose">{rivalName}</span>
				</div>
				{rows.map((row) => (
					<div key={row.id} className="space-y-1.5">
						<div className="flex items-baseline justify-between text-sm">
							<span className="font-bold text-blue">{row.mine}</span>
							<span className="text-ink-3">{t(`compare.${row.id}`)}</span>
							<span className="font-bold text-rose">{row.rival}</span>
						</div>
						<div className="flex gap-1">
							<Bar width={row.mineWidth} tone="bg-blue" />
							<Bar width={row.rivalWidth} tone="bg-rose" />
						</div>
					</div>
				))}
			</Card>
		</section>
	);
}
