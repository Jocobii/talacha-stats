import { Clock, MessageCircle } from "lucide-react";
import { Typography } from "@/shared/ui";
import type { HeroCtaView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";
import { deadlineText } from "./hero-text";

/** Único botón primario del hero (WhatsApp). `href` ya viene armado desde el servidor: el número
 * crudo nunca llega aquí. Texto a la izquierda y cuadro con icono a la derecha (mockup). Con una
 * sola liga abierta y jornada de corte, añade la fecha límite debajo. */
export function HeroCta({ cta, labels }: { cta: HeroCtaView; labels: OrgHeroLabels }) {
	const deadline = deadlineText(cta, labels.cta);
	const text = cta.kind === "register" ? labels.cta.register : labels.cta.contact;

	return (
		<div className="flex w-full max-w-[420px] flex-col gap-2.5">
			<a
				href={cta.href}
				target="_blank"
				rel="noopener noreferrer"
				className="flex h-[58px] items-center justify-between rounded-2xl bg-brand pl-[22px] pr-2 shadow-[0_12px_32px_-14px_var(--color-brand)] transition-[transform,filter] hover:brightness-105 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
			>
				<Typography variant="lead" weight="bold" as="span" tone="on-brand">
					{text}
				</Typography>
				<span
					aria-hidden="true"
					className="grid size-[42px] place-items-center rounded-xl bg-pitch/15 text-pitch"
				>
					<MessageCircle size={20} strokeWidth={2.2} />
				</span>
			</a>
			{deadline && (
				<Typography variant="caption" tone="ink-2" className="flex items-center gap-1.5">
					<Clock size={14} strokeWidth={2} aria-hidden="true" />
					{deadline}
				</Typography>
			)}
		</div>
	);
}
