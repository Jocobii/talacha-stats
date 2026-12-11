"use client";

/**
 * features/org-site/ui/league/ScorersSearch.tsx
 *
 * Buscador de la pestaña Goleadores (mockup B1/B2). El filtrado real lo
 * hace el servidor (`searchTopScorers`) vía `?tab=goleadores&q=…&page=1`;
 * aquí solo se controla el input con debounce y se navega (§17.3 AGENTS.md,
 * mismo contrato que el ScorersSearchBar anterior).
 */

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/shared/i18n/navigation";

const DEBOUNCE_MS = 350;

function useApplyQuery() {
	const pathname = usePathname();
	const router = useRouter();
	const searchParams = useSearchParams();
	return (value: string) => {
		const params = new URLSearchParams(searchParams.toString());
		if (value) params.set("q", value);
		else params.delete("q");
		params.set("tab", "goleadores");
		params.set("page", "1");
		router.replace(`${pathname}?${params.toString()}`, { scroll: false });
	};
}

export function ScorersSearch() {
	const t = useTranslations("org.leaguePage.scorers");
	const initial = useSearchParams().get("q") ?? "";
	const [draft, setDraft] = useState(initial);
	const apply = useApplyQuery();
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

	function handleChange(next: string) {
		setDraft(next);
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => apply(next.trim()), DEBOUNCE_MS);
	}

	return (
		<div className="relative lg:max-w-[420px]">
			<label htmlFor="buscar-goleador" className="sr-only">
				{t("search")}
			</label>
			<Search
				size={18}
				strokeWidth={2}
				className="pointer-events-none absolute left-3.5 top-[13px] text-ink-2"
			/>
			<input
				id="buscar-goleador"
				type="search"
				value={draft}
				onChange={(e) => handleChange(e.target.value)}
				placeholder={t("search")}
				className="h-11 w-full rounded-[10px] border border-line-2 bg-surface pl-[42px] pr-3.5 text-[15px] text-ink outline-none placeholder:text-ink-3 focus:border-brand/60"
			/>
		</div>
	);
}
