"use client";

import type { ComponentType } from "react";
import { Field } from "@/shared/ui/Field";
import { Input } from "@/shared/ui/Input";
import type { OrgContactFieldErrors, OrgContactFieldName, OrgContactFormValues } from "../types";

type Props = {
	name: OrgContactFieldName;
	label: string;
	placeholder?: string;
	hint?: string;
	icon?: ComponentType<{ size?: number; strokeWidth?: number }>;
	values: OrgContactFormValues;
	errors: OrgContactFieldErrors;
	onChange: (name: OrgContactFieldName, value: string) => void;
};

export function ContactTextField({
	name,
	label,
	placeholder,
	hint,
	icon,
	values,
	errors,
	onChange,
}: Props) {
	return (
		<Field label={label} hint={hint} error={errors[name]}>
			<Input
				icon={icon}
				value={values[name]}
				placeholder={placeholder}
				onChange={(event) => onChange(name, event.target.value)}
			/>
		</Field>
	);
}
