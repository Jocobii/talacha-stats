"use client";

/**
 * features/global-search/model/useHitNavigation.ts
 *
 * Navegación por teclado de la lista de resultados (↑/↓/Enter/Escape). El índice resaltado vuelve
 * a 0 cuando cambian los resultados — ajuste durante el render, no en un efecto (AGENTS.md §7.2).
 */

import { useState, type KeyboardEvent } from "react";
import type { SearchHit } from "@/entities/search";

const STEP: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

export function useHitNavigation(
	hits: SearchHit[],
	open: boolean,
	onSelect: (hit: SearchHit) => void,
	onClose: () => void,
) {
	const [highlighted, setHighlighted] = useState(0);
	const [prevHits, setPrevHits] = useState(hits);
	if (hits !== prevHits) {
		setPrevHits(hits);
		setHighlighted(0);
	}

	function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
		if (!open || hits.length === 0) return;
		const step = STEP[e.key];
		if (step) {
			e.preventDefault();
			setHighlighted((i) => (i + step + hits.length) % hits.length);
		} else if (e.key === "Enter") {
			e.preventDefault();
			const hit = hits[highlighted];
			if (hit) onSelect(hit);
		} else if (e.key === "Escape") {
			onClose();
		}
	}

	return { highlighted, onKeyDown };
}
