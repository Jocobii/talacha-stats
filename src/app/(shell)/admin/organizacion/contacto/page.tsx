/**
 * /admin/organizacion/contacto — contacto público de la organización.
 * Módulo core (sin entitlement). Mismo patrón de resolución que /tema.
 */

import { redirect } from "next/navigation";
import { findOrgContactByOrgId } from "@/entities/organization";
import { OrgContactPanel, mapContactToForm } from "@/features/organization-contact";
import { resolveHubOrg } from "../resolve-org";
import { OrgHubShell } from "../OrgHubShell";
import { OrgPicker } from "../OrgPicker";

type Props = { searchParams: Promise<{ org?: string }> };

export default async function OrgContactPage({ searchParams }: Props) {
	const { org: orgSlug } = await searchParams;
	const { user, org } = await resolveHubOrg(orgSlug);

	if (!org) {
		if (user.role === "owner") return <OrgPicker />;
		redirect("/admin");
	}

	const contact = await findOrgContactByOrgId(org.id);

	return (
		<OrgHubShell org={org} isOwner={user.role === "owner"}>
			<div className="space-y-6">
				<p className="text-sm text-ink-2">
					Datos de contacto de <span className="font-medium text-ink">{org.name}</span>. Es lo que
					verán los jugadores en tu página pública (/org/{org.slug}). Todo es opcional.
				</p>
				<OrgContactPanel organizationId={org.id} initial={mapContactToForm(contact)} />
			</div>
		</OrgHubShell>
	);
}
