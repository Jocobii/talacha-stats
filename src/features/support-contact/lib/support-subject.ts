import { SUPPORT_TOPIC_LABELS, type SupportTopicValue } from "../constants";

export const NO_ORGANIZATION_LABEL = "Sin organización";

/** Asunto común del correo de soporte y del mailto de respaldo (docs §3.3). */
export function buildSupportSubject(
	organizationName: string | null,
	topic: SupportTopicValue,
): string {
	const orgLabel = organizationName ?? NO_ORGANIZATION_LABEL;
	return `[Soporte TalachaStats] ${orgLabel} — ${SUPPORT_TOPIC_LABELS[topic]}`;
}
