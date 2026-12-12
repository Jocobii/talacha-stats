export type EntitlementMutationFailureCode =
	"UNKNOWN_FEATURE" | "CORE_FEATURE" | "ORG_NOT_FOUND" | "INVALID_DATES";

export type EntitlementMutationResult =
	{ ok: true } | { ok: false; code: EntitlementMutationFailureCode; message: string };

export type EntitlementMutationFailure = Extract<EntitlementMutationResult, { ok: false }>;
