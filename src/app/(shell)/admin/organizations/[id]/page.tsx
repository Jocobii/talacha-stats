import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/shared/lib/auth";
import { getOrganizationWithDetails } from "@/entities/organization";
import { listOrgEntitlementRows } from "@/entities/entitlement";
import { listUsers } from "@/entities/user";
import { getOrgEntitlements, mapEntitlementAdminView } from "@/features/entitlements";
import { OrgEntitlementsPanel } from "@/features/entitlements/ui/OrgEntitlementsPanel";
import OrganizationDetailClient from "./OrganizationDetailClient";

async function loadEntitlementsView(organizationId: string) {
	const [rows, effective] = await Promise.all([
		listOrgEntitlementRows(organizationId),
		getOrgEntitlements(organizationId),
	]);
	return mapEntitlementAdminView({ rows, effective, now: new Date() });
}

export default async function OrganizationDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const session = await getSessionUser();
	if (!session) redirect("/login");

	// Organizer solo puede ver su propia org
	if (session.role !== "owner" && session.organizationId !== id) {
		redirect("/admin/organizations");
	}

	const org = await getOrganizationWithDetails(id);
	if (!org) notFound();

	// Solo el owner puede ver la lista completa de usuarios para asignar miembros
	const allUsers =
		session.role === "owner"
			? (await listUsers()).filter((u) => u.role === "organizer" && u.active)
			: [];

	// Solo el owner asigna módulos: la sección y su lectura no existen para el organizer.
	const entitlementsView = session.role === "owner" ? await loadEntitlementsView(org.id) : null;

	return (
		<div>
			<div className="mb-6">
				<Link href="/admin/organizations" className="text-sm text-ink-2 hover:underline">
					← Organizaciones
				</Link>
				<div className="flex items-start gap-4 mt-2">
					{org.logoUrl ? (
						<Image src={org.logoUrl} alt={org.name} className="w-14 h-14 rounded-xl object-cover" />
					) : (
						<div className="w-14 h-14 rounded-xl bg-brand/15 flex items-center justify-center flex-shrink-0">
							<span className="text-brand-ink font-bold text-2xl">
								{org.name.charAt(0).toUpperCase()}
							</span>
						</div>
					)}
					<div>
						<h1 className="text-2xl font-bold text-ink">{org.name}</h1>
						<p className="text-sm text-ink-3">
							{org.city} · /{org.slug}
						</p>
					</div>
				</div>
			</div>

			<OrganizationDetailClient
				org={org}
				allUsers={allUsers.map((u) => ({ id: u.id, name: u.name, email: u.email }))}
				isOwner={session.role === "owner"}
			/>

			{entitlementsView && <OrgEntitlementsPanel view={entitlementsView} orgId={org.id} />}
		</div>
	);
}
