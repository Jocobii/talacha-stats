import type { ReactNode } from "react";
import Link from "next/link";
import { Center, Stack, Typography } from "@/shared/ui";
import { LOGIN_PATH } from "../constants";

/** Contenedor de las pantallas de recuperación: mismo marco centrado que /verify-email. */
export function RecoveryShell({ children }: { children: ReactNode }) {
	return (
		<Center className="min-h-screen bg-pitch px-4 py-10">
			<Stack gap="lg" className="w-full max-w-sm">
				<Link href={LOGIN_PATH} className="self-center">
					<span className="font-display text-xl font-black tracking-tight text-ink">
						TALACHA<span className="text-brand-ink">STATS</span>
					</span>
				</Link>
				{children}
				<Typography variant="caption" tone="ink-3" className="text-center">
					TalachaStats · Estadísticas para ligas locales
				</Typography>
			</Stack>
		</Center>
	);
}
