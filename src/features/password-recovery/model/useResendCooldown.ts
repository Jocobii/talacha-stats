"use client";

import { useEffect, useState } from "react";

const TICK_MS = 1000;

function secondsUntil(target: number): number {
	return Math.max(0, Math.ceil((target - Date.now()) / 1000));
}

/**
 * Cuenta regresiva para reenviar. Arranca al montar (el envío acaba de pasar).
 * Deriva el contador de un timestamp objetivo; el setState vive solo en el
 * callback del intervalo o de eventos, nunca en el cuerpo del efecto (§7.2).
 */
export function useResendCooldown(seconds: number) {
	const [cooldownUntil, setCooldownUntil] = useState(() => Date.now() + seconds * 1000);
	const [remaining, setRemaining] = useState(seconds);

	useEffect(() => {
		const interval = window.setInterval(() => setRemaining(secondsUntil(cooldownUntil)), TICK_MS);
		return () => window.clearInterval(interval);
	}, [cooldownUntil]);

	function restart() {
		setCooldownUntil(Date.now() + seconds * 1000);
		setRemaining(seconds);
	}

	return { remaining, canResend: remaining <= 0, restart };
}
