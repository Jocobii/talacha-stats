import type { Metadata } from "next";
import { ForgotPasswordFlow, RecoveryShell } from "@/features/password-recovery";

export const metadata: Metadata = {
	title: "Recuperar contraseña · TalachaStats",
	robots: { index: false },
};

interface PageProps {
	searchParams: Promise<Record<string, string | undefined>>;
}

/** Paso 1 de recuperación. `?email=` llega prellenado desde /login. */
export default async function ForgotPasswordPage({ searchParams }: PageProps) {
	const { email } = await searchParams;
	return (
		<RecoveryShell>
			<ForgotPasswordFlow initialEmail={email ?? ""} />
		</RecoveryShell>
	);
}
