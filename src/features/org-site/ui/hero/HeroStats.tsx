import { Typography } from "@/shared/ui";
import type { OrgHeroView } from "../../types";
import type { OrgHeroLabels } from "./OrgHero";

function StatCell({ value, label }: { value: number; label: string }) {
	return (
		// Móvil: celda sin caja (la caja es el panel). Escritorio: tarjeta propia.
		<div className="org-stat-cell flex flex-col gap-1 sm:gap-1.5 lg:rounded-[14px] lg:px-5 lg:py-[18px]">
			<Typography variant="stat" size="tile">
				{value.toLocaleString("es-MX")}
			</Typography>
			<Typography variant="caption" tone="ink-2" className="text-[11px] sm:text-[13px]">
				{label}
			</Typography>
		</div>
	);
}

/** Cifras del hero. Móvil: UN panel (goles + fila de 4). Escritorio: tarjeta de
 * goles ancha + 4 tarjetas en 2×2 (mockup "Home — escritorio"). */
export function HeroStats({ view, labels }: { view: OrgHeroView; labels: OrgHeroLabels }) {
	if (view.isEmpty) {
		return (
			<div className="rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-6 text-center">
				<Typography variant="h4">{labels.emptyTitle}</Typography>
				<Typography variant="bodySm" tone="ink-2" className="mt-1">
					{labels.emptyBody}
				</Typography>
			</div>
		);
	}

	return (
		<div className="grid gap-2.5 lg:grid-cols-2">
			<div className="org-stat-panel mt-2 rounded-[14px] p-4 lg:contents">
				<div className="org-stat-cell flex items-end gap-2.5 lg:col-span-2 lg:gap-3.5 lg:rounded-2xl lg:px-6 lg:py-[22px]">
					<Typography variant="stat" size="xl" tone="primary">
						{view.counts.seasonGoals.toLocaleString("es-MX")}
					</Typography>
					<Typography
						variant="caption"
						tone="ink-2"
						className="max-w-[88px] pb-1.5 text-[13px] leading-[1.3] sm:pb-3 sm:text-[15px] sm:leading-[1.35]"
					>
						{labels.seasonGoals}
					</Typography>
				</div>
				<div className="mt-3.5 grid grid-cols-4 gap-2 border-t border-line pt-3.5 lg:contents">
					<StatCell value={view.counts.activeLeagues} label={labels.activeLeagues} />
					<StatCell value={view.counts.teams} label={labels.teams} />
					<StatCell value={view.counts.players} label={labels.players} />
					<StatCell value={view.counts.venues} label={labels.venues} />
				</div>
			</div>
		</div>
	);
}
