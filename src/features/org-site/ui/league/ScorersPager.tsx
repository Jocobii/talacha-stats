/**
 * features/org-site/ui/league/ScorersPager.tsx
 *
 * Anterior/siguiente de la lista de goleadores (páginas de 10). Antes vivía
 * en `app/.../[leagueSlug]/ScorersPager.tsx`; se movió al slice con el
 * restyle del mockup B.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";

const BTN =
	"flex h-10 items-center gap-1 rounded-[10px] border border-line-2 bg-surface px-3.5 text-[13px] font-semibold";

function PagerLink({ href, children }: { href: string | null; children: React.ReactNode }) {
	if (!href)
		return <span className={cn(BTN, "pointer-events-none text-ink-3 opacity-50")}>{children}</span>;
	return (
		<Link href={href} className={cn(BTN, "text-ink no-underline hover:text-brand")}>
			{children}
		</Link>
	);
}

export function ScorersPager({
	page,
	totalPages,
	baseHref,
	extraParams,
}: {
	page: number;
	totalPages: number;
	baseHref: string;
	extraParams: Record<string, string>;
}) {
	const t = useTranslations("org.leaguePage.scorers");
	if (totalPages <= 1) return null;
	const href = (p: number) =>
		`${baseHref}?${new URLSearchParams({ ...extraParams, page: String(p) })}`;
	return (
		<div className="flex items-center justify-between">
			<PagerLink href={page > 1 ? href(page - 1) : null}>
				<ChevronLeft size={16} /> {t("prev")}
			</PagerLink>
			<span className="text-[13px] text-ink-2">
				{page} / {totalPages}
			</span>
			<PagerLink href={page < totalPages ? href(page + 1) : null}>
				{t("next")} <ChevronRight size={16} />
			</PagerLink>
		</div>
	);
}
