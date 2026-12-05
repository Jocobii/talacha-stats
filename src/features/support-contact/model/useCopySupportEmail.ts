import { useState } from "react";
import { notify } from "@/shared/lib/notify";

/**
 * Copia el correo de soporte al portapapeles, con feedback obligatorio
 * (§7.2b): toast de éxito o de error, nunca una acción muda.
 */
export function useCopySupportEmail(email: string) {
	const [copied, setCopied] = useState(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(email);
			setCopied(true);
			notify.success("Correo copiado");
			setTimeout(() => setCopied(false), 2200);
		} catch {
			notify.error("No se pudo copiar el correo");
		}
	}

	return { copied, copy };
}
