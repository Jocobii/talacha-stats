import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import type { TechnicalTabView } from "../../types";
import { ComparisonBars } from "./ComparisonBars";
import { KeysCard } from "./KeysCard";
import { PerspectiveToggle } from "./PerspectiveToggle";
import { RivalForm } from "./RivalForm";
import { StakeTiles } from "./StakeTiles";
import { ThreatList } from "./ThreatList";

type Props = { view: TechnicalTabView; basePath: string; teamA: string; teamB: string };

function RivalHeader({ view }: { view: TechnicalTabView }) {
	const t = useTranslations("analysis.league.technical");
	const { rival } = view;
	const rec = rival.record;
	return (
		<Card className="p-4">
			<p className="text-xs uppercase tracking-[0.1em] text-ink-3">{t("rival")}</p>
			<p className="truncate font-display text-3xl font-extrabold uppercase text-rose">
				{rival.name}
			</p>
			<p className="text-sm text-ink-2">
				{rival.position !== null && `${t("position", { pos: rival.position })} · `}
				{t("record", { w: rec.wins, d: rec.draws, l: rec.losses })}
			</p>
		</Card>
	);
}

export function TechnicalTab({ view, basePath, teamA, teamB }: Props) {
	const names =
		view.me.side === "a"
			? { a: view.me.name, b: view.rival.name }
			: { a: view.rival.name, b: view.me.name };
	return (
		<div className="space-y-5">
			<PerspectiveToggle
				basePath={basePath}
				teamA={teamA}
				teamB={teamB}
				names={names}
				me={view.me.side}
			/>
			<RivalHeader view={view} />
			{view.keys.length > 0 && <KeysCard keys={view.keys} />}
			<ComparisonBars rows={view.compare} myName={view.me.name} rivalName={view.rival.name} />
			<RivalForm form={view.form} lastDuel={view.lastDuel} firstDuel={view.firstDuel} />
			{view.threats.length > 0 && <ThreatList threats={view.threats} />}
			<StakeTiles stakes={view.stakes} />
		</div>
	);
}
