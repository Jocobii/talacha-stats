/**
 * /admin/organizacion/servicios — catálogo de servicios de la organización.
 * Addon `site.services`: sin el módulo la página no existe (404) y la pestaña se oculta.
 */

import { redirect } from "next/navigation";
import { listSiteServices } from "@/entities/site-service";
import { requireOrgFeatureOrNotFound } from "@/features/entitlements";
import { OrgServicesPanel, mapServiceAdminView } from "@/features/site-services";
import { resolveHubOrg } from "../resolve-org";
import { OrgHubShell } from "../OrgHubShell";
import { OrgPicker } from "../OrgPicker";

type Props = { searchParams: Promise<{ org?: string }> };

export default async function OrgServicesPage({ searchParams }: Props) {
	const { org: orgSlug } = await searchParams;
	const { user, org } = await resolveHubOrg(orgSlug);

	if (!org) {
		if (user.role === "owner") return <OrgPicker />;
		redirect("/admin");
	}

	await requireOrgFeatureOrNotFound(org.id, "site.services");
	const view = mapServiceAdminView(await listSiteServices(org.id));

	return (
		<OrgHubShell org={org} isOwner={user.role === "owner"}>
			<div className="space-y-6">
				<p className="text-sm text-ink-2">
					Servicios que ofrece <span className="font-medium text-ink">{org.name}</span> además de
					sus ligas. Aparecerán en tu página pública (/org/{org.slug}) con un botón para escribirte
					por WhatsApp.
				</p>
				<OrgServicesPanel organizationId={org.id} view={view} />
			</div>
		</OrgHubShell>
	);
}
