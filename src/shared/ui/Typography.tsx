import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";
import {
	TYPOGRAPHY_VARIANTS,
	WEIGHT,
	TONE,
	STAT_SIZES,
	SITE_TITLE_SIZES,
	DEFAULT_SIZE,
	type TypographyVariant,
	type Weight,
	type Tone,
	type TypographySize,
} from "./typography-scales";

export type TypographyProps = Omit<HTMLAttributes<HTMLElement>, "color"> & {
	/** Resuelve tag semántico + tamaño + peso + fuente en un solo prop. Default `body`. */
	variant?: TypographyVariant;
	/** Sobreescribe el tag que renderiza el variant (ej. un `h2` visual dentro de un `<span>`). */
	as?: ElementType;
	/** Sobreescribe el peso por default del variant. */
	weight?: Weight;
	tone?: Tone;
	truncate?: boolean;
	/** Solo aplica a variantes con escala propia (`stat`, `siteTitle`). Default `md`. */
	size?: TypographySize;
	/** Line-clamp cuando `truncate` (1 línea) no cubre el caso. */
	clamp?: 2;
};

function resolveSizeClassName(
	variant: TypographyVariant,
	size?: TypographySize,
): string | undefined {
	const resolved = size ?? (DEFAULT_SIZE[variant] as TypographySize | undefined);
	if (!resolved) return undefined;
	if (variant === "stat") return STAT_SIZES[resolved as keyof typeof STAT_SIZES];
	if (variant === "siteTitle") return SITE_TITLE_SIZES[resolved as keyof typeof SITE_TITLE_SIZES];
	return undefined;
}

/** Único punto de tamaño/peso/tono/fuente de texto del proyecto. Reemplaza
 *  `text-[Npx]` y `style={{fontFamily:"var(--font-display)"}}` repetidos a mano.
 *  Uso: `<Typography variant="display">Título</Typography>`,
 *  `<Typography variant="bodySm" tone="ink-2">Meta</Typography>`. */
export function Typography({
	variant = "body",
	as,
	weight,
	tone = "ink",
	truncate = false,
	size,
	clamp,
	className,
	children,
	...rest
}: TypographyProps) {
	const preset = TYPOGRAPHY_VARIANTS[variant];
	const Tag = as ?? preset.as;

	return (
		<Tag
			className={cn(
				preset.className,
				resolveSizeClassName(variant, size),
				weight && WEIGHT[weight],
				TONE[tone],
				truncate && "truncate",
				clamp === 2 && "line-clamp-2",
				className,
			)}
			{...rest}
		>
			{children}
		</Tag>
	);
}
