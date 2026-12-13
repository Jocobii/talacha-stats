import { Input } from "@/shared/ui/Input";

type Props = {
	value: string;
	label: string;
	placeholder: string;
	onChange: (value: string) => void;
};

export function TeamSearch({ value, label, placeholder, onChange }: Props) {
	return (
		<Input
			type="search"
			aria-label={label}
			placeholder={placeholder}
			value={value}
			onChange={(e) => onChange(e.target.value)}
			autoComplete="off"
			className="h-11"
		/>
	);
}
