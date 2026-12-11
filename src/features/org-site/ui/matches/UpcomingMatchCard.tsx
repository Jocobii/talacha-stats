import { Inline } from "@/shared/ui/layout";
import { Typography, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import type { UpcomingMatchView } from "../../types";

function TeamRow({ team }: { team: UpcomingMatchView["home"] }) {
	return (
		<Inline gap="sm" align="center" className="min-w-0">
			<TeamShield teamId={team.id} name={team.name} color={team.color} size="match" />
			<Typography variant="bodySm" weight="semibold" truncate className="sm:text-base">
				{team.name}
			</Typography>
		</Inline>
	);
}

/** Tarjeta de partido "hoy"/"próximo" (§8.2), fiel al mockup: equipos a la
 * izquierda y panel de hora/fecha a la derecha separado por una línea.
 * Sin `venueName` en el ViewModel todavía — falta la línea de cancha del footer. */
export function UpcomingMatchCard({ match }: { match: UpcomingMatchView }) {
	const [weekday = "", ...restParts] = match.dateLabel.split(" ");
	const rest = restParts.join(" ");
	const card = (
		<div className="flex w-[276px] shrink-0 snap-start flex-col gap-3.5 rounded-[14px] border border-line bg-surface p-[18px] sm:w-auto sm:px-5">
			<Typography variant="eyebrow" tone="ink-2" truncate>
				{match.leagueLabel}
			</Typography>
			<div className="flex items-stretch gap-4">
				<div className="flex min-w-0 flex-1 flex-col gap-2.5">
					<TeamRow team={match.home} />
					<TeamRow team={match.away} />
				</div>
				<div className="flex w-[92px] shrink-0 flex-col items-center justify-center gap-1 border-l border-line pl-3.5 text-center">
					{match.timeLabel ? (
						<>
							<Typography variant="stat" size="time" tone="primary" className="whitespace-nowrap">
								{match.timeLabel}
							</Typography>
							<Typography variant="caption" tone="ink-2" className="whitespace-nowrap text-xs">
								{match.dateLabel}
							</Typography>
						</>
					) : (
						// Sin hora asignada: "Vie 15 ene" → día en grande, fecha debajo (no cabe en una línea).
						<>
							<Typography variant="stat" size="time" tone="primary" className="whitespace-nowrap">
								{weekday}
							</Typography>
							<Typography variant="caption" tone="ink-2" className="whitespace-nowrap text-xs">
								{rest}
							</Typography>
						</>
					)}
				</div>
			</div>
		</div>
	);

	return match.leagueHref ? (
		<Link href={match.leagueHref} className="contents">
			{card}
		</Link>
	) : (
		card
	);
}
