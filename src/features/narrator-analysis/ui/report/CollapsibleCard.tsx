"use client";

import { useId, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { cn } from "@/shared/lib/cn";
import { useChecklistContext } from "./ChecklistProvider";

type Props = {
	title: string;
	/** Color del título (el del equipo). */
	tone: string;
	/** Ids de las frases de la tarjeta, para contar cuántas faltan por decir. */
	itemIds: string[];
	defaultOpen: boolean;
	children: ReactNode;
};

function Chevron({ open }: { open: boolean }) {
	return (
		<svg
			aria-hidden
			viewBox="0 0 16 16"
			className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")}
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
		>
			<path d="M3.5 6l4.5 4.5L12.5 6" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

/** Tarjeta plegable: el contenido sigue en el DOM (oculto) para no perder lo tachado. */
export function CollapsibleCard({ title, tone, itemIds, defaultOpen, children }: Props) {
	const t = useTranslations("analysis.league.script.team");
	const [open, setOpen] = useState(defaultOpen);
	const panelId = useId();
	const checklist = useChecklistContext();
	const pending = checklist
		? itemIds.filter((id) => !checklist.checked.has(id)).length
		: itemIds.length;
	return (
		<Card className="p-0">
			<h3>
				<button
					type="button"
					aria-expanded={open}
					aria-controls={panelId}
					onClick={() => setOpen((v) => !v)}
					className="flex min-h-14 w-full items-center justify-between gap-3 p-4 text-left"
				>
					<span className={cn("text-xs font-bold uppercase tracking-[0.1em]", tone)}>{title}</span>
					<span className="flex shrink-0 items-center gap-2 text-xs font-normal normal-case tracking-normal text-ink-3">
						{pending > 0 ? t("pending", { n: pending }) : t("done")}
						<Chevron open={open} />
					</span>
				</button>
			</h3>
			<div id={panelId} hidden={!open} className="space-y-3 px-4 pb-4">
				{children}
			</div>
		</Card>
	);
}
