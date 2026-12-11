import { Typography, Avatar } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { getPlayerInitials } from "../../lib/get-player-initials";
import type { ScorerView } from "../../types";

/** Tarjeta #2–#5 del Muro de la Fama (§8.4): "#N" a la izquierda (dorado en el
 * podio, gris después), goles a la derecha y jugador + equipo debajo. */
export function WallOfFameCard({ scorer }: { scorer: ScorerView }) {
	const content = (
		<div className="flex h-full flex-col justify-between gap-4 rounded-[14px] border border-line bg-surface p-5">
			<div className="flex items-start justify-between">
				<Typography
					variant="stat"
					size="rank"
					className={scorer.position <= 3 ? "text-amber-400" : "text-[#555]"}
				>
					#{scorer.position}
				</Typography>
				<Typography variant="stat" size="lg" tone="primary">
					{scorer.goals}
				</Typography>
			</div>
			<div className="flex items-center gap-3.5">
				<Avatar
					initials={getPlayerInitials(scorer.fullName)}
					size="lg"
					shape="circle"
					src={scorer.avatarUrl}
					name={scorer.fullName}
					color={scorer.team?.color ?? null}
				/>
				<div className="flex min-w-0 flex-col gap-0.5">
					<Typography variant="body" weight="semibold" className="text-base leading-tight" truncate>
						{scorer.fullName}
					</Typography>
					{scorer.team && (
						<Typography variant="caption" tone="ink-2" className={cn("text-[13px]")} truncate>
							{scorer.team.name}
						</Typography>
					)}
				</div>
			</div>
		</div>
	);

	return scorer.href ? (
		<Link href={scorer.href} className="contents">
			{content}
		</Link>
	) : (
		content
	);
}
