import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";

export type LeaguePill = { id: string; label: string; href: string; active: boolean };

type Props = { pills: LeaguePill[]; ariaLabel: string };

/** Pastillas de liga: el padre solo las monta si hay 2 o más ligas jugando. */
export function LeaguePills({ pills, ariaLabel }: Props) {
	return (
		<nav aria-label={ariaLabel} className="-mx-4 overflow-x-auto px-4">
			<ul className="flex w-max gap-2">
				{pills.map((p) => (
					<li key={p.id}>
						<Link
							href={p.href}
							aria-current={p.active ? "page" : undefined}
							className={cn(
								"inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap",
								p.active
									? "border-brand/60 bg-brand/10 text-brand-ink"
									: "border-line bg-surface text-ink-2 hover:bg-surface-2",
							)}
						>
							{p.label}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
}
