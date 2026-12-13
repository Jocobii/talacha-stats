import type { ReactNode } from "react";
import { ChevronRight, Clock, Link2, MapPin } from "lucide-react";
import { Typography } from "@/shared/ui";
import type { HeroInfoView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";

const ROW = "flex min-h-14 items-center gap-3.5 px-4 py-2 text-ink";

function IconTile({ children }: { children: ReactNode }) {
	return (
		<span
			aria-hidden="true"
			className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-surface-2 text-brand-ink"
		>
			{children}
		</span>
	);
}

function SocialLinks({ info, labels }: { info: HeroInfoView; labels: OrgHeroLabels }) {
	return (
		<ul className="flex flex-wrap justify-end gap-1.5">
			{info.socials.map((social) => (
				<li key={social.kind}>
					<a
						href={social.href}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex h-8 items-center rounded-lg border border-line px-2.5 transition-colors hover:border-line-2"
					>
						<Typography variant="bodySm" weight="semibold" as="span">
							{labels.info[social.kind]}
						</Typography>
					</a>
				</li>
			))}
		</ul>
	);
}

/** Datos prácticos agrupados (mockup): Cómo llegar, Horario de atención, Síguenos. Cada fila sale
 * solo si tiene dato; sin ninguno, el bloque entero se omite (sin filas vacías). */
export function HeroInfoList({ info, labels }: { info: HeroInfoView; labels: OrgHeroLabels }) {
	if (!info.mapsHref && !info.hours && info.socials.length === 0) return null;

	return (
		<ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
			{info.mapsHref && (
				<li>
					<a href={info.mapsHref} target="_blank" rel="noopener noreferrer" className={ROW}>
						<IconTile>
							<MapPin size={16} strokeWidth={2} />
						</IconTile>
						<Typography variant="body" weight="semibold" as="span" className="flex-1">
							{labels.info.directions}
						</Typography>
						<ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
					</a>
				</li>
			)}
			{info.hours && (
				<li className={ROW}>
					<IconTile>
						<Clock size={16} strokeWidth={2} />
					</IconTile>
					<span className="flex min-w-0 flex-1 flex-col">
						<Typography variant="body" weight="semibold" as="span">
							{labels.info.hours}
						</Typography>
						<Typography variant="caption" tone="ink-2" as="span">
							{info.hours}
						</Typography>
					</span>
				</li>
			)}
			{info.socials.length > 0 && (
				<li className={ROW}>
					<IconTile>
						<Link2 size={16} strokeWidth={2} />
					</IconTile>
					<Typography variant="body" weight="semibold" as="span" className="flex-1">
						{labels.info.follow}
					</Typography>
					<SocialLinks info={info} labels={labels} />
				</li>
			)}
		</ul>
	);
}
