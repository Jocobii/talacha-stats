import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { cn } from "@/shared/lib/cn";
import type { Side, ThreatView } from "../../types";

const SIDE_TONE: Record<Side, { text: string; bg: string }> = {
	a: { text: "text-blue", bg: "bg-blue/10" },
	b: { text: "text-rose", bg: "bg-rose/10" },
};

export function ThreatSpotlight({ threats }: { threats: ThreatView[] }) {
	const t = useTranslations("analysis.league.script");
	return (
		<Card className="space-y-2.5 p-4">
			<h3 className="text-xs font-bold uppercase tracking-[0.1em] text-rose">
				{t("groups.threats")}
			</h3>
			{threats.map((th) => (
				<div
					key={`${th.side}-${th.name}`}
					className={cn("flex items-center gap-3 rounded-xl p-2.5", SIDE_TONE[th.side].bg)}
				>
					<span
						className={cn(
							"w-11 text-center font-display text-4xl font-extrabold",
							SIDE_TONE[th.side].text,
						)}
					>
						{th.goals}
					</span>
					<div className="min-w-0 leading-snug">
						<p className="truncate font-bold">{th.name}</p>
						<p className="text-sm text-ink-3">{t("threatMeta", { perMatch: th.perMatch })}</p>
					</div>
				</div>
			))}
		</Card>
	);
}
