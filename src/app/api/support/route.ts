/**
 * POST /api/support
 * Body: { topic, message, fromPath? }
 *
 * Envía una solicitud de soporte del organizador al buzón de soporte
 * (SUPPORT_EMAIL). Requiere sesión. Ver docs/SOPORTE-CONTACTO.md.
 */
import { apiError, apiSuccess } from "@/types";
import type { SupportRequestSent } from "@/entities/support";
import { getSessionUserFromRequest } from "@/shared/lib/auth";
import { SupportRequestSchema } from "@/features/support-contact";
import { sendSupportRequest } from "@/features/support-contact/send-support-request";

export async function POST(request: Request) {
	const user = await getSessionUserFromRequest(request);
	if (!user) return apiError("No autenticado", 401);

	const body = await request.json().catch(() => ({}));
	const parsed = SupportRequestSchema.safeParse(body);
	if (!parsed.success) {
		return apiError(parsed.error.issues[0]?.message ?? "Solicitud inválida", 400);
	}

	const result = await sendSupportRequest(user, parsed.data);

	switch (result.status) {
		case "sent":
			return apiSuccess<SupportRequestSent>({ sent: true });
		case "rate-limited":
			return apiError(
				`Enviaste varios mensajes seguidos. Intenta de nuevo en ${Math.ceil(result.retryAfterMs / 60000)} min.`,
				429,
			);
		case "send-failed":
			return apiError("No se pudo enviar tu mensaje. Intenta de nuevo en un momento.", 502);
	}
}
