"use client";

import { Controller } from "react-hook-form";
import { Send } from "lucide-react";
import { Button, Field, Inline, Select, Stack, Textarea } from "@/shared/ui";
import { SUPPORT_MESSAGE_MAX_LENGTH, type SupportTopicValue } from "../constants";
import { useSupportForm } from "../model/useSupportForm";
import type { SupportTopicOption } from "../types";

type SupportFormProps = {
	initialTopic: SupportTopicValue;
	fromPath: string;
	topicOptions: readonly SupportTopicOption[];
};

/** Formulario de soporte: tema + mensaje, se envía desde la app (POST /api/support). */
export function SupportForm({ initialTopic, fromPath, topicOptions }: SupportFormProps) {
	const { form, onValid, mutation } = useSupportForm({ initialTopic, fromPath });
	const {
		register,
		control,
		handleSubmit,
		watch,
		formState: { errors },
	} = form;
	const messageLength = watch("message")?.length ?? 0;

	return (
		<form onSubmit={handleSubmit(onValid)} noValidate>
			<Stack gap="md">
				<Field label="Tema" required error={errors.topic?.message}>
					<Controller
						control={control}
						name="topic"
						render={({ field }) => (
							<Select
								name={field.name}
								value={field.value}
								onChange={(e) => field.onChange(e.target.value)}
								onBlur={field.onBlur}
							>
								{topicOptions.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</Select>
						)}
					/>
				</Field>

				<Field
					label="¿En qué te ayudamos?"
					required
					hint={`${messageLength}/${SUPPORT_MESSAGE_MAX_LENGTH}`}
					error={errors.message?.message}
				>
					<Textarea
						rows={6}
						maxLength={SUPPORT_MESSAGE_MAX_LENGTH}
						placeholder="Cuéntanos qué pasó, en qué liga y jornada, y qué intentabas hacer."
						{...register("message")}
					/>
				</Field>

				<Inline justify="end">
					<Button type="submit" icon={Send} loading={mutation.isPending}>
						Enviar mensaje
					</Button>
				</Inline>
			</Stack>
		</form>
	);
}
