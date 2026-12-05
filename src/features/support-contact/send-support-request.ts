import "server-only";

/**
 * features/support-contact/send-support-request.ts
 *
 * SOLO server — importa `@/entities/organization` (BD) y `@/shared/lib/email`
 * (Resend). No se re-exporta desde index.ts (regla del split barrel); el route
 * lo importa por ruta directa.
 */

import { getOrganizationById } from "@/entities/organization";
import type { SessionUser } from "@/shared/lib/auth";
import { sendEmail } from "@/shared/lib/email";
import { supportRequestEmailHtml } from "@/shared/lib/email-templates";
import { buildSupportEmail } from "./lib/build-support-email";
import { getSupportEmail } from "./lib/support-email";
import { parseSupportParams } from "./lib/support-params";
import { checkSupportRateLimit } from "./lib/support-rate-limit";
import type { SupportRequestInput } from "./model/support-form-schema";

export type SendSupportResult =
	{ status: "sent" } | { status: "rate-limited"; retryAfterMs: number } | { status: "send-failed" };

async function loadOrganization(organizationId: string | null) {
	if (!organizationId) return null;
	const org = await getOrganizationById(organizationId);
	return org ? { id: org.id, name: org.name } : null;
}

/** Envía la solicitud de soporte al buzón de soporte, con Reply-To al organizador. */
export async function sendSupportRequest(
	user: SessionUser,
	input: SupportRequestInput,
): Promise<SendSupportResult> {
	const limit = checkSupportRateLimit(user.id);
	if (!limit.allowed) return { status: "rate-limited", retryAfterMs: limit.retryAfterMs };

	// Reusa la misma validación del parámetro de URL: solo rutas /admin.
	const { fromPath } = parseSupportParams({ from: input.fromPath });
	const organization = await loadOrganization(user.organizationId);
	const email = buildSupportEmail({
		organization,
		user,
		topic: input.topic,
		message: input.message,
		fromPath,
	});

	try {
		await sendEmail({
			to: getSupportEmail(),
			subject: email.subject,
			html: supportRequestEmailHtml(email.template),
			sender: "support",
			replyTo: user.email,
		});
		return { status: "sent" };
	} catch (err) {
		console.error("[support] Error enviando solicitud de soporte:", err);
		return { status: "send-failed" };
	}
}
