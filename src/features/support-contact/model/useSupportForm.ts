"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { SupportTopicValue } from "../constants";
import { SupportRequestSchema, type SupportRequestInput } from "./support-form-schema";
import { useSendSupportRequest } from "./useSendSupportRequest";

type UseSupportFormParams = {
	initialTopic: SupportTopicValue;
	fromPath: string;
};

/** Estado del formulario de soporte: RHF + Zod + mutación. La UI queda tonta (§7.3). */
export function useSupportForm({ initialTopic, fromPath }: UseSupportFormParams) {
	const mutation = useSendSupportRequest();

	const form = useForm<SupportRequestInput>({
		resolver: zodResolver(SupportRequestSchema),
		mode: "onBlur",
		defaultValues: { topic: initialTopic, message: "", fromPath },
	});

	function onValid(values: SupportRequestInput) {
		mutation.mutate(values, {
			// Limpia solo el mensaje: si quiere mandar otro, el tema sigue igual.
			onSuccess: () => form.reset({ ...values, message: "" }),
		});
	}

	return { form, onValid, mutation };
}
