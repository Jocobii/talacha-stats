import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { Typography } from "@/shared/ui/Typography";
import type { EssentialsView, ReportHeaderView } from "../../types";

type Props = { essentials: EssentialsView; header: ReportHeaderView };

const BIG = "font-display font-extrabold leading-none";

/** Un lado de la probabilidad: nombre del equipo arriba y su % de ganar abajo. */
function TeamChance({
	name,
	pct,
	tone,
	align,
}: {
	name: string;
	pct: number;
	tone: string;
	align: string;
}) {
	return (
		<div className={`min-w-0 ${align}`}>
			<p
				title={name}
				className={`line-clamp-2 break-words text-xs font-bold uppercase leading-tight tracking-[0.06em] ${tone}`}
			>
				{name}
			</p>
			<div className={`${BIG} mt-1 text-[44px] ${tone}`}>{pct}%</div>
		</div>
	);
}

/** Equipo A a la izquierda, B a la derecha y el empate en medio: solo el % de ganar de cada uno. */
function Probabilities({ essentials, header }: Props) {
	const t = useTranslations("analysis.league.essentials");
	const p = essentials.probabilities;
	return (
		<div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
			<TeamChance name={header.teamA} pct={p.a} tone="text-blue" align="text-left" />
			<div className="pb-1 text-center">
				<Typography variant="eyebrow" tone="ink-3">
					{t("draw")}
				</Typography>
				<div className={`${BIG} mt-1 text-2xl text-ink-2`}>{p.draw}%</div>
			</div>
			<TeamChance name={header.teamB} pct={p.b} tone="text-rose" align="text-right" />
		</div>
	);
}

function ProbabilityBar({ p }: { p: EssentialsView["probabilities"] }) {
	return (
		<div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
			<div className="bg-blue" style={{ width: `${p.a}%` }} />
			<div className="bg-surface-2" style={{ width: `${p.draw}%` }} />
			<div className="bg-rose" style={{ width: `${p.b}%` }} />
		</div>
	);
}

function Tiles({ essentials }: { essentials: EssentialsView }) {
	const t = useTranslations("analysis.league.essentials");
	const { prediction: pred, h2h } = essentials;
	return (
		<div className="grid grid-cols-2 gap-2">
			{pred && (
				<div className="rounded-xl bg-surface-2 p-3">
					<Typography variant="eyebrow" tone="ink-3">
						{t("likelyScore")}
					</Typography>
					<div className={`${BIG} text-[34px]`}>
						<span className="text-blue">{pred.scoreA}</span>
						<span className="text-ink-3"> – </span>
						<span className="text-rose">{pred.scoreB}</span>
					</div>
					<Typography variant="caption" tone="warn">
						{t(`total.${pred.totalLabel}`)}
						{pred.bothScore ? ` · ${t("bothScore")}` : ""}
					</Typography>
				</div>
			)}
			<div className="rounded-xl bg-surface-2 p-3">
				<Typography variant="eyebrow" tone="ink-3">
					{t("h2h")}
				</Typography>
				<div className={`${BIG} text-[34px]`}>{`${h2h.aWins}-${h2h.draws}-${h2h.bWins}`}</div>
				<Typography variant="caption" tone="ink-2">
					{h2h.last ? t("lastDuel", { a: h2h.last.a, b: h2h.last.b }) : t("noDuel")}
				</Typography>
			</div>
		</div>
	);
}

export function EssentialsCard({ essentials, header }: Props) {
	const t = useTranslations("analysis.league.essentials");
	return (
		<Card className="space-y-3.5 p-4">
			<Probabilities essentials={essentials} header={header} />
			<ProbabilityBar p={essentials.probabilities} />
			{essentials.lowData && (
				<Typography variant="caption" tone="warn" role="note">
					{t("lowData")}
				</Typography>
			)}
			<Tiles essentials={essentials} />
		</Card>
	);
}
