/**
 * features/org-site/ui/league/SuspensionsPanel.tsx
 *
 * Pestaña "Sancionados" (mockup B1/B2). Móvil: una tarjeta por jugador.
 * Escritorio: una tarjeta con encabezado y renglones (los contenedores de
 * móvil pasan a `lg:contents`). Avance: por fechas con segmentos; por
 * tiempo "Hasta {fecha}"; permanente "Indefinida".
 */

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { SuspensionView } from "../../league-page-types";
import { formatSiteDateLabel } from "../../lib/format-site-date";
import { PlayerDisc } from "./PlayerDisc";

const REASON_COLOR: Record<SuspensionView["reason"], string> = {
	redCard: "bg-rose-400",
	yellowAccumulation: "bg-amber-400",
	manual: "bg-rose-400",
};

function Progress({ s }: { s: SuspensionView }) {
	const t = useTranslations("org");
	const d = s.duration;
	if (d.kind === "permanent")
		return (
			<span className="text-xs text-ink-2">{t("league.suspensions.duration.indefinite")}</span>
		);
	if (d.kind === "time")
		return (
			<span className="text-xs text-ink-2">
				{t("league.suspensions.duration.until", { date: formatSiteDateLabel(d.endsOn) })}
			</span>
		);
	return (
		<span className="text-xs text-ink-2">
			{t("leaguePage.suspensions.served", { served: d.served, total: d.total })}
		</span>
	);
}

function Segments({ s }: { s: SuspensionView }) {
	if (s.duration.kind !== "matches") return null;
	const { served, total } = s.duration;
	return (
		<div className="flex gap-1">
			{Array.from({ length: total }, (_, i) => (
				<span
					key={i}
					className={cn(
						"h-[5px] flex-1 rounded-[3px] lg:h-1.5",
						i < served ? "bg-rose-400" : "bg-line",
					)}
				/>
			))}
		</div>
	);
}

function Row({ s }: { s: SuspensionView }) {
	const t = useTranslations("org.league.suspensions.reason");
	return (
		<div className="flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-3.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-4 lg:rounded-none lg:border-0 lg:border-b lg:border-surface-2 lg:bg-transparent lg:px-[18px] lg:py-4">
			<div className="flex items-center gap-3 lg:contents">
				<PlayerDisc
					initials={s.initials}
					color={s.team.color}
					teamId={s.team.id}
					className="h-[38px] w-[38px] text-[13px] lg:h-10 lg:w-10 lg:text-sm"
				/>
				<div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-[1_1_200px] lg:gap-[3px]">
					<span className="truncate font-semibold">{s.playerName}</span>
					<span className="truncate text-xs text-ink-2 lg:text-[13px]">{s.team.name}</span>
				</div>
			</div>
			<div className="flex items-center justify-between gap-2.5 text-xs lg:contents">
				<span className="flex items-center gap-2 text-[#d4d4d4] lg:w-[210px] lg:text-[13px]">
					<span
						className={cn(
							"h-[13px] w-[9px] shrink-0 rounded-[2px] lg:h-3.5 lg:w-2.5",
							REASON_COLOR[s.reason],
						)}
					/>
					{s.reason === "manual" && s.reasonDetail ? s.reasonDetail : t(s.reason)}
				</span>
				<span className="lg:hidden">
					<Progress s={s} />
				</span>
			</div>
			<div
				className={cn(
					"flex flex-col gap-1.5 lg:w-[190px]",
					s.duration.kind !== "matches" && "hidden lg:flex",
				)}
			>
				<span className="hidden lg:block">
					<Progress s={s} />
				</span>
				<Segments s={s} />
			</div>
		</div>
	);
}

export function SuspensionsPanel({
	items,
	nextMatchday,
}: {
	items: SuspensionView[];
	nextMatchday: number | null;
}) {
	const t = useTranslations("org.leaguePage.suspensions");
	const intro = nextMatchday ? t("introNext", { number: nextMatchday }) : t("intro");
	return (
		<div className="flex flex-col gap-2.5 lg:gap-0 lg:overflow-hidden lg:rounded-[14px] lg:border lg:border-line lg:bg-surface">
			<p className="text-[13px] text-ink-2 lg:border-b lg:border-line lg:px-[18px] lg:py-3.5">
				{intro}
			</p>
			{items.map((s) => (
				<Row key={s.id} s={s} />
			))}
		</div>
	);
}
