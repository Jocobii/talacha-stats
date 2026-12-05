/**
 * entities/user/queries.ts
 * Acceso a DB + utilidades de contrasena para usuarios.
 *
 * Hashing: Node.js crypto.scrypt — sin dependencias externas.
 * Format del hash: "{salt}:{derivedKey}" (ambos en hex).
 */

import { eq, and, gt } from "drizzle-orm";
import { scrypt, randomBytes, timingSafeEqual, createHash } from "crypto";
import { promisify } from "util";
import { db, users } from "@/db";
import type { CreateUserInput, UpdateUserInput, UserPublic, RegisterInput } from "./model";

const scryptAsync = promisify(scrypt);

const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24h
/** Debe calzar con el timer de reenvio mostrado en /verify-email y /forgot-password. */
const RESEND_COOLDOWN_MS = 45 * 1000;
/** Enlace de recuperacion de contrasena: corto porque da acceso a la cuenta. */
export const PASSWORD_RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1h

// -- Contrasenyas ---------------------------------------------------------------

export async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(16).toString("hex");
	const derived = (await scryptAsync(password, salt, 64)) as Buffer;
	return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
	const [salt, storedHex] = hash.split(":");
	if (!salt || !storedHex) return false;
	const derived = (await scryptAsync(password, salt, 64)) as Buffer;
	const stored = Buffer.from(storedHex, "hex");
	if (derived.length !== stored.length) return false;
	return timingSafeEqual(derived, stored);
}

// -- Queries -------------------------------------------------------------------

export async function getUserById(id: string) {
	return db.query.users.findFirst({ where: eq(users.id, id) });
}

export async function getUserByEmail(email: string) {
	return db.query.users.findFirst({
		where: eq(users.email, email.toLowerCase().trim()),
	});
}

export async function getUserByVerificationToken(token: string) {
	return db.query.users.findFirst({
		where: and(
			eq(users.emailVerificationToken, token),
			gt(users.emailVerificationExpiresAt, new Date()),
		),
	});
}

export async function listUsers(): Promise<UserPublic[]> {
	const rows = await db.query.users.findMany({
		orderBy: (u, { asc }) => [asc(u.createdAt)],
	});
	return rows.map(toPublic);
}

/**
 * Crea un usuario para registro publico.
 * emailVerified = false, genera token de verificacion valido 24h.
 * Retorna el usuario completo (con token) para enviar el email.
 */
export async function registerUser(input: RegisterInput) {
	const passwordHash = await hashPassword(input.password);
	const token = randomBytes(32).toString("hex");
	const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

	const [user] = await db
		.insert(users)
		.values({
			email: input.email.toLowerCase().trim(),
			passwordHash,
			name: input.name,
			role: "organizer",
			emailVerified: false,
			emailVerificationToken: token,
			emailVerificationExpiresAt: expiresAt,
		})
		.returning();

	return { user: toPublic(user), token };
}

/**
 * Marca el email del usuario como verificado y limpia el token.
 * Debe llamarse despues de validar el token con getUserByVerificationToken.
 */
export async function markEmailVerified(userId: string): Promise<void> {
	await db
		.update(users)
		.set({
			emailVerified: true,
			emailVerificationToken: null,
			emailVerificationExpiresAt: null,
		})
		.where(eq(users.id, userId));
}

export type RenewVerificationResult =
	| { status: "not-found" }
	| { status: "already-verified" }
	| { status: "cooldown"; retryAfterMs: number }
	| { status: "ok"; user: UserPublic; token: string };

/**
 * Regenera el token de verificacion de un usuario no verificado (flujo de reenvio).
 * Respeta un cooldown de RESEND_COOLDOWN_MS derivado de emailVerificationExpiresAt
 * (no requiere columna extra: ultimo envio = expiresAt - VERIFICATION_TOKEN_TTL_MS).
 */
export async function renewVerificationToken(email: string): Promise<RenewVerificationResult> {
	const user = await getUserByEmail(email);
	if (!user) return { status: "not-found" };
	if (user.emailVerified) return { status: "already-verified" };

	if (user.emailVerificationExpiresAt) {
		const lastSentAt = user.emailVerificationExpiresAt.getTime() - VERIFICATION_TOKEN_TTL_MS;
		const elapsed = Date.now() - lastSentAt;
		if (elapsed < RESEND_COOLDOWN_MS) {
			return { status: "cooldown", retryAfterMs: RESEND_COOLDOWN_MS - elapsed };
		}
	}

	const token = randomBytes(32).toString("hex");
	const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

	const [updated] = await db
		.update(users)
		.set({ emailVerificationToken: token, emailVerificationExpiresAt: expiresAt })
		.where(eq(users.id, user.id))
		.returning();

	return { status: "ok", user: toPublic(updated), token };
}

