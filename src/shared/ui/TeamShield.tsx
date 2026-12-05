import { teamColorFromId } from "@/shared/lib/team-color";
import { getTeamInitials } from "@/shared/lib/get-team-initials";
import { inkOn } from "@/shared/org-theme/contrast";
import { cn } from "@/shared/lib/cn";

type TeamShieldSize = "xs" | "sm" | "md" | "lg" | "xl";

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

const SIZE_PX: Record<TeamShieldSize, number> = {
	xs: 26,
	sm: 32,
	md: 40,
	lg: 56,
	xl: 72,
};

const FONT_PX: Record<TeamShieldSize, number> = {
	xs: 10,
	sm: 12,
	md: 14,
	lg: 20,
	xl: 26,
};

/** Equipos no tienen logo — solo `teams.color` (nullable). Escudo con base
 *  redondeada e iniciales, tinta automática por contraste WCAG. */
export function TeamShield({ teamId, name, color, initials, size = "md" }: TeamShieldProps) {
	const bg = color ?? teamColorFromId(teamId);
	const text = initials ?? getTeamInitials(name);
	const px = SIZE_PX[size];

	return (
		<span
			role="img"
			aria-label={name}
			className={cn(
				"inline-flex items-center justify-center shrink-0 font-display font-black leading-none",
				"[border-radius:7px_7px_50%_50%/7px_7px_42%_42%]",
			)}
			style={{
				width: px,
				height: px,
				backgroundColor: bg,
				color: inkOn(bg),
				fontSize: FONT_PX[size],
			}}
		>
			{text}
		</span>
	);
}
