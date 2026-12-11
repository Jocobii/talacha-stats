import { teamColorFromId } from "@/shared/lib/team-color";
import { getTeamInitials } from "@/shared/lib/get-team-initials";
import { inkOn } from "@/shared/org-theme/contrast";
import { cn } from "@/shared/lib/cn";

type TeamShieldSize = "xs" | "sm" | "md" | "lg" | "xl" | "match" | "mini";

export type TeamShieldProps = {
	/** Fallback de color determinístico cuando `color` es null (`teamColorFromId`). */
	teamId: string;
	/** Para iniciales (si no se pasan `initials`) y `aria-label`. */
	name: string;
	color: string | null;
	/** Si no se pasan, se derivan de `name` con `getTeamInitials`. */
	initials?: string | null;
	size?: TeamShieldSize;
};

const SIZE_PX: Record<"xs" | "sm" | "md" | "lg" | "xl", number> = {
	xs: 26,
	sm: 32,
	md: 40,
	lg: 56,
	xl: 72,
};

const FONT_PX: Record<"xs" | "sm" | "md" | "lg" | "xl", number> = {
	xs: 10,
	sm: 12,
	md: 14,
	lg: 20,
	xl: 26,
};

/** Escudos "de sitio público" (mockup): más altos que anchos, con aro interior y
 *  sombra. Responsive por clases (28×31 móvil → 32×35 escritorio). */
const SITE_SIZE_CLASS: Record<"match" | "mini", string> = {
	match: "w-7 h-[31px] text-xs sm:w-8 sm:h-[35px] sm:text-[13px]",
	mini: "w-5 h-[22px] text-[9px] sm:w-[22px] sm:h-6 sm:text-[10px]",
};
const SITE_RING = "shadow-[inset_0_0_0_2px_rgba(255,255,255,0.18),0_2px_6px_rgba(0,0,0,0.45)]";

/** Equipos no tienen logo — solo `teams.color` (nullable). Escudo con base
 *  redondeada e iniciales, tinta automática por contraste WCAG. */
export function TeamShield({ teamId, name, color, initials, size = "md" }: TeamShieldProps) {
	const bg = color ?? teamColorFromId(teamId);
	const text = initials ?? getTeamInitials(name);
	const siteSize = size === "match" || size === "mini" ? SITE_SIZE_CLASS[size] : null;
	const px = siteSize ? 0 : SIZE_PX[size as keyof typeof SIZE_PX];

	return (
		<span
			role="img"
			aria-label={name}
			className={cn(
				"inline-flex items-center justify-center shrink-0 font-display leading-none",
				"[border-radius:7px_7px_50%_50%/7px_7px_42%_42%]",
				siteSize ? cn("font-extrabold tracking-[0.02em]", siteSize, SITE_RING) : "font-black",
			)}
			style={{
				backgroundColor: bg,
				color: inkOn(bg),
				...(siteSize
					? null
					: { width: px, height: px, fontSize: FONT_PX[size as keyof typeof FONT_PX] }),
			}}
		>
			{text}
		</span>
	);
}
