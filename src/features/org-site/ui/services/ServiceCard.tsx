import { MessageCircle } from "lucide-react";
import { ServiceIcon } from "@/shared/site-services/ServiceIcon";
import type { ServiceCardView } from "../../types";

export type ServiceCardLabels = { ask: string };

/** Tarjeta de un servicio. Con `whatsappHref` lleva botón de WhatsApp; si no, es informativa. */
export function ServiceCard({
	service,
	labels,
}: {
	service: ServiceCardView;
	labels: ServiceCardLabels;
}) {
	return (
		<article className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
			<span className="grid size-11 place-items-center rounded-lg bg-surface-2 text-brand-ink">
				<ServiceIcon id={service.icon} size={22} />
			</span>
			<div className="flex flex-col gap-1">
				<h3 className="font-display text-lg font-bold text-ink">{service.title}</h3>
				{service.priceLabel && (
					<p className="text-sm font-semibold text-brand-ink">{service.priceLabel}</p>
				)}
				{service.description && <p className="text-sm text-ink-2">{service.description}</p>}
			</div>
			{service.whatsappHref && (
				<a
					href={service.whatsappHref}
					target="_blank"
					rel="noopener noreferrer"
					className="mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-surface-2 px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/60"
				>
					<MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
					{labels.ask}
				</a>
			)}
		</article>
	);
}
