/**
 * features/org-site/ui/league/ScorersPanel.tsx
 *
 * Pestaña "Goleadores" (mockup B1/B2). Móvil: lista de tarjetas, el top 3
 * más grande y el #1 con borde de acento. Escritorio: podio de 3 tarjetas
 * (solo en la primera página) + lista. Datos ya paginados por el servidor.
 */

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import type { ScorerRowView } from "../../league-page-types";
import { PlayerDisc } from "./PlayerDisc";
import { ScorersSearch } from "./ScorersSearch";
import { ScorersPager } from "./ScorersPager";

const NUM = "font-display font-extrabold leading-[0.9] tabular-nums";

function Name({ row, className }: { row: ScorerRowView; className?: string }) {
	const cls = cn("truncate font-semibold text-ink no-underline hover:text-brand", className);
	return row.playerHref ? (
		<Link href={row.playerHref} className={cls}>
			{row.name}
		</Link>
	) : (
		<span className={cls}>{row.name}</span>
	);
}

function Disc({ row, className }: { row: ScorerRowView; className: string }) {
	return (
		<PlayerDisc
			initials={row.initials}
			color={row.team?.color ?? null}
			teamId={row.team?.id ?? null}
			className={className}
		/>
	);
}

function MobileCard({ row }: { row: ScorerRowView }) {
	const top = row.rank <= 3;
	return (
		<div
			className={cn(
				"flex items-center gap-3 rounded-[14px] border bg-surface",
				top ? "px-3.5 py-4" : "px-3.5 py-2.5",
				row.rank === 1 ? "border-skin-accent/55" : "border-line",
			)}
		>
			<span className={cn(NUM, "w-[26px]", top ? "text-2xl text-amber-400" : "text-lg text-ink-2")}>
				{row.rank}
			</span>
			<Disc row={row} className={cn("text-xs", top ? "h-10 w-10" : "h-8 w-8")} />
			<div className="flex min-w-0 flex-1 flex-col gap-0.5">
				<Name row={row} className="text-sm" />
				<span className="truncate text-xs text-ink-2">{row.team?.name ?? ""}</span>
			</div>
			<span className={cn(NUM, "text-brand", top ? "text-4xl" : "text-[26px]")}>{row.goals}</span>
		</div>
	);
}

function PodiumCard({ row }: { row: ScorerRowView }) {
	const first = row.rank === 1;
	return (
		<div
			className={cn(
				"flex flex-col gap-3.5 rounded-[14px] border p-[18px]",
				first ? "league-podium-first border-skin-accent/55" : "border-line bg-surface",
			)}
		>
			<div className="flex items-center justify-between">
				<span className={cn(NUM, "text-[30px] text-amber-400")}>#{row.rank}</span>
				<span className={cn(NUM, "text-[56px] text-brand")}>{row.goals}</span>
			</div>
			<div className="flex min-w-0 items-center gap-3">
				<Disc row={row} className="h-11 w-11 text-[15px]" />
				<div className="flex min-w-0 flex-col gap-[3px]">
					<Name row={row} />
					<span className="truncate text-xs text-ink-2">{row.team?.name ?? ""}</span>
				</div>
			</div>
		</div>
	);
}

function DesktopRow({ row }: { row: ScorerRowView }) {
	return (
		<div className="flex h-14 items-center gap-3.5 border-b border-surface-2 px-[18px] last:border-0">
			<span className={cn(NUM, "w-7 text-xl text-ink-2")}>{row.rank}</span>
			<Disc row={row} className="h-8 w-8 text-[11px]" />
			<Name row={row} className="flex-1" />
			<span className="w-[200px] truncate text-[13px] text-ink-2">{row.team?.name ?? ""}</span>
			<span className={cn(NUM, "w-10 text-right text-[26px] text-brand")}>{row.goals}</span>
		</div>
	);
}

function DesktopList({ rows, withPodium }: { rows: ScorerRowView[]; withPodium: boolean }) {
	const podium = withPodium ? rows.slice(0, 3) : [];
	const rest = rows.slice(podium.length);
	return (
		<div className="hidden flex-col gap-4 lg:flex">
			{podium.length > 0 && (
				<div className="grid grid-cols-3 gap-3">
					{podium.map((r) => (
						<PodiumCard key={r.rank} row={r} />
					))}
				</div>
			)}
			{rest.length > 0 && (
				<div className="overflow-hidden rounded-[14px] border border-line bg-surface">
					{rest.map((r) => (
						<DesktopRow key={r.rank} row={r} />
					))}
				</div>
			)}
		</div>
	);
}

export function ScorersPanel({
	rows,
	page,
	totalPages,
	query,
	baseHref,
	emptyText,
}: {
	rows: ScorerRowView[];
	page: number;
	totalPages: number;
	query: string;
	baseHref: string;
	emptyText: string;
}) {
	const t = useTranslations("org");
	const extra = { tab: "goleadores", ...(query ? { q: query } : {}) };
	return (
		<div className="flex flex-col gap-2.5 lg:gap-4">
			<ScorersSearch />
			{rows.length === 0 && (
				<p className="rounded-[14px] border border-line bg-surface p-6 text-center text-sm text-ink-2">
					{query ? t("scorer.noResults") : emptyText}
				</p>
			)}
			<div className="flex flex-col gap-2.5 lg:hidden">
				{rows.map((r) => (
					<MobileCard key={r.rank} row={r} />
				))}
			</div>
			<DesktopList rows={rows} withPodium={page === 1 && !query} />
			<ScorersPager page={page} totalPages={totalPages} baseHref={baseHref} extraParams={extra} />
		</div>
	);
}
