import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { StarRow } from "../../src/primitives";
import { Marquee, ProofFact } from "../../src/sections";
import { longProofFacts, proofFacts } from "../fixtures/sections";
import { resolvedColor } from "../support/color";
import { expectNoSidewaysScroll } from "../support/geometry";
import { underPointer } from "../support/hover";
import { withReducedMotion } from "../support/motion";
import { pin } from "../support/viewports";

const facts = [
	<ProofFact
		key="rating"
		value={
			<>
				4.9 <StarRow rating={5} size={15} />
			</>
		}
		label="212 reviews"
	/>,
	...proofFacts.map((fact) => <ProofFact key={fact.value} value={fact.value} label={fact.label} />),
];

/**
 * Scrolls a row of anything (short facts, logos, lines, links) without end,
 * for proof a visitor should register without stopping to read each item.
 * Each child is one item, set apart by a hairline; the row repeats until the
 * loop shows no gap, moves at a pace in pixels a second, stops under a quiet
 * toggle, a resting pointer, or the keyboard's focus, and stands still for a
 * reader who asks for less motion.
 */
const meta = {
	title: "Sections/Marquee",
	component: Marquee,
	args: { ariaLabel: "Why the line is long", children: facts },
	globals: pin("desktop"),
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

const band = (canvas: ReturnType<typeof within>, name = "Why the line is long") =>
	canvas.getByRole("region", { name });
const running = (element: HTMLElement) =>
	element
		.getAnimations({ subtree: true })
		.filter((animation: Animation) => animation.playState === "running");
/** The row's lists: the one read aloud first, then its copies. */
const rows = (element: HTMLElement) =>
	[...element.querySelectorAll("ul")].filter((list) => !list.closest("li"));

/** Proof facts scrolling across the band, each read once, with no gap in the loop. */
export const Default: Story = {
	play: async ({ canvas, step }) => {
		const region = band(canvas);
		await step("the row is moving", async () => {
			await expect(running(region).length).toBeGreaterThan(0);
		});
		await step("a screen reader hears each fact once, in one list", async () => {
			await expect(within(region).getAllByRole("list")).toHaveLength(1);
			await expect(within(region).getAllByRole("listitem")).toHaveLength(facts.length);
			const drawn = within(region).getAllByText("Since 2014");
			await expect(drawn.length).toBeGreaterThanOrEqual(2);
			await expect(drawn.filter((fact) => !fact.closest("[aria-hidden='true']"))).toHaveLength(1);
		});
		await step("the copies cover the band and one row more, so the loop never gaps", async () => {
			const lists = rows(region);
			const width = lists[0].getBoundingClientRect().width;
			const total = lists.reduce((sum, list) => sum + list.getBoundingClientRect().width, 0);
			await expect(total).toBeGreaterThanOrEqual(region.getBoundingClientRect().width + width - 1);
		});
		await step("one loop takes the row's width over the pace, 60 pixels a second", async () => {
			const first = rows(region)[0];
			const seconds = Number.parseFloat(getComputedStyle(first).animationDuration);
			await expect(seconds).toBeCloseTo(first.getBoundingClientRect().width / 60, 1);
		});
		await step("the band stays inside the page", async () => {
			await expectNoSidewaysScroll();
		});
	},
};

/** Twice the pace: a loop takes half as long for the same row. */
export const Faster: Story = {
	args: { speed: 120 },
	play: async ({ canvas }) => {
		const first = rows(band(canvas))[0];
		const seconds = Number.parseFloat(getComputedStyle(first).animationDuration);
		await expect(seconds).toBeCloseTo(first.getBoundingClientRect().width / 120, 1);
	},
};

/** The longest facts: a longer row, at the same pace, so its loop simply takes longer. */
export const LongestContent: Story = {
	args: {
		children: longProofFacts.map((fact) => (
			<ProofFact key={fact.value} value={fact.value} label={fact.label} />
		)),
	},
	play: async ({ canvas }) => {
		const lists = rows(band(canvas));
		const width = lists[0].getBoundingClientRect().width;
		await expect(width).toBeGreaterThan(window.innerWidth);
		// Wider than the band, the loop needs only its pair.
		await expect(lists).toHaveLength(2);
		const seconds = Number.parseFloat(getComputedStyle(lists[0]).animationDuration);
		await expect(seconds).toBeCloseTo(width / 60, 1);
		await expectNoSidewaysScroll();
	},
};

/** On a dark ground the band takes the dark surface, the facts keep light words, and the hairlines show. */
export const Dark: Story = {
	args: { ground: "dark" },
	play: async ({ canvas }) => {
		const region = band(canvas);
		await expect(getComputedStyle(region).backgroundColor).not.toBe(
			getComputedStyle(document.body).backgroundColor,
		);
		const item = within(region).getAllByRole("listitem")[0];
		await expect(getComputedStyle(item).borderRightColor).not.toBe("rgba(21, 21, 21, 0.08)");
	},
};

/** Its ground of every page before `surface`: the card's, whatever the page under it. */
export const CardGround: Story = {
	play: async ({ canvas }) => {
		const region = band(canvas);
		await expect(getComputedStyle(region).backgroundColor).toBe(
			resolvedColor(region, "var(--card)"),
		);
	},
};

/**
 * On the alternate ground (`surface: "alt"`), so the row stands apart from
 * a body on the page surface, such as an article's.
 */
export const AlternateGround: Story = {
	args: { surface: "alt" },
	decorators: [
		(Story) => (
			<>
				<Story />
				<section className="section">
					<div className="wrap">
						<p>An article's body on the page surface.</p>
					</div>
				</section>
			</>
		),
	],
	play: async ({ canvas }) => {
		const region = band(canvas);
		await expect(region).toHaveClass("surface-alt");
		await expect(getComputedStyle(region).backgroundColor).toBe(
			resolvedColor(region, "var(--surface-alt)"),
		);
		const body = canvas.getByText("An article's body on the page surface.");
		await expect(getComputedStyle(region).backgroundColor).not.toBe(
			resolvedColor(body, "var(--surface)"),
		);
	},
};

/** On the page's own ground (`surface: "default"`). */
export const PageGround: Story = {
	args: { surface: "default" },
	play: async ({ canvas }) => {
		const region = band(canvas);
		await expect(getComputedStyle(region).backgroundColor).toBe(
			resolvedColor(region, "var(--surface)"),
		);
	},
};

/** A dark ground wins over a surface set beside it. */
export const DarkOverSurface: Story = {
	args: { ground: "dark", surface: "alt" },
	play: async ({ canvas }) => {
		const region = band(canvas);
		await expect(getComputedStyle(region).backgroundColor).toBe(
			resolvedColor(region, "var(--surface-dark)"),
		);
	},
};

/** Without dividers the items sit apart on space alone. */
export const NoDividers: Story = {
	args: { dividers: false },
	play: async ({ canvas }) => {
		const item = within(band(canvas)).getAllByRole("listitem")[0];
		await expect(getComputedStyle(item).borderRightStyle).toBe("none");
	},
};

/** A single short item still loops, drawn as often as the band needs. */
export const OneItem: Story = {
	args: { children: <ProofFact value="Since 2014" label="On Alder Street" /> },
	play: async ({ canvas }) => {
		const region = band(canvas);
		const lists = rows(region);
		await expect(lists.length).toBeGreaterThan(2);
		await expect(within(region).getAllByRole("listitem")).toHaveLength(1);
		await expect(running(region).length).toBeGreaterThan(0);
	},
};

/** The band's name when a page gives none. */
export const DefaultName: Story = {
	args: { ariaLabel: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("region", { name: "Highlights" })).toBeVisible();
	},
};

