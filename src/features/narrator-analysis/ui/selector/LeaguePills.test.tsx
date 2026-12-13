// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LeaguePills } from "./LeaguePills";

vi.mock("@/shared/i18n/navigation", () => ({
	Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

describe("LeaguePills", () => {
	it("marca la liga activa con aria-current", () => {
		render(
			<LeaguePills
				ariaLabel="Ligas"
				pills={[
					{ id: "1", label: "Liga A", href: "/a/analisis", active: true },
					{ id: "2", label: "Liga B", href: "/b/analisis", active: false },
				]}
			/>,
		);
		expect(screen.getByRole("link", { name: "Liga A" })).toHaveAttribute("aria-current", "page");
		expect(screen.getByRole("link", { name: "Liga B" })).not.toHaveAttribute("aria-current");
	});
});
