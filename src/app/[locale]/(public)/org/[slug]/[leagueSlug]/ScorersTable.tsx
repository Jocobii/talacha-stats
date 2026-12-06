/**
 * app/(public)/org/[slug]/[leagueSlug]/ScorersTable.tsx
 *
 * Tabla de goleadores — restyle Fase 9 (docs/ORG-SITE-IMPLEMENTATION-PLAN.md
 * §15): antes usaba `AdminTable` (molde del panel admin); ahora usa los
 * primitivos del sitio público (`TeamShield`/`Typography`, mismo lenguaje
 * que `LeagueStandingsTable` de la Fase 7) y un paginador propio, más simple
 * que el de admin (solo anterior/siguiente — listas de 10, no hace falta
 * salto de página numerado). Datos sin cambios: siguen viniendo ya
 * paginados/ordenados desde `searchTopScorers` — este componente no filtra
 * ni recorta en memoria.
 *
 * Server Component puro (sin "use client"): a diferencia de AdminTable, no
 * hay columnas con funciones `render` que crucen la frontera server→client.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { TeamShield, Typography } from "@/shared/ui";
import { titleCase } from "@/shared/lib/normalize";
import type { TopScorerRow } from "@/entities/organization";

type Props = {
	scorers: TopScorerRow[];
	page: number;
	pageSize: number;
	total: number;
	baseHref: string;
	extraParams: Record<string, string>;
	emptyMessage: string;
};

const COLS = "grid-cols-[2rem_1fr_2.5rem_3rem_3rem]";

function HeaderRow() {
	return (
		<div className={`grid ${COLS} gap-1 px-3 py-2 border-b border-line min-w-[380px]`}>
			<span className="text-[10px] font-bold text-ink-3 text-center">#</span>
			<span className="text-[10px] font-bold text-ink-3">Jugador</span>
			<span className="text-[10px] font-bold text-ink-3 text-center">PJ</span>
			<span className="text-[10px] font-bold text-brand-ink text-center">Goles</span>
			<span className="text-[10px] font-bold text-ink-3 text-center">Asist.</span>
		</div>
	);
}

function ScorerRow({ row, rank }: { row: TopScorerRow; rank: number }) {
	const displayName = row.alias ? `"${titleCase(row.alias)}"` : titleCase(row.fullName);
	const name = row.playerId ? (
		<Link href={`/player/${row.playerId}`} className="hover:text-brand-ink">
			{displayName}
		</Link>
	) : (
		displayName
	);

	return (
		<div
			className={`grid ${COLS} gap-1 px-3 py-2.5 border-b border-line last:border-0 items-center min-w-[380px] ${rank <= 3 ? "bg-brand/4" : ""}`}
		>
			<span className="font-display font-black text-sm text-center text-ink-3">{rank}</span>
			<div className="flex items-center gap-2 min-w-0">
				{row.teamId && (
					<TeamShield teamId={row.teamId} name={row.teamName} color={row.teamColor} size="xs" />
				)}
				<div className="min-w-0">
					<Typography variant="bodySm" weight="semibold" truncate>
						{name}
					</Typography>
					<Typography variant="caption" tone="ink-3" truncate>
						{titleCase(row.teamName)}
					</Typography>
				</div>
			</div>
			<span className="text-xs text-ink-3 text-center">{row.matchesPlayed}</span>
			<span className="font-display font-black text-sm text-brand-ink text-center">
				{row.goals}
			</span>
			<span className="text-xs text-ink-3 text-center">{row.assists}</span>
		</div>
	);
}

function Pager({
	page,
	totalPages,
	baseHref,
	extraParams,
}: Omit<Props, "scorers" | "emptyMessage" | "total" | "pageSize"> & { totalPages: number }) {
	if (totalPages <= 1) return null;
	function href(p: number) {
		const params = new URLSearchParams({ ...extraParams, page: String(p) });
		return `${baseHref}?${params.toString()}`;
	}
	const navBtn =
		"flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-line";
	return (
		<div className="flex items-center justify-between px-3 py-2.5">
			{page > 1 ? (
				<Link href={href(page - 1)} className={`${navBtn} text-ink-2 hover:bg-surface-2`}>
					<ChevronLeft size={14} /> Ant.
				</Link>
			) : (
				<span className={`${navBtn} text-ink-3 opacity-40 pointer-events-none`}>
					<ChevronLeft size={14} /> Ant.
				</span>
			)}
			<Typography variant="caption" tone="ink-3">
				{page} / {totalPages}
			</Typography>
			{page < totalPages ? (
				<Link href={href(page + 1)} className={`${navBtn} text-ink-2 hover:bg-surface-2`}>
					Sig. <ChevronRight size={14} />
				</Link>
			) : (
				<span className={`${navBtn} text-ink-3 opacity-40 pointer-events-none`}>
					Sig. <ChevronRight size={14} />
				</span>
			)}
		</div>
	);
}

export default function ScorersTable({
	scorers,
	page,
	pageSize,
	total,
	baseHref,
	extraParams,
	emptyMessage,
}: Props) {
	if (scorers.length === 0) {
		return (
			<div className="bg-surface-2 border border-line rounded-2xl p-6 text-center text-ink-3 text-sm">
				{emptyMessage}
			</div>
		);
	}

	const totalPages = Math.max(1, Math.ceil(total / pageSize));

	return (
		<div className="bg-surface-2 border border-line rounded-2xl overflow-hidden">
			<div className="overflow-x-auto">
				<HeaderRow />
				{scorers.map((row, i) => (
					<ScorerRow
						key={row.playerId ?? `${row.fullName}-${i}`}
						row={row}
						rank={(page - 1) * pageSize + i + 1}
					/>
				))}
			</div>
			<Pager page={page} totalPages={totalPages} baseHref={baseHref} extraParams={extraParams} />
		</div>
	);
}