/** The toggle stops and restarts the row (WCAG 2.2.2), named by `pauseLabel`. */
export const Pause: Story = {
	args: { pauseLabel: "Pause the facts" },
	play: async ({ canvas, userEvent, step }) => {
		const region = band(canvas);
		const toggle = within(region).getByRole("button", { name: "Pause the facts" });
		await step("pressed, the row stands still", async () => {
			await userEvent.click(toggle);
			await expect(toggle).toHaveAttribute("aria-pressed", "true");
			await expect(running(region)).toHaveLength(0);
		});
		await step("pressed again by keyboard, it moves again", async () => {
			toggle.focus();
			await userEvent.keyboard("{Enter}");
			await expect(toggle).toHaveAttribute("aria-pressed", "false");
			await expect(running(region).length).toBeGreaterThan(0);
		});
	},
};

const links = [
	<a key="order" href="/order">
		Order ahead
	</a>,
	<a key="menu" href="/menu">
		See the menu
	</a>,
	<a key="visit" href="/visit">
		Visit the shop
	</a>,
];

/**
 * A row of links: only the first copy takes focus, and focus inside the row
 * holds it still, as a resting pointer does, so a link never slides away
 * from the reader.
 */
export const Links: Story = {
	args: { ariaLabel: "Ways in", children: links },
	play: async ({ canvas, step }) => {
		const region = band(canvas, "Ways in");
		await step("each link is reachable once", async () => {
			await expect(within(region).getAllByRole("link", { name: "Order ahead" })).toHaveLength(1);
			const copy = [...region.querySelectorAll("a")].filter((link) =>
				link.closest("[aria-hidden='true']"),
			)[0];
			// Out of the tab order, yet clickable where it passes under the pointer.
			await expect(copy).toHaveAttribute("tabindex", "-1");
		});
		await step("focus inside the row holds it still", async () => {
			within(region).getByRole("link", { name: "Order ahead" }).focus();
			await expect(running(region)).toHaveLength(0);
		});
	},
};

