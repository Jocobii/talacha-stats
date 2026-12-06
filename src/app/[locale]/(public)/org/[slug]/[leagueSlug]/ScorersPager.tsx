/**
 * app/(public)/org/[slug]/[leagueSlug]/ScorersPager.tsx
 *
 * Paginador de la tabla de goleadores (extraído de ScorersTable.tsx en la
 * Fase 9, docs/ORG-SITE-IMPLEMENTATION-PLAN.md §15, para respetar el límite
 * de 150 líneas/archivo — §3.5 AGENTS.md). Solo anterior/siguiente — listas
 * de 10, no hace falta salto de página numerado como en `AdminTable`.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";

type Props = {
	page: number;
	totalPages: number;
	baseHref: string;
	extraParams: Record<string, string>;
};

export function ScorersPager({ page, totalPages, baseHref, extraParams }: Props) {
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
