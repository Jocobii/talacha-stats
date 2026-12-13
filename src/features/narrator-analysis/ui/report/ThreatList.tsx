import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { cn } from "@/shared/lib/cn";
import type { DangerLevel, RivalThreatView } from "../../types";

const DANGER_STYLE: Record<DangerLevel, string> = {
	ALTO: "border-rose text-rose",
	MEDIO: "border-amber-400 text-amber-400",
	BAJO: "border-line text-ink-3",
};

export function ThreatList({ threats }: { threats: RivalThreatView[] }) {
	const t = useTranslations("analysis.league.technical");
	return (
		<section aria-labelledby="threats-title" className="space-y-3">
			<h2
				id="threats-title"
				className="font-display text-[22px] font-extrabold uppercase leading-none"
			>
				{t("threatsTitle")}
			</h2>
			{threats.map((p) => (
				<Card key={p.name} className="space-y-1 p-3.5">
					<div className="flex items-center justify-between gap-2">
						<p className="truncate font-bold">{p.name}</p>
						<span
							className={cn(
								"shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold",
								DANGER_STYLE[p.danger],
							)}
						>
							{t(`danger.${p.danger}`)}
						</span>
					</div>
					<p className="text-sm text-ink-2">
						{t("threatMeta", { goals: p.goals, perMatch: p.perMatch, pct: p.sharePct })}
					</p>
				</Card>
			))}
		</section>
	);
}
