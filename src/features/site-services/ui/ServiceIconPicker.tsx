"use client";

import { cn } from "@/shared/lib/cn";
import {
	SERVICE_ICON_IDS,
	SERVICE_ICON_LABELS,
	type ServiceIconId,
} from "@/shared/site-services/icons";
import { ServiceIcon } from "@/shared/site-services/ServiceIcon";

type Props = { value: string; onChange: (icon: ServiceIconId) => void };

export function ServiceIconPicker({ value, onChange }: Props) {
	return (
		<div role="group" aria-label="Ícono" className="flex flex-wrap gap-1.5">
			{SERVICE_ICON_IDS.map((id) => (
				<button
					key={id}
					type="button"
					aria-pressed={value === id}
					aria-label={SERVICE_ICON_LABELS[id]}
					title={SERVICE_ICON_LABELS[id]}
					onClick={() => onChange(id)}
					className={cn(
						"grid size-9 place-items-center rounded-md border transition-colors",
						value === id
							? "border-brand bg-brand/10 text-brand-ink"
							: "border-line bg-surface-2 text-ink-2 hover:text-ink",
					)}
				>
					<ServiceIcon id={id} />
				</button>
			))}
		</div>
	);
}
