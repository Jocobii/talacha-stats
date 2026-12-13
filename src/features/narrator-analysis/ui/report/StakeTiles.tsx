import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import type { TechnicalTabView } from "../../types";
import { StakeOutcomeText } from "./StakeOutcomeText";

const SCENARIOS = ["win", "draw", "loss"] as const;

export function StakeTiles({ stakes }: { stakes: TechnicalTabView["stakes"] }) {
	const t = useTranslations("analysis.league.technical");
	return (
		<section aria-labelledby="stakes-title" className="space-y-3">
			<h2
				id="stakes-title"
				className="font-display text-[22px] font-extrabold uppercase leading-none"
			>
				{t("stakesTitle")}
			</h2>
			<div className="grid grid-cols-3 gap-2">
				{SCENARIOS.map((s) => (
					<Card key={s} className="p-3 text-center">
						<p className="text-[11px] uppercase tracking-[0.08em] text-ink-3">
							{t(`scenario.${s}`)}
						</p>
						<p className="mt-1 text-sm font-bold leading-snug">
							<StakeOutcomeText outcome={stakes[s]} />
						</p>
					</Card>
				))}
			</div>
		</section>
	);
}
