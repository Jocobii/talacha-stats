/**
 * features/org-site/ui/league/PlayerDisc.tsx
 *
 * Avatar circular de jugador del mockup B (`.av`): iniciales sobre el color
 * de su equipo con aro interior. `Avatar` de shared/ui tiene tamaños fijos;
 * aquí el tamaño cambia entre móvil y escritorio, por eso va por clase.
 */

import { cn } from "@/shared/lib/cn";
import { teamColorFromId } from "@/shared/lib/team-color";
import { inkOn } from "@/shared/org-theme/contrast";

export function PlayerDisc({
	initials,
	color,
	teamId,
	className,
}: {
	initials: string;
	color: string | null;
	teamId: string | null;
	/** Tamaño + tipografía, p. ej. "w-6 h-6 text-[9px] lg:w-10 lg:h-10 lg:text-sm". */
	className: string;
}) {
	const bg = color ?? (teamId ? teamColorFromId(teamId) : "#262626");
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-flex shrink-0 items-center justify-center rounded-full font-bold shadow-[inset_0_0_0_2px_rgba(255,255,255,0.14)]",
				className,
			)}
			style={{ backgroundColor: bg, color: inkOn(bg) }}
		>
			{initials}
		</span>
	);
}
