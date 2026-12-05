import { SUPPORT_TOPIC_LABELS, type SupportTopicValue } from "../constants";
import { NO_ORGANIZATION_LABEL, buildSupportSubject } from "./support-subject";

export type BuildSupportEmailParams = {
	organization: { id: string; name: string } | null;
	user: { id: string; name: string; email: string; role: "owner" | "organizer" };
	topic: SupportTopicValue;
	message: string;
	fromPath: string;
	/** Inyectable para pruebas deterministas. Default: `new Date()`. */
	now?: Date;
};

/** Datos ya resueltos del correo — el HTML lo pinta `supportRequestEmailHtml`. */
export type SupportEmailContent = {
	subject: string;
	template: {
		topicLabel: string;
		message: string;
		organization: string;
		userName: string;
		userEmail: string;
		userId: string;
		role: string;
		fromPath: string;
		sentAt: string;
	};
};

/** Función pura: contexto del organizador → asunto + datos de la plantilla. */
export function buildSupportEmail(params: BuildSupportEmailParams): SupportEmailContent {
	const { organization, user, topic, message, fromPath, now = new Date() } = params;

	return {
		subject: buildSupportSubject(organization?.name ?? null, topic),
		template: {
			topicLabel: SUPPORT_TOPIC_LABELS[topic],
			message,
			organization: organization
				? `${organization.name} (${organization.id})`
				: NO_ORGANIZATION_LABEL,
			userName: user.name,
			userEmail: user.email,
			userId: user.id,
			role: user.role,
			fromPath,
			sentAt: now.toISOString(),
		},
	};
}
