import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/shared/i18n/routing";
import { classifyHost } from "@/shared/tenant/host";

const SESSION_COOKIE = "ts_session";

// "/cedula" = hojas imprimibles (docs/PLAN-CEDULA-IMPRESA.md) — viven en
// app/(print), fuera de [locale] (español-only, igual que /admin), y
// requieren sesión igual que el resto del panel. Sin este prefijo, next-intl
// las trataba como superficie pública e intentaba reescribirlas a
// /[locale]/cedula/... (que no existe) → 404 antes de llegar a la página.
const PROTECTED_PREFIXES = ["/admin", "/onboarding", "/cedula"];
const AUTH_PAGES = ["/login", "/register", "/verify-email", "/forgot-password"];
// Páginas de auth que funcionan con o sin sesión (no redirigen a /admin): el
// enlace del correo de recuperación debe servir aunque haya una sesión abierta.
// Igual que AUTH_PAGES, son español-only y nunca pasan por next-intl.
const OPEN_AUTH_PAGES = ["/reset-password"];

// next-intl: negociación de locale + rewrite al segmento [locale] (docs/I18N-PLAN.md §5).
const handleI18nRouting = createMiddleware(routing);

function isProtectedRoute(pathname: string): boolean {
	return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isAuthPage(pathname: string): boolean {
	return AUTH_PAGES.some((page) => pathname.startsWith(page));
}

function isOpenAuthPage(pathname: string): boolean {
	return OPEN_AUTH_PAGES.some((page) => pathname.startsWith(page));
}

// Ranking, análisis y perfil global de jugador del sitio principal, desactivados por ahora (se rehacen a
// futuro). Para reactivarlos, borrar esta regla. Los sitios de org no cambian.
const DISABLED_APEX_PATHS =
	/^(\/(?:es|en))?\/(?:ranking|analysis|analisis-excel|player|players)(?:\/|$)/;

// Guard de sesión — SIN cambios de comportamiento respecto al original.
// El admin y las páginas de auth nunca pasan por la negociación de locale:
// son español-only (AGENTS.md §7.2, plan §0).
function guardSession(request: NextRequest): NextResponse {
	const { pathname } = request.nextUrl;
	const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

	if (isProtectedRoute(pathname) && !hasSession) {
		const loginUrl = new URL("/login", request.url);
		loginUrl.searchParams.set("from", pathname);
		return NextResponse.redirect(loginUrl);
	}

	if (isAuthPage(pathname) && hasSession) {
		return NextResponse.redirect(new URL("/admin", request.url));
	}

	return NextResponse.next();
}

// docs/SUBDOMINIOS-MULTITENANT.md §5: la URL canónica de una org es su
// subdominio. `/org/{slug}` en el apex es solo un alias legacy que redirige.
const ORG_PATH_PREFIX = /^\/org\/([^/]+)(\/.*)?$/;

// Preserva protocolo y puerto del request original al saltar de host — así
// un redirect en dev (`http://localhost:3000`) no termina apuntando a
// `https://…` sin puerto, que en local no resuelve a nada.
function sameOriginAuthority(request: NextRequest, hostname: string): string {
	const port = request.nextUrl.port;
	return `${request.nextUrl.protocol}//${hostname}${port ? `:${port}` : ""}`;
}

// Familias de dev — nunca queremos que un navegador cachee PERMANENTEMENTE
// (301) un redirect que apunta a un puerto/host de desarrollo: un 301 se
// queda pegado en el caché HTTP del navegador incluso después de arreglar
// el código o cambiar el env var, y el único síntoma visible es "sigue
// redirigiendo a X" sin ninguna petición nueva en el log del server.
const DEV_ROOT_FAMILIES = new Set(["localhost", "lvh.me"]);

function redirectOrgPathToSubdomain(
	request: NextRequest,
	root: string,
	slug: string,
	rest: string,
): NextResponse {
	const target = new URL(
		`${rest || "/"}${request.nextUrl.search}`,
		sameOriginAuthority(request, `${slug}.${root}`),
	);
	const status = DEV_ROOT_FAMILIES.has(root) ? 307 : 301;
	return NextResponse.redirect(target, status);
}

export function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl;
	const ctx = classifyHost(request.headers.get("host"));

	// Host de org (miliga.talachastats.com, §2.2): el subdominio es un mundo
	// PÚBLICO. El panel/auth nunca vive aquí — se manda al apex (misma
	// familia de dominio que `ctx.root`, nunca un dominio hardcodeado) para
	// no fragmentar la sesión (la cookie ts_session es host-only, §8).
	if (ctx.kind === "org") {
		if (isProtectedRoute(pathname) || isAuthPage(pathname) || isOpenAuthPage(pathname)) {
			return NextResponse.redirect(new URL(pathname, sameOriginAuthority(request, ctx.root)));
		}
		const rewritten = request.nextUrl.clone();
		rewritten.pathname = `/org/${ctx.slug}${pathname === "/" ? "" : pathname}`;
		const rewrittenRequest = new NextRequest(rewritten, request);
		return handleI18nRouting(rewrittenRequest);
	}

	// Subdominio reservado que aún no usamos (api., cdn., etc.) — passthrough.
	// `app.` se reserva para el panel a futuro (§9.1) pero hoy se comporta
	// como apex: cae al bloque de abajo sin `return` anticipado.
	if (ctx.kind === "reserved" && ctx.sub !== "app") {
		return NextResponse.next();
	}

	// 307 (temporal) al inicio: no se renderiza la página ni se consulta la DB.
	const disabled = pathname.match(DISABLED_APEX_PATHS);
	if (disabled) {
		return NextResponse.redirect(new URL(disabled[1] ?? "/", request.url), 307);
	}

	// Apex / `app.`: alias legacy `/org/{slug}` → 301 a su subdominio (§5).
	// Solo si `isRootHost` confirma que este host SÍ es el apex de esa
	// familia de dominio — nunca a ciegas. Sin esto, un `localhost` sin
	// `NEXT_PUBLIC_ROOT_DOMAIN` configurado (o un preview `*.vercel.app`)
	// terminaba redirigido a producción real (bug detectado en desarrollo).
	if (ctx.kind === "apex" && ctx.isRootHost) {
		const orgAlias = pathname.match(ORG_PATH_PREFIX);
		if (orgAlias) {
			return redirectOrgPathToSubdomain(request, ctx.root, orgAlias[1], orgAlias[2] ?? "");
		}
	}

	// Rutas protegidas/auth: se componen ANTES del i18n, nunca junto a él.
	if (isProtectedRoute(pathname) || isAuthPage(pathname)) {
		return guardSession(request);
	}

	if (isOpenAuthPage(pathname)) return NextResponse.next();

	// Todo lo demás (superficie pública): negociación de locale de next-intl.
	// `as-needed` no redirige `/ligas` → `/es/ligas` (verificar con curl -I).
	return handleI18nRouting(request);
}

export const config = {
	// Patrón recomendado por next-intl: todo excepto /api, /_next, /_vercel y
	// archivos con punto (assets estáticos). Cubre también /admin, /onboarding
	// y las páginas de auth — `proxy()` las desvía a `guardSession` arriba,
	// nunca llegan a `handleI18nRouting`.
	matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
