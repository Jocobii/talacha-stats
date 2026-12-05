"use client";

/**
 * AdminShell.tsx
 *
 * Client component que renderiza el sidebar + el área de contenido.
 * El layout (server component) hace la auth y le pasa el user/city como props.
 *
 * Características:
 *  • Sidebar oscuro fijo en desktop (244px / 64px colapsado)
 *  • Drawer con overlay en mobile (<768px)
 *  • Navegación agrupada (Principal / Gestión / Organización / Administración)
 *  • Footer con popover único (ciudad activa, tema, usuario, cerrar sesión)
 *  • Iconos de lucide-react
 *  • Estado activo basado en usePathname()
 *  • Tooltips automáticos en modo colapsado
 *  • Persiste el estado colapsado en localStorage
 */

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { apiFetch } from "@/shared/api/client";
import { EASE_PREMIUM } from "@/shared/lib/motion";
import {
	Home,
	Building2,
	Trophy,
	Users,
	UserCircle,
	UserPlus,
	UserCog,
	CheckCircle2,
	MapPin,
	CalendarDays,
	Palette,
	Settings,
	Ban,
	LogOut,
	Menu,
	X,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	Search,
	Check,
	Sun,
	Moon,
	LifeBuoy,
	type LucideIcon,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { MEXICO_CITIES } from "@/shared/lib/cities";
import { useTheme } from "@/shared/theme/ThemeProvider";

// Badge "NUEVO" visible durante los primeros 14 días desde el release del módulo.
const CANCHAS_RELEASE_DATE = new Date("2026-05-18");
const CANCHAS_NUEVO_UNTIL = new Date(CANCHAS_RELEASE_DATE.getTime() + 14 * 24 * 60 * 60 * 1000);
const showCanchasNuevo = new Date() < CANCHAS_NUEVO_UNTIL;

type UserShape = {
	id: string;
	email: string;
	role: "owner" | "organizer" | string;
	organizationId?: string | null;
	name?: string | null;
};

type NavItem = {
	href: string;
	label: string;
	icon: LucideIcon;
	badge?: string;
	exact?: boolean;
};

type NavGroup = { label: string; items: NavItem[] };

// ── Logo SVG ──────────────────────────────────────────────────────────────────

function LogoMark({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 28 28" className={cn("shrink-0", className)} fill="none">
			<rect x="3" y="17" width="4" height="8" rx="1" fill="#00E676" />
			<rect x="9" y="13" width="4" height="12" rx="1" fill="#00E676" />
			<rect x="15" y="8" width="4" height="17" rx="1" fill="#00E676" />
			<rect x="21" y="4" width="4" height="21" rx="1" fill="#00E676" />
		</svg>
	);
}

// ── Shell principal ───────────────────────────────────────────────────────────

export default function AdminShell({
	user,
	activeCity,
	trialBanner,
	children,
}: {
	user: UserShape;
	activeCity: string;
	trialBanner?: ReactNode;
	children: ReactNode;
}) {
	const pathname = usePathname();

	const [collapsed, setCollapsed] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);
	const [isMobile, setIsMobile] = useState(false);

	// Persist collapsed state
	useEffect(() => {
		const saved = localStorage.getItem("admin_sidebar_collapsed");
		// eslint-disable-next-line react-hooks/set-state-in-effect
		if (saved === "1") setCollapsed(true);
	}, []);

	useEffect(() => {
		localStorage.setItem("admin_sidebar_collapsed", collapsed ? "1" : "0");
	}, [collapsed]);

	// Track viewport
	useEffect(() => {
		const handler = () => {
			const mobile = window.innerWidth < 768;
			setIsMobile(mobile);
			if (!mobile) setMobileOpen(false);
		};
		handler();
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);

	// Close drawer on route change
	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setMobileOpen(false);
	}, [pathname]);

	const isOwner = user.role === "owner";

	const coreItems: NavItem[] = [
		{ href: "/admin", label: "Dashboard", icon: Home, exact: true },
		{
			href: "/admin/organizacion/canchas",
			label: "Canchas",
			icon: MapPin,
			badge: showCanchasNuevo ? "NUEVO" : undefined,
		},
		{ href: "/admin/venues/calendar", label: "Calendario canchas", icon: CalendarDays },
	];

	const gestionItems: NavItem[] = isOwner
		? [
				{ href: "/admin/registro", label: "Registro", icon: UserPlus },
				{ href: "/admin/organizations", label: "Organizaciones", icon: Building2 },
				{ href: "/admin/leagues", label: "Ligas", icon: Trophy },
				{ href: "/admin/teams", label: "Equipos", icon: Users },
				{ href: "/admin/players", label: "Jugadores", icon: UserCircle },
				{ href: "/admin/suspensiones", label: "Suspensiones", icon: Ban },
			]
		: [
				{ href: "/admin/players", label: "Jugadores", icon: UserCircle },
				{ href: "/admin/leagues", label: "Ligas", icon: Trophy },
				{ href: "/admin/teams", label: "Equipos", icon: Users },
				{ href: "/admin/suspensiones", label: "Suspensiones", icon: Ban },
			];

	// El hub /admin/organizacion (docs/ORG-PROFILE-HUB.md) ya está construido —
	// tabs General/Tema/Reglamento/Sorteo/Canchas/Miembros. "Configuración" abre
	// el hub en su tab General; "Identidad visual" es un atajo directo al tab
	// Tema (mismo patrón que "Canchas" en Principal, que también es un tab del hub).
	const organizacionItems: NavItem[] = [
		{ href: "/admin/organizacion/tema", label: "Identidad visual", icon: Palette },
		{ href: "/admin/organizacion", label: "Configuración", icon: Settings, exact: true },
	];

	// Visible para todos los roles — docs/SOPORTE-CONTACTO.md
	const ayudaItems: NavItem[] = [{ href: "/admin/soporte", label: "Soporte", icon: LifeBuoy }];

	const navGroups: NavGroup[] = [
		{ label: "Principal", items: coreItems },
		{ label: "Gestión", items: gestionItems },
		{ label: "Organización", items: organizacionItems },
		...(isOwner
			? [
					{
						label: "Administración",
						items: [
							{ href: "/admin/users", label: "Usuarios", icon: UserCog },
							{ href: "/admin/verifications", label: "Verificaciones", icon: CheckCircle2 },
							{ href: "/admin/temas", label: "Temas", icon: Palette },
						],
					} as NavGroup,
				]
			: []),
		{ label: "Ayuda", items: ayudaItems },
	];

	const isActive = (item: NavItem) =>
		item.exact ? pathname === item.href : pathname.startsWith(item.href);

	const sidebarW = collapsed && !isMobile ? 64 : 244;

	const initials =
		(user.name || user.email)
			.split(/[\s@.]+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0]?.toUpperCase() ?? "")
			.join("") || "U";
	const displayName = user.name || user.email.split("@")[0];

	return (
		<div className="flex h-screen overflow-hidden bg-pitch">
			{/* Mobile overlay */}
			{isMobile && mobileOpen && (
				<div className="fixed inset-0 bg-black/60 z-40" onClick={() => setMobileOpen(false)} />
			)}

			{/* Sidebar */}
			<aside
				className={cn(
					"flex flex-col h-screen z-50 shrink-0 overflow-hidden",
					"bg-surface/40 border-r border-line",
					"transition-[width,transform] duration-150 ease-out",
					isMobile
						? cn(
								"fixed left-0 top-0 bottom-0 w-[244px]",
								mobileOpen ? "translate-x-0" : "-translate-x-full",
							)
						: "",
				)}
				style={!isMobile ? { width: `${sidebarW}px` } : undefined}
			>
				{/* Logo header */}
				<div
					className={cn(
						"flex items-center h-14 border-b border-line shrink-0",
						collapsed && !isMobile ? "justify-center px-0" : "justify-between pl-4 pr-3",
					)}
				>
					<Link href="/admin" className="flex items-center gap-2 min-w-0 overflow-hidden">
						<LogoMark className="w-7 h-7" />
						{(!collapsed || isMobile) && (
							<span className="font-display font-black text-[18px] tracking-tight text-ink whitespace-nowrap">
								Talacha<span className="text-brand-ink">Stats</span>
							</span>
						)}
					</Link>

					{isMobile ? (
						<button
							onClick={() => setMobileOpen(false)}
							className="w-8 h-8 grid place-items-center rounded-md text-ink-3 hover:text-ink hover:bg-surface transition"
							aria-label="Cerrar menú"
						>
							<X size={16} strokeWidth={2} />
						</button>
					) : (
						<button
							onClick={() => setCollapsed((c) => !c)}
							className="w-7 h-7 grid place-items-center rounded-md text-ink-3 hover:text-ink hover:bg-surface transition shrink-0"
							title={collapsed ? "Expandir" : "Colapsar"}
						>
							{collapsed ? (
								<ChevronRight size={14} strokeWidth={2} />
							) : (
								<ChevronLeft size={14} strokeWidth={2} />
							)}
						</button>
					)}
				</div>

				{/* Navigation */}
				<nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-5 admin-scrollbar">
					{navGroups.map((group) => (
						<div key={group.label} className="flex flex-col gap-1">
							{collapsed && !isMobile ? (
								<div className="h-px bg-line mx-1 mb-1" />
							) : (
								<p className="px-2 mb-1 text-[10.5px] font-semibold tracking-[0.18em] uppercase text-ink-3">
									{group.label}
								</p>
							)}
							{group.items.map((item) => (
								<NavLink
									key={item.href}
									item={item}
									active={isActive(item)}
									collapsed={collapsed && !isMobile}
								/>
							))}
						</div>
					))}
				</nav>

				{/* Footer */}
				<div
					className={cn("border-t border-line shrink-0", collapsed && !isMobile ? "p-2" : "p-2.5")}
				>
					<AccountMenu
						user={{ name: displayName, email: user.email, initials }}
						activeCity={activeCity}
						collapsed={collapsed && !isMobile}
					/>
				</div>
			</aside>

			{/* Main area */}
			<div className="flex-1 flex flex-col overflow-hidden min-w-0">
				{/* Mobile topbar */}
				{isMobile && (
					<header className="h-14 bg-pitch border-b border-line flex items-center px-4 gap-3 shrink-0 z-20">
						<button
							onClick={() => setMobileOpen(true)}
							className="w-9 h-9 grid place-items-center rounded-md text-ink-2 hover:text-ink hover:bg-surface"
							aria-label="Abrir menú"
						>
							<Menu size={18} strokeWidth={1.75} />
						</button>
						<Link href="/admin" className="flex items-center gap-2 flex-1">
							<LogoMark className="w-6 h-6" />
							<span className="font-display font-black text-[18px] tracking-tight text-ink">
								Talacha<span className="text-brand-ink">Stats</span>
							</span>
						</Link>
					</header>
				)}

				{/* Trial banner */}
				{trialBanner}

				{/* Page content */}
				<div className="flex-1 overflow-hidden">
					<main className="h-full overflow-y-auto overflow-x-hidden">
						<div className="w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">{children}</div>
					</main>
				</div>
			</div>

			<style jsx global>{`
				.admin-scrollbar::-webkit-scrollbar {
					width: 3px;
				}
				.admin-scrollbar::-webkit-scrollbar-track {
					background: transparent;
				}
				.admin-scrollbar::-webkit-scrollbar-thumb {
					background: rgba(255, 255, 255, 0.08);
					border-radius: 2px;
				}
			`}</style>
		</div>
	);
}

