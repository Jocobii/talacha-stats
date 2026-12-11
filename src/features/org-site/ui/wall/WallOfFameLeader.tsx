import { Crown } from "lucide-react";
import { Typography, Avatar, TeamShield, Chip } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { getPlayerInitials } from "../../lib/get-player-initials";
import type { ScorerView } from "../../types";

/** Tarjeta #1 del Muro de la Fama (§8.4), fiel al mockup: corona + "#1" y chip
 * a los lados, avatar junto al nombre, y la cifra gigante al pie tras un
 * divisor. Ocupa dos filas en escritorio. */
export function WallOfFameLeader({
	scorer,
	goalsLabel,
	kingLabel,
}: {
	scorer: ScorerView;
	goalsLabel: string;
	kingLabel: string;
}) {
	const teamLine = [scorer.team?.name, scorer.leagueName].filter(Boolean).join(" · ");
	const content = (
		<div className="story-bg-lider flex h-full flex-col gap-5 rounded-[20px] border border-skin-accent/55 bg-surface p-5 shadow-[0_0_60px_-20px_var(--color-skin-accent)] sm:gap-6 sm:p-7">
			<div className="flex items-center justify-between gap-3">
				<div className="flex items-center gap-2.5 text-skin-accent">
					<Crown size={26} strokeWidth={2} fill="currentColor" />
					<span className="font-display text-[34px] font-extrabold leading-none sm:text-[44px]">
						#1
					</span>
				</div>
				<Chip tone="amber">{kingLabel}</Chip>
			</div>
			<div className="flex items-center gap-4 sm:gap-6">
				<Avatar
					initials={getPlayerInitials(scorer.fullName)}
					size="2xl"
					shape="circle"
					src={scorer.avatarUrl}
					name={scorer.fullName}
					color={scorer.team?.color ?? null}
				/>
				<div className="flex min-w-0 flex-col gap-2">
					<h3 className="font-display text-[28px] font-extrabold uppercase leading-[0.95] tracking-[0.01em] text-ink sm:text-[40px]">
						{scorer.fullName}
					</h3>
					{scorer.team && (
						<div className="flex items-center gap-2.5">
							<TeamShield
								teamId={scorer.team.id}
								name={scorer.team.name}
								color={scorer.team.color}
								size="xs"
							/>
							<Typography variant="bodySm" tone="ink-2" className="sm:text-base">
								{teamLine}
							</Typography>
						</div>
					)}
				</div>
			</div>
			<div className="mt-auto flex items-end gap-3.5 border-t border-line pt-5 sm:pt-6">
				<Typography variant="stat" size="2xl" tone="primary">
					{scorer.goals}
				</Typography>
				<Typography variant="body" tone="ink-2" className="pb-2 sm:pb-4">
					{goalsLabel}
				</Typography>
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
