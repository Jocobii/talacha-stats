import { Link } from "@/shared/i18n/navigation";
import type { ServiceCardView } from "../../types";
import { SiteSection } from "../SiteSection";
import { ServiceCard, type ServiceCardLabels } from "./ServiceCard";

export type OrgServicesLabels = { title: string; seeAll: string } & ServiceCardLabels;

/** Servicios en el home: máximo `limit`; si hay más, enlace a `/servicios`. Sin servicios → no se renderiza. */
export function OrgServicesSection({
	services,
	limit,
	labels,
}: {
	services: ServiceCardView[];
	limit: number;
	labels: OrgServicesLabels;
}) {
	if (services.length === 0) return null;

	return (
		<SiteSection
			id="servicios"
			title={labels.title}
			action={
				services.length > limit ? (
					<Link href="/servicios" className="text-sm font-semibold text-brand-ink hover:underline">
						{labels.seeAll}
					</Link>
				) : undefined
			}
		>
			<div className="grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
				{services.slice(0, limit).map((service) => (
					<ServiceCard key={service.id} service={service} labels={labels} />
				))}
			</div>
		</SiteSection>
	);
}