// ── NavLink ───────────────────────────────────────────────────────────────────

function NavLink({
	item,
	active,
	collapsed,
}: {
	item: NavItem;
	active: boolean;
	collapsed: boolean;
}) {
	const Icon = item.icon;
	return (
		<Link
			href={item.href}
			title={collapsed ? item.label : undefined}
			className={cn(
				"relative group flex items-center gap-2.5 h-9 rounded-md transition-colors text-[13.5px]",
				collapsed ? "justify-center px-0 w-9 mx-auto" : "px-2.5",
				active
					? "bg-brand/10 text-brand-ink font-semibold"
					: "text-ink-2 hover:text-ink hover:bg-surface font-medium",
			)}
		>
			{/* Barra activa vertical */}
			{active && !collapsed && (
				<span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-brand" />
			)}

			<Icon size={16} strokeWidth={active ? 2 : 1.75} className="shrink-0" />

			{!collapsed && <span className="flex-1 whitespace-nowrap truncate">{item.label}</span>}

			{!collapsed && item.badge && (
				<span className="text-[10px] font-bold px-1.5 py-px rounded-full bg-brand text-pitch shrink-0">
					{item.badge}
				</span>
			)}

			{/* Tooltip colapsado */}
			{collapsed && (
				<span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-surface-2 border border-line text-ink text-[12px] font-semibold px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-50">
					{item.label}
					{item.badge ? ` (${item.badge})` : ""}
				</span>
			)}
		</Link>
	);
}

