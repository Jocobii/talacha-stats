import {
	Calendar,
	Coffee,
	Dumbbell,
	Flag,
	GraduationCap,
	IdCard,
	Shirt,
	Star,
	Store,
	Trophy,
	Users,
	type LucideIcon,
} from "lucide-react";
import type { ServiceIconId } from "./icons";

const ICONS: Record<ServiceIconId, LucideIcon> = {
	star: Star,
	graduation: GraduationCap,
	trophy: Trophy,
	users: Users,
	flag: Flag,
	shirt: Shirt,
	store: Store,
	coffee: Coffee,
	idcard: IdCard,
	dumbbell: Dumbbell,
	calendar: Calendar,
};

type Props = { id: ServiceIconId; size?: number; strokeWidth?: number; className?: string };

/** Ícono de un servicio por id del catálogo (mapa cerrado: sin ids dinámicos). */
export function ServiceIcon({ id, size = 18, strokeWidth = 1.75, className }: Props) {
	const Icon = ICONS[id];
	return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
