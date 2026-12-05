"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "@/shared/ui";

/** Input de contraseña con mostrar/ocultar. forwardRef para `register()` de RHF. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
	function PasswordInput({ className, ...rest }, ref) {
		const [isVisible, setIsVisible] = useState(false);

		return (
			<div className="relative">
				<Input ref={ref} type={isVisible ? "text" : "password"} className={className} {...rest} />
				<button
					type="button"
					onClick={() => setIsVisible((visible) => !visible)}
					aria-label={isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
					className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-ink-3 transition hover:bg-surface-2 hover:text-ink"
				>
					{isVisible ? (
						<EyeOff size={16} strokeWidth={1.75} />
					) : (
						<Eye size={16} strokeWidth={1.75} />
					)}
				</button>
			</div>
		);
	},
);
