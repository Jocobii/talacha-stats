import Link from "next/link";
import { Clock } from "lucide-react";
import { Stack } from "@/shared/ui";
import { FORGOT_PASSWORD_PATH, LOGIN_PATH, RESET_LINK_EXPIRES_LABEL } from "../constants";
import { RecoveryHeading } from "./RecoveryHeading";

/** Token ausente, vencido o ya usado. Mismo estado que "Enlace expirado" de /verify-email. */
export function ResetLinkExpired() {
	return (
		<Stack gap="lg">
			<RecoveryHeading icon={Clock} title="Enlace expirado" tone="warn">
				Este enlace ya no es válido. Los enlaces duran {RESET_LINK_EXPIRES_LABEL} y solo sirven una
				vez; si pediste otro después, usa el más reciente.
			</RecoveryHeading>
			<Link
				href={FORGOT_PASSWORD_PATH}
				className="block w-full rounded-xl bg-brand py-3 text-center text-sm font-bold text-pitch transition hover:bg-brand-dim"
			>
				Pedir un enlace nuevo
			</Link>
			<Link
				href={LOGIN_PATH}
				className="text-center text-[13.5px] font-semibold text-brand-ink hover:text-brand-dim"
			>
				← Volver a iniciar sesión
			</Link>
		</Stack>
	);
}
