"use client";

import { useTranslations } from "next-intl";
import { useChecklistContext } from "./ChecklistProvider";

/** Avance de lo dicho + reinicio. No se pinta fuera de un proveedor. */
export function ChecklistBar() {
	const t = useTranslations("analysis.league.checklist");
	const checklist = useChecklistContext();
	if (!checklist) return null;
	const done = Math.min(checklist.checked.size, checklist.total);
	return (
		<div className="flex items-center justify-between gap-3 text-xs text-ink-3">
			<span>{done > 0 ? t("progress", { done, total: checklist.total }) : t("hint")}</span>
			{done > 0 && (
				<button
					type="button"
					onClick={checklist.reset}
					className="min-h-11 shrink-0 px-2 font-bold uppercase tracking-[0.08em] text-brand-ink"
				>
					{t("reset")}
				</button>
			)}
		</div>
	);
}