/**
 * A resting pointer holds the row still on a device that hovers, by no
 * setting. The test browser's pointer never sets `:hover`, so the sheet's
 * rule is matched against the row with the pointer taken as given.
 */
export const PointerHolds: Story = {
	play: async ({ canvas }) => {
		const group = rows(band(canvas))[0];
		const scroller = group.parentElement?.parentElement as HTMLElement;
		const media = underPointer(scroller, group, "animation-play-state", "paused");
		await expect(media.length).toBeGreaterThan(0);
		for (const conditions of media) await expect(conditions).toContain("(hover: hover)");
	},
};

/** A phone clips the moving row to the band, never the page. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/**
 * Under reduced motion nothing moves: one copy shows, the toggle goes, and a
 * row wider than the band scrolls sideways inside it, taking focus so a
 * keyboard can scroll it too.
 */
export const ReducedMotion: Story = {
	globals: pin("phone"),
	beforeEach: withReducedMotion,
	play: async ({ canvas, step }) => {
		const region = band(canvas);
		await step("nothing moves, and there is nothing to pause", async () => {
			await expect(region.getAnimations({ subtree: true })).toHaveLength(0);
			await expect(within(region).queryByRole("button")).toBeNull();
		});
		await step("each fact shows once", async () => {
			const shown = within(region)
				.getAllByText("Since 2014")
				.filter((fact) => fact.getBoundingClientRect().width > 0);
			await expect(shown).toHaveLength(1);
		});
		await step("the row scrolls sideways inside its band, and takes focus", async () => {
			const scroller = rows(region)[0].parentElement?.parentElement as HTMLElement;
			await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
			await expect(scroller).toHaveAttribute("tabindex", "0");
			await expectNoSidewaysScroll();
		});
	},
};

/** Under reduced motion a row that fits its band takes no focus, since there is nothing to scroll. */
export const ReducedMotionFits: Story = {
	args: { children: <ProofFact value="Since 2014" label="On Alder Street" /> },
	beforeEach: withReducedMotion,
	play: async ({ canvas }) => {
		const region = band(canvas);
		const scroller = rows(region)[0].parentElement?.parentElement as HTMLElement;
		await expect(scroller).not.toHaveAttribute("tabindex");
	},
};