// -- Recuperacion de contrasena ---------------------------------------------------
// En DB solo vive el sha256 del token; el token en claro solo viaja en el correo.

export function hashResetToken(token: string): string {
	return createHash("sha256").update(token).digest("hex");
}

export type IssuePasswordResetResult =
	| { status: "skipped" } // no existe o esta inactiva — el route responde igual (sin enumerar)
	| { status: "cooldown"; retryAfterMs: number }
	| { status: "ok"; user: UserPublic; token: string };

/**
 * Genera un token de recuperacion valido PASSWORD_RESET_TOKEN_TTL_MS.
 * Pedir otro invalida el anterior (se sobreescribe el hash). Cooldown derivado
 * de passwordResetExpiresAt, mismo truco que renewVerificationToken.
 */
export async function issuePasswordResetToken(email: string): Promise<IssuePasswordResetResult> {
	const user = await getUserByEmail(email);
	if (!user || !user.active) return { status: "skipped" };

	const retryAfterMs = resetCooldownRemainingMs(user.passwordResetExpiresAt);
	if (retryAfterMs > 0) return { status: "cooldown", retryAfterMs };

	const token = randomBytes(32).toString("hex");
	const [updated] = await db
		.update(users)
		.set({
			passwordResetTokenHash: hashResetToken(token),
			passwordResetExpiresAt: new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS),
		})
		.where(eq(users.id, user.id))
		.returning();

	return { status: "ok", user: toPublic(updated), token };
}

function resetCooldownRemainingMs(expiresAt: Date | null): number {
	if (!expiresAt) return 0;
	const lastSentAt = expiresAt.getTime() - PASSWORD_RESET_TOKEN_TTL_MS;
	return Math.max(0, RESEND_COOLDOWN_MS - (Date.now() - lastSentAt));
}

function validResetTokenWhere(token: string) {
	return and(
		eq(users.passwordResetTokenHash, hashResetToken(token)),
		gt(users.passwordResetExpiresAt, new Date()),
		eq(users.active, true),
	);
}

/** Pre-chequeo para /reset-password: muestra "enlace expirado" antes de pedir la contrasena. */
export async function isPasswordResetTokenValid(token: string): Promise<boolean> {
	const user = await db.query.users.findFirst({
		columns: { id: true },
		where: validResetTokenWhere(token),
	});
	return Boolean(user);
}

/**
 * Consume el token y cambia la contrasena en UN solo UPDATE condicional:
 * si dos requests llegan con el mismo token, solo uno gana (un solo uso).
 * - passwordChangedAt = ahora → shared/lib/auth.ts cierra las sesiones previas.
 * - Abrir el enlace prueba que el correo es suyo → queda verificado.
 * Retorna null si el token no existe, expiro o ya se uso.
 */
export async function consumePasswordResetToken(
	token: string,
	password: string,
): Promise<UserPublic | null> {
	const passwordHash = await hashPassword(password);
	const [updated] = await db
		.update(users)
		.set({
			passwordHash,
			passwordChangedAt: new Date(),
			passwordResetTokenHash: null,
			passwordResetExpiresAt: null,
			emailVerified: true,
			emailVerificationToken: null,
			emailVerificationExpiresAt: null,
		})
		.where(validResetTokenWhere(token))
		.returning();
	return updated ? toPublic(updated) : null;
}

export async function createUser(input: CreateUserInput) {
	const passwordHash = await hashPassword(input.password);
	const [user] = await db
		.insert(users)
		.values({
			email: input.email.toLowerCase().trim(),
			passwordHash,
			name: input.name,
			role: input.role ?? "organizer",
			emailVerified: true, // usuarios creados por admin ya estan verificados
		})
		.returning();
	return toPublic(user);
}

export async function updateUser(id: string, input: UpdateUserInput) {
	const patch: Record<string, unknown> = {};
	if (input.name !== undefined) patch.name = input.name;
	if (input.role !== undefined) patch.role = input.role;
	if (input.active !== undefined) patch.active = input.active;
	if (input.password !== undefined) patch.passwordHash = await hashPassword(input.password);

	const [updated] = await db.update(users).set(patch).where(eq(users.id, id)).returning();
	return updated ? toPublic(updated) : null;
}

export async function countUsers(): Promise<number> {
	const rows = await db.query.users.findMany({ columns: { id: true } });
	return rows.length;
}

// -- Helpers -------------------------------------------------------------------

function toPublic(u: typeof users.$inferSelect): UserPublic {
	return {
		id: u.id,
		email: u.email,
		name: u.name,
		role: u.role as UserPublic["role"],
		active: u.active,
		emailVerified: u.emailVerified,
		organizationId: u.organizationId ?? null,
		createdAt: u.createdAt,
	};
}
