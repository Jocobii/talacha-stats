// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useResendCooldown } from "./useResendCooldown";

describe("useResendCooldown", () => {
	afterEach(() => vi.useRealTimers());

	it("arranca bloqueado y se libera al terminar la cuenta", () => {
		vi.useFakeTimers();
		const { result } = renderHook(() => useResendCooldown(3));
		expect(result.current.canResend).toBe(false);
		expect(result.current.remaining).toBe(3);

		act(() => vi.advanceTimersByTime(3000));
		expect(result.current.remaining).toBe(0);
		expect(result.current.canResend).toBe(true);
	});

	it("restart vuelve a bloquear", () => {
		vi.useFakeTimers();
		const { result } = renderHook(() => useResendCooldown(2));
		act(() => vi.advanceTimersByTime(2000));
		expect(result.current.canResend).toBe(true);

		act(() => result.current.restart());
		expect(result.current.canResend).toBe(false);
		expect(result.current.remaining).toBe(2);
	});
});
