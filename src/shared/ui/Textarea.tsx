import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Gemelo de `Input` para texto largo. Compatible con `register()` de RHF (ref). */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
	{ className, rows = 4, ...rest },
	ref,
) {
	return (
		<textarea
			ref={ref}
			rows={rows}
			className={cn(
				"w-full rounded-md bg-surface-2 border border-line px-3 py-2.5 text-sm text-ink placeholder:text-ink-3",
				"focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition resize-y",
				className,
			)}
			{...rest}
		/>
	);
});
