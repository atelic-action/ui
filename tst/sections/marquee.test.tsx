import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Marquee, ProofFact } from "../../src/sections";

describe("Marquee", () => {
	it("draws the row and one copy before measuring, the copy hidden and inert", () => {
		const html = renderToString(
			<Marquee ariaLabel="Proof">
				<ProofFact value="Since 2014" label="On Alder Street" />
				<a href="/menu">See the menu</a>
			</Marquee>,
		);
		expect(html.match(/class="marquee-group"/g)).toHaveLength(2);
		expect(html).toMatch(/class="marquee-group" aria-hidden="true" inert=""/);
		// Not measured, so no length is set and the sheet's default holds.
		expect(html).not.toContain("--_marquee-duration");
	});

	it("draws no press control on the server, before it knows whether the reader wants motion", () => {
		const html = renderToString(
			<Marquee ariaLabel="Proof" pauseControl={false}>
				<ProofFact value="Since 2014" label="On Alder Street" />
			</Marquee>,
		);
		const row = html.match(/<div[^>]*class="marquee[ "][^>]*>/)?.[0] ?? "";
		expect(row).not.toBe("");
		expect(row).not.toContain('role="group"');
		expect(row).not.toContain("tabindex");
		expect(row).not.toContain("aria-label");
		expect(row).not.toContain("is-pressable");
		// The row still moves before hydration: the sheet drives the loop.
		expect(html.match(/class="marquee-group"/g)).toHaveLength(2);
	});

	it("reads each item once, in one list, and names the band", () => {
		render(
			<Marquee ariaLabel="Proof">
				<span>One</span>
				<span>Two</span>
			</Marquee>,
		);
		expect(screen.getByRole("region", { name: "Proof" })).toBeInTheDocument();
		expect(screen.getAllByRole("list")).toHaveLength(1);
		expect(screen.getAllByRole("listitem")).toHaveLength(2);
	});

	it("draws dividers unless told not to, and pauses by no setting", () => {
		const { container, rerender } = render(
			<Marquee>
				<span>One</span>
			</Marquee>,
		);
		expect(container.querySelector(".marquee-band")).toHaveClass("has-dividers");
		rerender(
			<Marquee dividers={false}>
				<span>One</span>
			</Marquee>,
		);
		expect(container.querySelector(".marquee-band")).not.toHaveClass("has-dividers");
		// Standing still under a pointer and focus is the floor, not a class to turn off.
		expect(container.querySelector(".marquee")?.className).toBe("marquee");
	});

	it("stops and restarts from its toggle, named Pause by default", () => {
		const { container } = render(
			<Marquee>
				<span>One</span>
			</Marquee>,
		);
		const toggle = screen.getByRole("button", { name: "Pause" });
		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-pressed", "true");
		expect(container.querySelector(".marquee")).toHaveAttribute("data-paused");
	});
});

describe("Marquee's surface", () => {
	const band = (html: string) => html.match(/<section[^>]*>/)?.[0] ?? "";
	const row = (surface?: "default" | "alt") =>
		renderToString(
			<Marquee ariaLabel="Proof" surface={surface} className="site-row">
				<ProofFact value="Since 2014" label="On Alder Street" />
			</Marquee>,
		);

	it("names the ground it is given, as every section's surface does", () => {
		expect(band(row("alt"))).toContain('class="marquee-band has-dividers surface-alt site-row"');
		expect(band(row("default"))).toContain(
			'class="marquee-band has-dividers surface-default site-row"',
		);
	});

	it("draws the band it always drew when left out", () => {
		expect(band(row())).toBe(
			'<section class="marquee-band has-dividers site-row" aria-label="Proof">',
		);
	});
});
