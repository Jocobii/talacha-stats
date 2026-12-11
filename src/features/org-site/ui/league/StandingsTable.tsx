/**
 * features/org-site/ui/league/StandingsTable.tsx
 *
 * Tabla de posiciones (mockup B1/B2). Dos tablas con la misma data porque
 * el orden de columnas cambia: móvil prioriza PJ/DG/Pts y fija # + Equipo al
 * desplazar (sticky); escritorio usa el orden clásico Pos…DG/Pts. La barra
 * de color de zona va por `style` (color dinámico de la zona).
 */

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { TeamShield } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { StandingsRowView } from "../../league-page-types";
import { ZONE_SWATCH } from "../../constants";

type StatKey =
	"played" | "goalDiff" | "points" | "wins" | "draws" | "losses" | "goalsFor" | "goalsAgainst";

const MOBILE_STATS: StatKey[] = [
	"played",
	"goalDiff",
	"points",
	"wins",
	"draws",
	"losses",
	"goalsFor",
	"goalsAgainst",
];
const DESKTOP_STATS: StatKey[] = [
	"played",
	"wins",
	"draws",
	"losses",
	"goalsFor",
	"goalsAgainst",
	"goalDiff",
	"points",
];

const TH =
	"border-b border-line px-1.5 pb-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-2 lg:px-2 lg:pb-3 lg:text-[11px]";
const TD =
	"h-12 border-b border-surface-2 px-1.5 text-center tabular-nums text-[#d4d4d4] lg:h-[54px] lg:px-2";
const NUM = "font-display font-extrabold leading-[0.9] tabular-nums text-ink";

function zoneShadow(row: StandingsRowView, px: number) {
	const color = row.zoneColor ? (ZONE_SWATCH[row.zoneColor] ?? ZONE_SWATCH.green) : "transparent";
	return { boxShadow: `inset ${px}px 0 0 ${color}` };
}

function statCell(row: StandingsRowView, key: StatKey): ReactNode {
	if (key === "points") return <span className={cn(NUM, "text-xl lg:text-2xl")}>{row.points}</span>;
	if (key === "goalDiff") return row.goalDiff > 0 ? `+${row.goalDiff}` : String(row.goalDiff);
	return row[key];
}

function TeamCell({ row }: { row: StandingsRowView }) {
	return (
		<span className="flex items-center gap-2 lg:gap-3">
			<TeamShield teamId={row.team.id} name={row.team.name} color={row.team.color} size="row" />
			<span className="truncate font-semibold text-ink lg:max-w-[260px]">{row.team.name}</span>
		</span>
	);
}

function Header({ stats, mobile }: { stats: StatKey[]; mobile: boolean }) {
	const t = useTranslations("org.leaguePage.table");
	const sticky = mobile ? "sticky z-[1] bg-surface" : "";
	return (
		<thead>
			<tr>
				<th className={cn(TH, sticky, "left-0 w-6 lg:w-[52px]")}>{mobile ? "#" : t("pos")}</th>
				<th className={cn(TH, sticky, "left-9 text-left")}>{t("team")}</th>
				{stats.map((k) => (
					<th key={k} className={cn(TH, k === "points" && "text-ink")}>
						{t(k)}
					</th>
				))}
			</tr>
		</thead>
	);
}

function Row({ row, stats, mobile }: { row: StandingsRowView; stats: StatKey[]; mobile: boolean }) {
	const sticky = mobile ? "sticky z-[1] bg-surface" : "";
	return (
		<tr className={cn(!mobile && row.position === 1 && "bg-brand/[0.06]")}>
			<td className={cn(TD, sticky, "left-0")} style={zoneShadow(row, mobile ? 3 : 4)}>
				<span className={cn(NUM, "text-[17px] lg:text-xl")}>{row.position}</span>
			</td>
			<td
				className={cn(
					TD,
					sticky,
					"left-9 text-left",
					mobile && "w-[150px] max-w-[150px] shadow-[6px_0_8px_-6px_rgba(0,0,0,0.8)]",
				)}
			>
				<TeamCell row={row} />
			</td>
			{stats.map((k) => (
				<td
					key={k}
					className={cn(TD, !mobile && k === "goalDiff" && row.goalDiff <= 0 && "text-ink-2")}
				>
					{statCell(row, k)}
				</td>
			))}
		</tr>
	);
}

function Table({
	rows,
	caption,
	mobile,
}: {
	rows: StandingsRowView[];
	caption: string;
	mobile: boolean;
}) {
	const stats = mobile ? MOBILE_STATS : DESKTOP_STATS;
	return (
		<table
			className={cn(
				"w-full border-separate border-spacing-0 text-[13px] lg:text-sm",
				mobile && "min-w-[560px]",
			)}
		>
			<caption className="sr-only">{caption}</caption>
			<Header stats={stats} mobile={mobile} />
			<tbody>
				{rows.map((row) => (
					<Row key={row.team.id} row={row} stats={stats} mobile={mobile} />
				))}
			</tbody>
		</table>
	);
}

/** `footer` (leyenda de zonas) va dentro de la tarjeta solo en escritorio. */
export function StandingsTable({
	rows,
	caption,
	footer,
}: {
	rows: StandingsRowView[];
	caption: string;
	footer?: ReactNode;
}) {
	return (
		<div className="overflow-x-auto rounded-[14px] border border-line bg-surface pt-3.5 lg:px-2 lg:pb-2 lg:pt-5">
			<div className="lg:hidden">
				<Table rows={rows} caption={caption} mobile />
			</div>
			<div className="hidden lg:block">
				<Table rows={rows} caption={caption} mobile={false} />
				{footer}
			</div>
		</div>
	);
}
