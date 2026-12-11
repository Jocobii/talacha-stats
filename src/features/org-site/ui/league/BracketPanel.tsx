/**
 * features/org-site/ui/league/BracketPanel.tsx
 *
 * Pestaña "Liguilla" (mockup B1/B2) con el bracket REAL de la liga. La
 * "Proyección" del mockup (bracket calculado con la tabla actual) sigue
 * fuera de alcance — decisión #3, §14 del plan: la pestaña solo aparece
 * cuando existe un bracket. Móvil: rondas apiladas; escritorio: columnas.
 */

import { useTranslations } from "next-intl";
import { TeamShield } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { BracketRoundView, BracketSlotView, BracketView } from "../../league-page-types";

const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.14em]";
const ROW = "flex h-[42px] items-center gap-2.5 px-3 lg:h-11";

function TeamRow({ team, winnerId }: { team: BracketSlotView["home"]; winnerId: string | null }) {
	const t = useTranslations("org.leaguePage.bracket");
	if (!team) return <div className={cn(ROW, "text-[13px] text-[#777]")}>{t("tbd")}</div>;
	const lost = winnerId !== null && winnerId !== team.id;
	return (
		<div className={ROW}>
			<TeamShield teamId={team.id} name={team.name} color={team.color} size="mini" />
			<span
				className={cn(
					"flex-1 truncate text-sm font-semibold",
					lost ? "text-[#8a8a8a]" : "text-ink",
				)}
			>
				{team.name}
			</span>
		</div>
	);
}

function SlotCard({ slot, highlight }: { slot: BracketSlotView; highlight?: boolean }) {
	const t = useTranslations("org.leaguePage.bracket");
	return (
		<div
			className={cn(
				"overflow-hidden rounded-[14px] border",
				highlight ? "border-skin-accent/50 bg-skin-accent/[0.06]" : "border-line bg-surface",
			)}
		>
			<div className="border-b border-surface-2">
				<TeamRow team={slot.home} winnerId={slot.winnerId} />
			</div>
			{slot.isBye ? (
				<div className={cn(ROW, "gap-2 text-[13px] text-[#777]")}>
					<span className="inline-flex h-5 items-center rounded-full border border-line bg-surface-2 px-2.5 text-[10px] font-bold tracking-[0.08em] text-brand">
						{t("bye")}
					</span>
					{t("byeNote")}
				</div>
			) : (
				<TeamRow team={slot.away} winnerId={slot.winnerId} />
			)}
		</div>
	);
}

function RoundColumn({ round, third }: { round: BracketRoundView; third: BracketSlotView | null }) {
	const t = useTranslations("org.leaguePage.bracket");
	const isFinal = round.labelKey === "final";
	return (
		<div className={cn("flex flex-col gap-3", isFinal ? "lg:justify-center" : "lg:justify-around")}>
			<span className={cn(EYEBROW, isFinal ? "text-skin-accent" : "text-ink-2")}>
				{t(round.labelKey)}
			</span>
			{round.slots.map((slot) => (
				<SlotCard key={slot.id} slot={slot} highlight={isFinal} />
			))}
			{isFinal && third && (
				<>
					<span className={cn(EYEBROW, "mt-1.5 text-ink-2 lg:mt-3")}>{t("thirdPlace")}</span>
					<SlotCard slot={third} />
				</>
			)}
		</div>
	);
}

function BracketBlock({ bracket, showName }: { bracket: BracketView; showName: boolean }) {
	return (
		<div className="flex flex-col gap-3 lg:gap-4">
			{showName && <span className={cn(EYEBROW, "text-ink")}>{bracket.zoneName}</span>}
			<div
				className="flex flex-col gap-4 lg:grid lg:gap-6 lg:overflow-x-auto"
				style={{ gridTemplateColumns: `repeat(${bracket.rounds.length}, minmax(200px, 1fr))` }}
			>
				{bracket.rounds.map((round) => (
					<RoundColumn key={round.round} round={round} third={bracket.thirdPlace} />
				))}
			</div>
		</div>
	);
}

export function BracketPanel({ brackets }: { brackets: BracketView[] }) {
	return (
		<div className="flex flex-col gap-8">
			{brackets.map((b) => (
				<BracketBlock key={b.id} bracket={b} showName={brackets.length > 1} />
			))}
		</div>
	);
}
