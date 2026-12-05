import { cn } from "@/shared/lib/cn";
import { inkOn } from "@/shared/org-theme/contrast";

type Size = "sm" | "md" | "lg" | "xl" | "2xl";
type Tone = "brand" | "neutral";
type Shape = "rounded" | "circle";

export type AvatarProps = {
	initials: string;
	size?: Size;
	tone?: Tone;
	shape?: Shape;
	/** Fondo dinámico (ej. color de equipo). Si se pasa, reemplaza `tone` y
	 *  calcula la tinta de texto por contraste WCAG (igual que `TeamShield`). */
	color?: string | null;
	/** Foto; si es null/undefined, muestra iniciales. */
	src?: string | null;
	/** Usado como `alt` de la foto cuando se pasa `src`. Default: `initials`. */
	name?: string;
};

const BOX: Record<Size, string> = {
	sm: "w-7 h-7",
	md: "w-9 h-9",
	lg: "w-12 h-12",
	xl: "w-16 h-16",
	"2xl": "w-24 h-24",
};

const TEXT: Record<Size, string> = {
	sm: "text-[11px]",
	md: "text-[13px]",
	lg: "text-base",
	xl: "text-xl",
	"2xl": "text-3xl",
};

const SHAPE_CLASS: Record<Shape, string> = { rounded: "rounded-md", circle: "rounded-full" };

export function Avatar({
	initials,
	size = "md",
	tone = "brand",
	shape = "rounded",
	color,
	src,
	name,
}: AvatarProps) {
	if (src) {
		// Foto arbitraria sin dominio conocido; next/image requiere configurar
		// remotePatterns, fuera de alcance mientras el sitio de organización no
		// sirve fotos (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §11, §5.4).
		return (
			// eslint-disable-next-line @next/next/no-img-element
			<img
				src={src}
				alt={name ?? initials}
				className={cn("object-cover shrink-0", SHAPE_CLASS[shape], BOX[size])}
			/>
		);
	}

	const dynamicStyle = color ? { backgroundColor: color, color: inkOn(color) } : undefined;

	return (
		<span
			className={cn(
				"font-display font-bold grid place-items-center shrink-0 tracking-tight",
				SHAPE_CLASS[shape],
				!color &&
					(tone === "brand"
						? "bg-brand/15 text-brand-ink"
						: "bg-surface-2 text-ink-2 border border-line"),
				BOX[size],
				TEXT[size],
			)}
			style={dynamicStyle}
		>
			{initials}
		</span>
	);
}