/** The group the row becomes with no toggle, named by `pressLabel` (or `resumeLabel` while a press holds it). */
const pressRow = (
	canvas: ReturnType<typeof within>,
	name: string | RegExp = /^Press to (pause|play)$/,
	band_ = "Why the line is long",
) => within(band(canvas, band_)).getByRole("group", { name });

/**
 * With `pauseControl` off there is no toggle; the moving row itself
 * replaces it. The row is a named group that takes focus: it stands still
 * while a pointer rests on it on a device that really hovers, or while it
 * has the keyboard's focus, and a press on it (a click, a tap, a screen
 * reader's click, or Enter or Space while focused) stops it until the next
 * press, its name turning to `resumeLabel` and its description to
 * `pausedLabel` while held. Under reduced motion nothing moves and none of
 * this is drawn.
 */
export const NoPauseControl: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, step }) => {
		await step("no toggle is drawn, and the row is a named tab stop", async () => {
			await expect(within(band(canvas)).queryByRole("button")).toBeNull();
			const row = pressRow(canvas, "Press to pause");
			await expect(row).toHaveAttribute("tabindex", "0");
			await expect(row).toHaveAccessibleDescription("");
			await expect(running(band(canvas)).length).toBeGreaterThan(0);
		});
	},
};

/**
 * Under a resting pointer the row stands still, but only on a device that
 * really hovers. The test browser's pointer never sets `:hover`, so the
 * sheet's hover rule is read and matched against the row with the pointer's
 * state taken as given, and its media condition is read too.
 */
export const NoPauseControlPointer: Story = {
	args: { pauseControl: false },
	play: async ({ canvas }) => {
		const row = pressRow(canvas);
		const media = underPointer(row, rows(band(canvas))[0], "animation-play-state", "paused");
		await expect(media.length).toBeGreaterThan(0);
		for (const conditions of media) await expect(conditions).toContain("(hover: hover)");
	},
};

/** The keyboard's focus on the row holds it still, and leaving lets it move. */
export const NoPauseControlFocus: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, userEvent, step }) => {
		const row = pressRow(canvas);
		await step("tabbed to, the row stands still", async () => {
			await userEvent.tab();
			await expect(row).toHaveFocus();
			await expect(running(band(canvas))).toHaveLength(0);
		});
		await step("tabbed away, it moves again", async () => {
			await userEvent.tab();
			await expect(row).not.toHaveFocus();
			await expect(running(band(canvas)).length).toBeGreaterThan(0);
		});
	},
};

/**
 * A press stops the row until the next press, and the next press lets it
 * move though focus and the pointer stay on it; the name and the
 * description say which, from the press alone.
 */
const pressTwice: Story["play"] = async ({ canvas, userEvent, step }) => {
	const region = band(canvas);
	await step("a click stops it, named for the press that lets it go, and told", async () => {
		await userEvent.click(pressRow(canvas, "Tap to stop the facts"));
		const row = pressRow(canvas, "Tap to start the facts");
		await expect(running(region)).toHaveLength(0);
		await expect(row).toHaveAccessibleDescription("Stopped");
	});
	await step("a second click lets it move again, focus still on it", async () => {
		const row = pressRow(canvas, "Tap to start the facts");
		await userEvent.click(row);
		await expect(row).toHaveFocus();
		await expect(running(region).length).toBeGreaterThan(0);
		await expect(row).toHaveAccessibleName("Tap to stop the facts");
		await expect(row).toHaveAccessibleDescription("");
	});
};

export const NoPauseControlPress: Story = {
	args: {
		pauseControl: false,
		pausedLabel: "Stopped",
		pressLabel: "Tap to stop the facts",
		resumeLabel: "Tap to start the facts",
	},
	play: pressTwice,
};

