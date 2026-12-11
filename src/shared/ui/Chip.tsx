import type { ComponentType, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/cn";

const DOT_TONE_CLASS: Record<ChipTone, string> = {
	neutral: "bg-ink-3",
	brand: "bg-brand",
	accent: "bg-skin-accent",
	amber: "bg-amber-400",
	blue: "bg-blue-400",
	rose: "bg-rose-400",
};

const chipVariants = cva(
	"inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
	{
		variants: {
			tone: {
				neutral: "bg-surface-2 border-line/40 text-ink-2",
				brand: "bg-brand/10 border-brand/40 text-brand-ink",
				accent: "bg-skin-accent/10 border-skin-accent/40 text-skin-accent",
				amber: "bg-amber-500/10 border-amber-500/40 text-amber-300",
				blue: "bg-blue-500/10 border-blue-500/40 text-blue-300",
				rose: "bg-rose-500/10 border-rose-500/40 text-rose-300",
			},
			size: {
				sm: "h-[22px] px-2 text-[10px]",
				md: "h-[26px] px-2.5 text-[11px]",
			},
		},
		defaultVariants: { tone: "neutral", size: "md" },
	},
);

export type ChipTone = "neutral" | "brand" | "accent" | "amber" | "blue" | "rose";

export type ChipProps = VariantProps<typeof chipVariants> & {
	children: ReactNode;
	/** Puntito de color a la izquierda (ej. estado de liga: en curso/pausada). */
	dot?: boolean;
	icon?: ComponentType<{ size?: number; strokeWidth?: number }>;
	className?: string;
};

/** Pastilla redondeada para estado/etiqueta del sitio público (no confundir
 *  con `Badge`, pensado para el panel admin). */
export function Chip({ tone = "neutral", size, dot, children, icon: Icon, className }: ChipProps) {
	const resolvedTone = tone ?? "neutral";

	return (
		<span className={cn(chipVariants({ tone, size }), className)}>
			{dot && (
				<span className={cn("w-1.5 h-1.5 rounded-full shrink-0", DOT_TONE_CLASS[resolvedTone])} />
			)}
			{Icon && <Icon size={11} strokeWidth={2.5} />}
			{children}
		</span>
	);
}
