/**
 * features/org-site/ui/league/StandingsPanel.tsx
 *
 * Pestaña "Tabla" (mockup B1/B2): tabla + leyenda de zonas. En móvil la
 * leyenda va debajo de la tarjeta con la pista "Desliza para ver…"; en
 * escritorio va dentro de la tarjeta, en una sola fila.
 */

import { useTranslations } from "next-intl";
import { MoveHorizontal } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import type { StandingsRowView, ZoneLegendItemView } from "../../league-page-types";
import { ZONE_SWATCH } from "../../constants";
import { StandingsTable } from "./StandingsTable";

function LegendItem({ item }: { item: ZoneLegendItemView }) {
	const t = useTranslations("org.leaguePage.table");
	const range = { from: item.from, to: item.to };
	const swatch = item.color ? (ZONE_SWATCH[item.color] ?? ZONE_SWATCH.green) : null;
	const label = swatch ? t("zone", { name: item.name, ...range }) : t("unclassified", range);
	const direct = item.directRound
		? t("direct", { count: item.directSeeds, round: item.directRound })
		: null;
	return (
		<span className="flex items-center gap-2">
			<span
				className={cn("h-3 w-3 shrink-0 rounded-[3px]", !swatch && "border border-ink-3")}
				style={swatch ? { backgroundColor: swatch } : undefined}
			/>
			{direct ? `${label} · ${direct}` : label}
		</span>
	);
}

function Legend({ items, className }: { items: ZoneLegendItemView[]; className: string }) {
	if (items.length === 0) return null;
	return (
		<div className={cn("flex text-xs text-[#b5b5b5]", className)}>
			{items.map((item) => (
				<LegendItem key={item.id} item={item} />
			))}
		</div>
	);
}

export function StandingsPanel({
	rows,
	legend,
	caption,
	emptyText,
}: {
	rows: StandingsRowView[];
	legend: ZoneLegendItemView[];
	caption: string;
	emptyText: string;
}) {
	const t = useTranslations("org.leaguePage.table");
	if (rows.length === 0) {
		return (
			<p className="rounded-[14px] border border-line bg-surface p-6 text-center text-sm text-ink-2">
				{emptyText}
			</p>
		);
	}
	return (
		<div className="flex flex-col gap-3">
			<StandingsTable
				rows={rows}
				caption={caption}
				footer={<Legend items={legend} className="flex-wrap gap-5 px-3 pb-2 pt-4" />}
			/>
			<span className="flex items-center gap-1.5 text-xs text-[#777] lg:hidden">
				<MoveHorizontal size={14} strokeWidth={2} />
				{t("swipeHint")}
			</span>
			<Legend items={legend} className="flex-col gap-2 lg:hidden" />
		</div>
	);
}
