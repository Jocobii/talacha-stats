import { Typography } from "@/shared/ui";
import type { ServiceCardView } from "../../types";
import { ServiceCard, type ServiceCardLabels } from "./ServiceCard";

export type ServicesPageLabels = { title: string; subtitle: string } & ServiceCardLabels;

/** Página `/servicios`: catálogo completo. Server Component puro. */
export function ServicesPage({
	services,
	labels,
}: {
	services: ServiceCardView[];
	labels: ServicesPageLabels;
}) {
	return (
		<div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-10 sm:gap-8 sm:px-10 sm:py-[72px]">
			<header className="flex flex-col gap-2">
				<Typography variant="siteTitle" size="lg">
					{labels.title}
				</Typography>
				<Typography variant="bodySm" tone="ink-2">
					{labels.subtitle}
				</Typography>
			</header>
			<div className="grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
				{services.map((service) => (
					<ServiceCard key={service.id} service={service} labels={labels} />
				))}
			</div>
		</div>
	);
}
