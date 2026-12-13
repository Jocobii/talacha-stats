import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import type { FactView } from "../../types";
import { messageId } from "../../lib/checklist";
import { CheckableItem } from "./CheckableItem";
import { RichMessage } from "./RichMessage";

export function FunFactsCard({ facts }: { facts: FactView[] }) {
	const t = useTranslations("analysis.league.facts");
	return (
		<Card className="space-y-3.5 p-4">
			<h3 className="text-xs font-bold uppercase tracking-[0.1em] text-brand-ink">{t("title")}</h3>
			{facts.map((fact) => (
				<CheckableItem key={messageId(fact.message)} id={messageId(fact.message)}>
					<div className="flex gap-3">
						<span className="min-w-12 font-display text-3xl font-extrabold text-brand-ink">
							{fact.value}
						</span>
						<p className="text-base leading-snug text-ink-2">
							<RichMessage message={fact.message} />
						</p>
					</div>
				</CheckableItem>
			))}
		</Card>
	);
}
