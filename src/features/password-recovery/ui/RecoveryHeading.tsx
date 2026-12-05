import type { ComponentType, ReactNode } from "react";
import { Stack, Typography } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

type IconC = ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;

type RecoveryHeadingProps = {
	icon: IconC;
	title: string;
	children: ReactNode;
	tone?: "brand" | "warn";
};

const ICON_BOX: Record<NonNullable<RecoveryHeadingProps["tone"]>, string> = {
	brand: "bg-brand/10 border-brand/20 text-brand-ink",
	warn: "bg-amber-500/10 border-amber-500/20 text-amber-500",
};

/** Ícono + título + texto, igual que los estados de /verify-email. */
export function RecoveryHeading({
	icon: Icon,
	title,
	children,
	tone = "brand",
}: RecoveryHeadingProps) {
	return (
		<Stack gap="sm" align="center" className="text-center">
			<span className={cn("grid h-14 w-14 place-items-center rounded-2xl border", ICON_BOX[tone])}>
				<Icon size={28} strokeWidth={2} />
			</span>
			<Typography variant="h2">{title}</Typography>
			<Typography variant="bodySm" tone="ink-2" className="leading-relaxed">
				{children}
			</Typography>
		</Stack>
	);
}
