/**
 * /admin/soporte — Contacto de soporte para organizadores.
 *
 * Disponible para todos los roles (owner y organizer). Ver
 * docs/SOPORTE-CONTACTO.md para el plan completo.
 */

import { redirect } from "next/navigation";
import { getSessionUser } from "@/shared/lib/auth";
import { getOrganizationById } from "@/entities/organization";
import { PageHeader, PageShell } from "@/shared/ui";
import {
	SupportCard,
	getSupportEmail,
	mapSupportView,
	parseSupportParams,
} from "@/features/support-contact";

export const metadata = { title: "Soporte · TalachaStats" };

type Props = {
	searchParams: Promise<{ from?: string; topic?: string }>;
};

export default async function SoportePage({ searchParams }: Props) {
	const [user, rawParams] = await Promise.all([getSessionUser(), searchParams]);
	if (!user) redirect("/login");

	const organization = user.organizationId ? await getOrganizationById(user.organizationId) : null;

	const context = parseSupportParams(rawParams);

	const view = mapSupportView({
		supportEmail: getSupportEmail(),
		user: { id: user.id, email: user.email, role: user.role },
		organization: organization ? { id: organization.id, name: organization.name } : null,
		context,
	});

	return (
		<PageShell
			header={
				<PageHeader
					breadcrumb={[{ label: "Dashboard", href: "/admin" }]}
					title="Soporte"
					subtitle="¿Algo no funciona o tienes una duda? Escríbenos."
				/>
			}
		>
			<div className="max-w-xl">
				<SupportCard view={view} />
			</div>
		</PageShell>
	);
}
