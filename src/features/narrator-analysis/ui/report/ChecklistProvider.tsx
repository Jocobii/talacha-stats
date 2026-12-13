"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useChecklist, type ChecklistApi } from "../../model/useChecklist";

type ChecklistValue = ChecklistApi & { total: number };

const ChecklistContext = createContext<ChecklistValue | null>(null);

type Props = { storageKey: string; total: number; children: ReactNode };

/** Estado de "lo que ya dije" del Narrador. Los hijos pueden ser Server Components. */
export function ChecklistProvider({ storageKey, total, children }: Props) {
	const api = useChecklist(storageKey);
	return (
		<ChecklistContext.Provider value={{ ...api, total }}>{children}</ChecklistContext.Provider>
	);
}

/** `null` fuera de un proveedor: los ítems se pintan normales, sin poder tacharse. */
export function useChecklistContext(): ChecklistValue | null {
	return useContext(ChecklistContext);
}
