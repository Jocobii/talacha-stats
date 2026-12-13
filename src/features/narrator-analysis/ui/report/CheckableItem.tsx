"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { useChecklistContext } from "./ChecklistProvider";

type Props = { id: string; children: ReactNode; className?: string };

function CheckMark({ checked }: { checked: boolean }) {
	return (
		<span
			aria-hidden
			className={cn(
				"mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border",
				checked ? "border-brand bg-brand text-pitch" : "border-line bg-surface-2",
			)}
		>
			{checked && (
				<svg
					viewBox="0 0 16 16"
					className="size-3.5"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.5"
				>
					<path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			)}
		</span>
	);
}

/** Frase que el narrador puede tachar al decirla. Sin proveedor, se muestra tal cual. */
export function CheckableItem({ id, children, className }: Props) {
	const checklist = useChecklistContext();
	if (!checklist) return <div className={className}>{children}</div>;

	const checked = checklist.checked.has(id);
	const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		if (e.key !== " " && e.key !== "Enter") return;
		e.preventDefault();
		checklist.toggle(id);
	};
	return (
		<div
			role="checkbox"
			aria-checked={checked}
			tabIndex={0}
			onClick={() => checklist.toggle(id)}
			onKeyDown={onKeyDown}
			className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-md", className)}
		>
			<CheckMark checked={checked} />
			<div className={cn("min-w-0 flex-1", checked && "line-through opacity-40")}>{children}</div>
		</div>
	);
}
