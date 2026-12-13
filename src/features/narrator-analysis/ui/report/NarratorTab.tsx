import { useTranslations } from "next-intl";
import type { NarratorTabView, ReportHeaderView } from "../../types";
import { ChecklistBar } from "./ChecklistBar";
import { ChecklistProvider } from "./ChecklistProvider";
import { EssentialsCard } from "./EssentialsCard";
import { FunFactsCard } from "./FunFactsCard";
import { ScriptGroupCard } from "./ScriptGroupCard";
import { StakesTable } from "./StakesTable";
import { ThreatSpotlight } from "./ThreatSpotlight";

type Props = { view: NarratorTabView; header: ReportHeaderView; storageKey: string };

/** Frases que se pueden tachar: guion (todos los grupos) + datos curiosos. */
function countCheckable(view: NarratorTabView): number {
	return view.groups.reduce((sum, g) => sum + g.items.length, 0) + view.facts.length;
}

export function NarratorTab({ view, header, storageKey }: Props) {
	const t = useTranslations("analysis.league.script");
	return (
		<ChecklistProvider storageKey={storageKey} total={countCheckable(view)}>
			<div className="space-y-4">
				<EssentialsCard essentials={view.essentials} header={header} />
				<h2 className="font-display text-[26px] font-extrabold uppercase leading-none">
					{t("title")}
				</h2>
				<ChecklistBar />
				{view.groups.map((group) => (
					<ScriptGroupCard key={group.id} group={group} />
				))}
				{view.threats.length > 0 && <ThreatSpotlight threats={view.threats} />}
				<StakesTable rows={view.stakes.rows} messages={view.stakes.messages} />
				{view.facts.length > 0 && <FunFactsCard facts={view.facts} />}
			</div>
		</ChecklistProvider>
	);
}