/** The same two presses on a phone, where nothing hovers. */
export const NoPauseControlPressPhone: Story = {
	...NoPauseControlPress,
	globals: pin("phone"),
};

/** Enter stops the row from the keyboard and Space lets it move again, focus never leaving it. */
export const NoPauseControlKeys: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, userEvent }) => {
		const region = band(canvas);
		await userEvent.tab();
		await userEvent.keyboard("{Enter}");
		await expect(pressRow(canvas, "Press to play")).toHaveAccessibleDescription("Paused");
		await expect(running(region)).toHaveLength(0);
		await userEvent.keyboard(" ");
		const row = pressRow(canvas, "Press to pause");
		await expect(row).toHaveFocus();
		await expect(running(region).length).toBeGreaterThan(0);
	},
};

/**
 * A screen reader's click arrives with no pointer before it, and stops the
 * row; a pointer that only lands on the band, to scroll the page, does not.
 */
export const NoPauseControlClickOnly: Story = {
	args: { pauseControl: false },
	play: async ({ canvas }) => {
		const row = pressRow(canvas, "Press to pause");
		row.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }));
		await new Promise((done) => requestAnimationFrame(() => done(null)));
		await expect(row).toHaveAccessibleName("Press to pause");
		row.click();
		await waitFor(() =>
			expect(pressRow(canvas, "Press to play")).toHaveAccessibleDescription("Paused"),
		);
	},
};

/** A press on a link inside the row is the link's, and leaves the row as it was. */
export const NoPauseControlLinks: Story = {
	args: { pauseControl: false, ariaLabel: "Ways in", children: links },
	play: async ({ canvas, userEvent }) => {
		const row = pressRow(canvas, "Press to pause", "Ways in");
		await userEvent.click(within(row).getByRole("link", { name: "Order ahead" }));
		await expect(row).toHaveAccessibleName("Press to pause");
		await expect(row).toHaveAccessibleDescription("");
	},
};

/** Under reduced motion nothing moves: no toggle, no press, and the row is a plain scrolling region. */
export const NoPauseControlReducedMotion: Story = {
	args: { pauseControl: false },
	globals: pin("phone"),
	beforeEach: withReducedMotion,
	play: async ({ canvas }) => {
		const region = band(canvas);
		await expect(region.getAnimations({ subtree: true })).toHaveLength(0);
		await expect(within(region).queryByRole("button")).toBeNull();
		await expect(within(region).queryByRole("group")).toBeNull();
		const scroller = rows(region)[0].parentElement?.parentElement as HTMLElement;
		await expect(scroller).toHaveAttribute("tabindex", "0");
	},
};

/**
 * A touch press and lift on a device that hovers: the lift's pointer leave
 * keeps the release, so the tap's sticky hover and the focus it leaves do not
 * stop the row again; only a mouse leaving ends it.
 */
export const NoPauseControlTouch: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, userEvent, step }) => {
		const region = band(canvas);
		const tap = async (row: HTMLElement) => {
			const at = { bubbles: true, pointerType: "touch", isPrimary: true } as const;
			row.dispatchEvent(new PointerEvent("pointerdown", at));
			row.dispatchEvent(new PointerEvent("pointerup", at));
			await userEvent.click(row);
			// React hears a pointer leave from the pointer moving out to the page.
			row.dispatchEvent(new PointerEvent("pointerout", { ...at, relatedTarget: document.body }));
		};
		await step("a tap stops the row", async () => {
			await tap(pressRow(canvas, "Press to pause"));
			await expect(running(region)).toHaveLength(0);
		});
		await step("a second tap lets it move, and the lift's leave keeps it moving", async () => {
			await tap(pressRow(canvas, "Press to play"));
			await new Promise((done) => requestAnimationFrame(() => done(null)));
			await expect(running(region).length).toBeGreaterThan(0);
			await expect(pressRow(canvas, "Press to pause")).toHaveFocus();
		});
	},
};
