"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parseChecked, toggleId } from "../lib/checklist";
import { readRaw, subscribe, writeRaw } from "./checklist-store";

export type ChecklistApi = {
	checked: ReadonlySet<string>;
	toggle: (id: string) => void;
	reset: () => void;
};

/** En el servidor (y en la hidratación) nada está tachado; luego se lee el almacenamiento. */
const getServerSnapshot = (): string | null => null;

export function useChecklist(storageKey: string): ChecklistApi {
	const raw = useSyncExternalStore(subscribe, () => readRaw(storageKey), getServerSnapshot);
	const checked = useMemo(() => new Set(parseChecked(raw)), [raw]);
	const toggle = useCallback(
		(id: string) =>
			writeRaw(storageKey, JSON.stringify(toggleId(parseChecked(readRaw(storageKey)), id))),
		[storageKey],
	);
	const reset = useCallback(() => writeRaw(storageKey, "[]"), [storageKey]);
	return { checked, toggle, reset };
}
