"use client";

/**
 * features/global-search/ui/GlobalSearch.tsx
 * Buscador universal por organización — v1 funcional sin diseño de Jocobi
 * (Fase C, docs/UNIVERSAL-SEARCH.md §9: "no decide UI concreta"). Mismo
 * esqueleto que org-home-search/OrgHomeSearch (debounce, click-outside),
 * + navegación por teclado (↑/↓/Enter/Escape) porque el doc lo describe como
 * command-palette. Convive con OrgHomeSearch: no lo reemplaza (§8.2 sin
 * decidir). Montado en el hero del home del sitio público (con `inputId` y atajos).
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { useRouter } from "@/shared/i18n/navigation";
import type { SearchHit, SearchHitKind } from "@/entities/search";
import { useUniversalSearch } from "../model/useUniversalSearch";
import { useHitNavigation } from "../model/useHitNavigation";
import { SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS } from "../constants";
import { GlobalSearchResults, type GlobalSearchLabels } from "./GlobalSearchResults";
import { GlobalSearchSuggestions } from "./GlobalSearchSuggestions";

export type GlobalSearchProps = {
	orgSlug: string;
	placeholder: string;
	minCharsLabel: string;
	labels: GlobalSearchLabels;
	types?: SearchHitKind[];
	/** `id` del `<input>` para asociarlo a un `<label>` externo. */
	inputId?: string;
	/** Atajos bajo el campo vacío; cada uno llena la búsqueda. Sin ellos no se pinta nada. */
	suggestions?: { label: string; terms: string[] };
};

export function GlobalSearch({
	orgSlug,
	placeholder,
	minCharsLabel,
	labels,
	types,
	inputId,
	suggestions,
}: GlobalSearchProps) {
	const router = useRouter();
	const [draft, setDraft] = useState("");
	const [debounced, setDebounced] = useState("");
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const q = debounced.trim();
	const { data, isFetching } = useUniversalSearch(orgSlug, q, types);
	const hits = useMemo(() => data ?? [], [data]);

	useEffect(() => {
		if (!open) return;
		function onClick(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
		}
		document.addEventListener("mousedown", onClick);
		return () => document.removeEventListener("mousedown", onClick);
	}, [open]);

	function handleChange(value: string) {
		setDraft(value);
		setOpen(true);
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => setDebounced(value), SEARCH_DEBOUNCE_MS);
	}

	function handlePick(term: string) {
		if (timer.current) clearTimeout(timer.current);
		setDraft(term);
		setDebounced(term);
		setOpen(true);
		inputRef.current?.focus();
	}

	function handleSelect(hit: SearchHit) {
		setOpen(false);
		router.push(hit.url);
	}

	const { highlighted, onKeyDown: handleKeyDown } = useHitNavigation(hits, open, handleSelect, () =>
		setOpen(false),
	);

	return (
		<div className="relative w-full" ref={ref}>
			<div className="relative">
				<Search
					size={20}
					strokeWidth={2}
					className="absolute left-4 sm:left-[18px] top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
				/>
				<input
					ref={inputRef}
					id={inputId}
					value={draft}
					onFocus={() => setOpen(true)}
					onChange={(e) => handleChange(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={placeholder}
					autoComplete="off"
					role="combobox"
					aria-expanded={open}
					className="w-full h-[52px] sm:h-14 rounded-xl sm:rounded-[14px] bg-surface border border-[#353535] text-ink text-[15px] sm:text-base placeholder:text-ink-3 pl-[46px] sm:pl-[50px] pr-5 outline-none focus:border-brand transition-colors"
				/>
				{isFetching && (
					<Loader2
						size={16}
						className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-ink-3"
					/>
				)}
			</div>

			{open && draft.length > 0 && q.length < SEARCH_MIN_CHARS && (
				<p className="absolute top-[calc(100%+8px)] left-0 text-xs text-ink-3 px-1">
					{minCharsLabel}
				</p>
			)}

			{draft.length === 0 && suggestions && suggestions.terms.length > 0 && (
				<GlobalSearchSuggestions
					label={suggestions.label}
					suggestions={suggestions.terms}
					onPick={handlePick}
				/>
			)}

			{open && q.length >= SEARCH_MIN_CHARS && (
				<GlobalSearchResults
					hits={hits}
					isFetching={isFetching}
					labels={labels}
					highlightedIndex={highlighted}
					onSelect={handleSelect}
				/>
			)}
		</div>
	);
}
