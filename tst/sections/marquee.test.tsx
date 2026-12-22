import { readFileSync } from "node:fs";
import { join } from "node:path";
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

	it("sets no cursor of its own on the row unless given one, with or without the toggle", () => {
		const { container, rerender } = render(
			<Marquee>
				<span>One</span>
			</Marquee>,
		);
		const row = () => container.querySelector<HTMLElement>(".marquee");
		expect(row()?.style.cursor).toBe("");
		rerender(
			<Marquee cursor="grab" pauseControl={false}>
				<span>One</span>
			</Marquee>,
		);
		expect(row()?.style.cursor).toBe("grab");
	});
});

describe("Marquee as its own control", () => {
	const draw = (props: { pauseKeys?: string[] } = {}) => {
		render(
			<Marquee ariaLabel="Proof" pauseControl={false} {...props}>
				<span>One</span>
				<a href="/menu">See the menu</a>
			</Marquee>,
		);
		return () => screen.getByRole("group");
	};
	const paused = (row: HTMLElement) => row.hasAttribute("data-paused");
	// jsdom has no PointerEvent, so a pointer event carries its kind by hand.
	const pointer = (on: Element, type: string, pointerType: string, init: MouseEventInit = {}) => {
		const event = new MouseEvent(type, { bubbles: true, ...init });
		Object.defineProperty(event, "pointerType", { value: pointerType });
		fireEvent(on, event);
	};
	const press = (row: HTMLElement, pointerType?: string, on: Element = row) => {
		if (pointerType) pointer(on, "pointerdown", pointerType);
		fireEvent.click(on);
	};

	it("ignores a mouse click, neither stopping the row nor letting it go", () => {
		const row = draw();
		press(row(), "mouse");
		expect(paused(row())).toBe(false);
		expect(row()).toHaveAccessibleName("Moving row, still while focused");
		// Stopped by a tap, a mouse click does not let it go either.
		press(row(), "touch");
		press(row(), "mouse");
		expect(paused(row())).toBe(true);
		expect(row()).toHaveAccessibleName("Press to play");
	});

	it("stops on a tap or a pen and lets go on the next, named for each", () => {
		const row = draw();
		press(row(), "touch");
		expect(paused(row())).toBe(true);
		expect(row()).toHaveAccessibleName("Press to play");
		expect(row()).not.toHaveAttribute("data-released");
		press(row(), "pen");
		expect(paused(row())).toBe(false);
		expect(row()).toHaveAttribute("data-released");
		expect(row()).toHaveAccessibleName("Moving row, still while focused");
	});

	it("is named by what holds it, unless a key presses it", () => {
		const { unmount } = render(
			<Marquee pauseControl={false} focusLabel="Facts, still while focused">
				<span>One</span>
			</Marquee>,
		);
		expect(screen.getByRole("group")).toHaveAccessibleName("Facts, still while focused");
		unmount();
		render(
			<Marquee pauseControl={false} pauseKeys={["Enter"]}>
				<span>One</span>
			</Marquee>,
		);
		expect(screen.getByRole("group")).toHaveAccessibleName("Press to pause");
	});

	it("stops on a screen reader's click, which has no pointer before it", () => {
		const row = draw();
		press(row());
		expect(paused(row())).toBe(true);
	});

	it("forgets the mouse once its click is read, so a screen reader's click after it still counts", () => {
		const row = draw();
		press(row(), "mouse");
		press(row());
		expect(paused(row())).toBe(true);
	});

	it("forgets a mouse press dragged off the row, so a screen reader's click after it still counts", () => {
		const row = draw();
		pointer(row(), "pointerdown", "mouse");
		// React hears a pointer leave from the pointer moving out to the page.
		pointer(row(), "pointerout", "mouse", { relatedTarget: document.body });
		press(row());
		expect(paused(row())).toBe(true);
	});

	it("forgets a cancelled mouse press", () => {
		const row = draw();
		pointer(row(), "pointerdown", "mouse");
		pointer(row(), "pointercancel", "mouse");
		press(row());
		expect(paused(row())).toBe(true);
	});

	it("forgets a mouse press just after its lift, and ignores the click the lift makes", async () => {
		const row = draw();
		pointer(row(), "pointerdown", "mouse");
		pointer(row(), "pointerup", "mouse");
		fireEvent.click(row());
		expect(paused(row())).toBe(false);
		// A lift with no click on the row: once the lift is past, a click with no pointer counts.
		pointer(row(), "pointerdown", "mouse");
		pointer(row(), "pointerup", "mouse");
		await new Promise((done) => setTimeout(done, 0));
		press(row());
		expect(paused(row())).toBe(true);
	});

	it("leaves a tap on a link inside the row to the link", () => {
		const row = draw();
		press(row(), "touch", screen.getByRole("link", { name: "See the menu" }));
		expect(paused(row())).toBe(false);
	});

	it("answers no key by default, and lets Space keep its own meaning", () => {
		const row = draw();
		for (const key of ["Enter", " "]) {
			const allowed = fireEvent.keyDown(row(), { key });
			expect(allowed).toBe(true);
			expect(paused(row())).toBe(false);
		}
	});

	it("stops and lets go on the keys it is given, and only those", () => {
		const row = draw({ pauseKeys: ["Enter", " "] });
		expect(fireEvent.keyDown(row(), { key: "Enter" })).toBe(false);
		expect(paused(row())).toBe(true);
		expect(fireEvent.keyDown(row(), { key: "a" })).toBe(true);
		expect(paused(row())).toBe(true);
		expect(fireEvent.keyDown(row(), { key: " " })).toBe(false);
		expect(paused(row())).toBe(false);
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

describe("Marquee's clip", () => {
	// The sheet is read as text, since jsdom applies none of it.
	const sheet = readFileSync(
		join(import.meta.dirname, "..", "..", "src", "styles", "sections.css"),
		"utf8",
	);
	const rule = (selector: string) =>
		sheet.match(new RegExp(`\\n\\t${selector.replace(/[.*]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";

	it("is positioned, so it clips an item placed absolutely as well as the rest (ATE-890)", () => {
		// A linked fact's spoken pause is a .visually-hidden span, placed
		// absolutely. With the row unpositioned its containing block was the
		// band, outside the clip, so whenever the row stood still (before the
		// first measure, under reduced motion) the spans ran the page thousands
		// of pixels wide and a phone laid its fixed header out across that.
		const row = rule(".atelic-ui .marquee");
		expect(row).toMatch(/overflow: hidden;/);
		expect(row).toMatch(/position: relative;/);
	});
});
