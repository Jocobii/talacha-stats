import {
	SUPPORT_CHECKLIST,
	SUPPORT_RESPONSE_TIME,
	SUPPORT_TOPICS,
	SUPPORT_TOPIC_LABELS,
} from "../constants";
import type { SupportContext, SupportTopicOption, SupportUser, SupportView } from "../types";
import { buildSupportMailto } from "./build-support-mailto";

export type MapSupportViewParams = {
	supportEmail: string;
	user: SupportUser & { id: string };
	organization: { id: string; name: string } | null;
	context: SupportContext;
};

const TOPIC_OPTIONS: readonly SupportTopicOption[] = SUPPORT_TOPICS.map((value) => ({
	value,
	label: SUPPORT_TOPIC_LABELS[value],
}));

/** Puente DTO → ViewModel: lo único que `SupportCard` necesita, ya armado. */
export function mapSupportView(params: MapSupportViewParams): SupportView {
	const { supportEmail, user, organization, context } = params;

	const mailtoHref = buildSupportMailto({
		supportEmail,
		organizationName: organization?.name ?? null,
		organizationId: organization?.id ?? null,
		userEmail: user.email,
		userId: user.id,
		role: user.role,
		fromPath: context.fromPath,
		topic: context.topic,
	});

	return {
		email: supportEmail,
		mailtoHref,
		initialTopic: context.topic,
		fromPath: context.fromPath,
		topicOptions: TOPIC_OPTIONS,
		responseTime: SUPPORT_RESPONSE_TIME,
		checklist: SUPPORT_CHECKLIST,
	};
}