// ── Account menu (ciudad + tema + usuario + logout, un solo popover) ──────────

function AccountMenu({
	user,
	activeCity,
	collapsed,
}: {
	user: { name: string; email: string; initials: string };
	activeCity: string;
	collapsed: boolean;
}) {
	const router = useRouter();
	const { mode, setMode } = useTheme();

	const [open, setOpen] = useState(false);
	const [view, setView] = useState<"menu" | "city">("menu");
	const [query, setQuery] = useState("");
	const [busy, setBusy] = useState(false);
	const [exiting, setExiting] = useState(false);
	// El popover se pinta en un portal (document.body) porque el <aside> usa
	// overflow-hidden para animar el ancho al colapsar/expandir — un popover
	// absolute normal quedaría recortado ahí, y con el sidebar colapsado (64px)
	// eso hacía inalcanzables las opciones (cerrar sesión incluido).
	const triggerRef = useRef<HTMLButtonElement>(null);
	const popRef = useRef<HTMLDivElement>(null);
	const [coords, setCoords] = useState<{ left: number; bottom: number } | null>(null);

	useEffect(() => {
		if (!open) return;
		const handler = (e: MouseEvent) => {
			const target = e.target as Node;
			if (triggerRef.current?.contains(target)) return;
			if (popRef.current?.contains(target)) return;
			setOpen(false);
			setView("menu");
			setQuery("");
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, [open]);

	useEffect(() => {
		if (!open || !triggerRef.current) return;
		const updatePosition = () => {
			const rect = triggerRef.current!.getBoundingClientRect();
			setCoords({
				left: collapsed ? rect.right + 8 : rect.left,
				bottom: window.innerHeight - rect.top + 8,
			});
		};
		updatePosition();
		window.addEventListener("resize", updatePosition);
		window.addEventListener("scroll", updatePosition, true);
		return () => {
			window.removeEventListener("resize", updatePosition);
			window.removeEventListener("scroll", updatePosition, true);
		};
	}, [open, collapsed]);

	const filtered = query.trim()
		? MEXICO_CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase()))
		: MEXICO_CITIES;

	async function selectCity(city: string) {
		setOpen(false);
		setView("menu");
		setQuery("");
		if (city === activeCity) return;
		try {
			const result = await apiFetch("/api/auth/city", { method: "POST", body: { city } });
			if (result.ok) window.location.reload();
		} catch (networkError) {
			console.error("[AdminShell] selectCity", networkError);
		}
	}

	async function handleLogout() {
		setBusy(true);
		setExiting(true);
		try {
			await apiFetch("/api/auth/logout", { method: "POST" });
		} catch (networkError) {
			// §18.4 — aunque falle el logout en red, igual llevamos al usuario a /login.
			console.error("[AdminShell] logout", networkError);
		}
		// Deja respirar la animación de salida (~550ms) antes de navegar.
		setTimeout(() => router.push("/login"), 550);
	}

	const popover =
		open && coords
			? createPortal(
					<div
						ref={popRef}
						style={{ left: coords.left, bottom: coords.bottom }}
						className="fixed w-[244px] bg-surface-2 border border-line rounded-xl shadow-2xl overflow-hidden z-70"
					>
						{view === "menu" ? (
							<>
								<div className="px-3.5 py-3 border-b border-line">
									<div className="text-[13px] font-semibold text-ink truncate">{user.name}</div>
									<div className="text-[11.5px] text-ink-3 truncate">{user.email}</div>
								</div>

								<button
									onClick={() => setView("city")}
									className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-surface transition"
								>
									<MapPin size={14} strokeWidth={1.75} className="text-brand-ink shrink-0" />
									<span className="flex-1 min-w-0">
										<div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3 leading-none">
											Ciudad activa
										</div>
										<div className="text-[13px] font-semibold text-ink mt-0.5 truncate">
											{activeCity}
										</div>
									</span>
									<ChevronRight size={13} strokeWidth={2} className="text-ink-3 shrink-0" />
								</button>

								<div className="px-3.5 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">
									Tema
								</div>
								<div className="flex gap-1.5 px-2.5 pb-2.5">
									{(
										[
											["light", Sun, "Claro"],
											["dark", Moon, "Oscuro"],
										] as const
									).map(([val, IconC, label]) => {
										const selected = mode === val;
										return (
											<button
												key={val}
												onClick={() => setMode(val)}
												className={cn(
													"flex-1 flex items-center justify-center gap-1.5 h-8 rounded-md text-[12.5px] font-semibold border transition",
													selected
														? "border-brand bg-brand/10 text-brand-ink"
														: "border-line text-ink-2 hover:text-ink",
												)}
											>
												<IconC size={13} />
												{label}
											</button>
										);
									})}
								</div>

								<div className="h-px bg-line" />

								<Link
									href="/admin/soporte"
									onClick={() => setOpen(false)}
									className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-ink-2 hover:bg-surface hover:text-ink transition"
								>
									<LifeBuoy size={14} strokeWidth={1.75} />
									<span className="text-[13px] font-semibold">Contactar soporte</span>
								</Link>

								<div className="h-px bg-line" />

								<button
									onClick={handleLogout}
									disabled={busy}
									className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
								>
									<LogOut size={14} strokeWidth={1.75} />
									<span className="text-[13px] font-semibold">
										{busy ? "Saliendo…" : "Cerrar sesión"}
									</span>
								</button>
							</>
						) : (
							<>
								<div className="flex items-center gap-2 px-2.5 py-2.5 border-b border-line">
									<button
										onClick={() => {
											setView("menu");
											setQuery("");
										}}
										className="p-1 text-ink-2 hover:text-ink"
										aria-label="Volver"
									>
										<ChevronLeft size={15} strokeWidth={2.25} />
									</button>
									<div className="relative flex-1">
										<Search
											size={12}
											className="absolute left-2 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
										/>
										<input
											autoFocus
											type="search"
											value={query}
											onChange={(e) => setQuery(e.target.value)}
											placeholder="Buscar ciudad…"
											className="w-full bg-surface border border-line rounded-md text-ink text-[12.5px] placeholder:text-ink-3 pl-6 pr-2 py-1.5 outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30"
										/>
									</div>
								</div>
								<div className="max-h-56 overflow-y-auto py-1">
									{filtered.length === 0 ? (
										<div className="px-3.5 py-2 text-[13px] text-ink-3 text-center">
											Sin resultados
										</div>
									) : (
										filtered.map((city) => (
											<button
												key={city}
												onClick={() => selectCity(city)}
												className={cn(
													"w-full flex items-center justify-between px-3.5 py-2 text-[13px] text-left transition",
													city === activeCity
														? "bg-brand/10 text-brand-ink"
														: "text-ink-2 hover:bg-surface hover:text-ink",
												)}
											>
												{city}
												{city === activeCity && <Check size={12} strokeWidth={2.5} />}
											</button>
										))
									)}
								</div>
							</>
						)}
					</div>,
					document.body,
				)
			: null;

	return (
		<div className="relative">
			{popover}

			<button
				ref={triggerRef}
				onClick={() => setOpen((v) => !v)}
				className={cn(
					"w-full flex items-center gap-2.5 rounded-md border transition",
					collapsed ? "justify-center py-1.5" : "px-2 py-2",
					open ? "border-line-2 bg-surface-2" : "border-transparent hover:bg-surface-2",
				)}
				aria-expanded={open}
			>
				<span className="w-7 h-7 rounded-md bg-brand/15 text-brand-ink font-display font-bold text-[11px] grid place-items-center shrink-0 tracking-tight">
					{user.initials}
				</span>
				{!collapsed && (
					<>
						<span className="flex-1 min-w-0 text-left">
							<div className="text-[12.5px] font-semibold text-ink truncate leading-tight">
								{user.name}
							</div>
							<div className="text-[11px] text-ink-3 truncate mt-0.5">{activeCity}</div>
						</span>
						<ChevronUp
							size={13}
							strokeWidth={2}
							className={cn("text-ink-3 shrink-0 transition-transform", open && "rotate-180")}
						/>
					</>
				)}
			</button>

			{exiting && (
				<motion.div
					className="fixed inset-0 z-[60] grid place-items-center bg-pitch"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.4, ease: EASE_PREMIUM }}
				>
					<motion.div
						className="flex flex-col items-center gap-3"
						initial={{ opacity: 0, scale: 0.96 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.4, ease: EASE_PREMIUM, delay: 0.08 }}
					>
						<LogOut size={20} strokeWidth={1.75} className="text-ink-3" />
						<p className="text-sm text-ink-2">Cerrando sesión…</p>
					</motion.div>
				</motion.div>
			)}
		</div>
	);
}
