import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { marqueeShadowReach } from "../../src/lib/marquee";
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

/** The name the moving row with no toggle has by default, when no key presses it. */
const MOVING = "Moving row, still while focused";

/**
 * The group the row becomes with no toggle, named by `focusLabel` (by
 * `pressLabel` when `pauseKeys` names a key, and by `resumeLabel` while a
 * press holds it).
 */
const pressRow = (
	canvas: ReturnType<typeof within>,
	name: string | RegExp = /^(Moving row, still while focused|Press to (pause|play))$/,
	band_ = "Why the line is long",
) => within(band(canvas, band_)).getByRole("group", { name });

/** A finger's tap, as a touch screen sends it: the touch's own press and lift, then the click. */
const tap =
	(userEvent: { pointer: (input: { keys: string; target: Element }) => Promise<void> }) =>
	(target: Element) =>
		userEvent.pointer({ keys: "[TouchA]", target });

/** The cursor a reader sees over the row, a fact's words in it, and a link in it. */
const cursorOver = (element: Element) => getComputedStyle(element).cursor;

/**
 * With `pauseControl` off there is no toggle; the moving row itself
 * replaces it. The row is a named group in the tab order, named by
 * `focusLabel`, a statement of what holds it: it stands still while it or
 * anything in it has the keyboard's focus, and while a pointer rests on it
 * on a device that really hovers. A tap on it or a screen reader's click
 * that arrives with no pointer stops it until the next one, its name
 * turning to `resumeLabel` and its description to `pausedLabel` while held;
 * a mouse click does nothing, a desktop screen reader's click that arrives
 * as one included, and no key does unless `pauseKeys` names it. The cursor
 * over it is the plain arrow. Under reduced motion nothing moves and none
 * of this is drawn.
 */
export const NoPauseControl: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, step }) => {
		await step("no toggle is drawn, and the row is a named tab stop", async () => {
			await expect(within(band(canvas)).queryByRole("button")).toBeNull();
			const row = pressRow(canvas, MOVING);
			await expect(row).toHaveAttribute("tabindex", "0");
			await expect(row).toHaveAccessibleDescription("");
			await expect(running(band(canvas)).length).toBeGreaterThan(0);
		});
		await step("the cursor is the plain arrow, over the row and over its words", async () => {
			await expect(cursorOver(pressRow(canvas))).toBe("default");
			await expect(cursorOver(within(band(canvas)).getAllByText("Since 2014")[0])).toBe("default");
		});
	},
};

/** A mouse click on the row does nothing: it neither stops the row nor lets it go. */
export const NoPauseControlMouse: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, userEvent, step }) => {
		const region = band(canvas);
		await step("a mouse click leaves it moving and named as before", async () => {
			const row = pressRow(canvas, MOVING);
			await userEvent.click(row);
			await expect(row).not.toHaveAttribute("data-paused");
			await expect(row).toHaveAccessibleName(MOVING);
			await expect(row).toHaveAccessibleDescription("");
			// The click's focus holds the row while it stays; gone, the row moves.
			row.blur();
			await expect(running(region).length).toBeGreaterThan(0);
		});
		await step("stopped by a tap, a mouse click does not let it go", async () => {
			await tap(userEvent)(pressRow(canvas, MOVING));
			await userEvent.click(pressRow(canvas, "Press to play"));
			const row = pressRow(canvas, "Press to play");
			await expect(row).toHaveAttribute("data-paused");
			row.blur();
			await expect(running(region)).toHaveLength(0);
		});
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
 * By default no key stops the row: Enter and Space leave it as it was, held
 * still only while the focus stays on it, and moving once the focus leaves.
 */
export const NoPauseControlKeys: Story = {
	args: { pauseControl: false },
	play: async ({ canvas, userEvent, step }) => {
		const region = band(canvas);
		await step("Enter and Space press nothing; the focus alone holds it", async () => {
			await userEvent.tab();
			const row = pressRow(canvas, MOVING);
			await expect(row).toHaveFocus();
			await userEvent.keyboard("{Enter}");
			await userEvent.keyboard(" ");
			await expect(row).not.toHaveAttribute("data-paused");
			await expect(row).toHaveAccessibleName(MOVING);
			await expect(row).toHaveAccessibleDescription("");
			await expect(running(region)).toHaveLength(0);
		});
		await step("tabbed away, it moves", async () => {
			await userEvent.tab();
			await expect(running(region).length).toBeGreaterThan(0);
		});
	},
};

/**
 * With `pauseKeys` set to Enter and Space, Enter stops the row from the
 * keyboard and Space lets it move again, focus never leaving it.
 */
export const NoPauseControlPauseKeys: Story = {
	args: { pauseControl: false, pauseKeys: ["Enter", " "] },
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

/** `cursor` sets another cursor over the row, here a hand that grabs; a link inside keeps its pointer. */
export const NoPauseControlCursor: Story = {
	args: { pauseControl: false, cursor: "grab", ariaLabel: "Ways in", children: links },
	play: async ({ canvas }) => {
		const row = pressRow(canvas, MOVING, "Ways in");
		await expect(cursorOver(row)).toBe("grab");
		await expect(cursorOver(within(row).getByRole("link", { name: "Order ahead" }))).toBe(
			"pointer",
		);
	},
};

/** With its toggle too, the row wears the plain arrow over its words, and a link in it the pointer. */
export const ArrowCursor: Story = {
	args: { ariaLabel: "Ways in", children: [...links, <span key="note">Open at seven</span>] },
	play: async ({ canvas }) => {
		const region = band(canvas, "Ways in");
		const row = rows(region)[0].parentElement?.parentElement as HTMLElement;
		await expect(cursorOver(row)).toBe("default");
		await expect(cursorOver(within(region).getAllByText("Open at seven")[0])).toBe("default");
		await expect(cursorOver(within(region).getByRole("link", { name: "Order ahead" }))).toBe(
			"pointer",
		);
	},
};

/**
 * A tap stops the row until the next tap, and the next tap lets it move
 * though the focus stays on it; the name and the description say which, from
 * the taps alone.
 */
const tapTwice: Story["play"] = async ({ canvas, userEvent, step }) => {
	const region = band(canvas);
	await step("a tap stops it, named for the tap that lets it go, and told", async () => {
		await tap(userEvent)(pressRow(canvas, "The facts, still while focused"));
		const row = pressRow(canvas, "Tap to start the facts");
		await expect(running(region)).toHaveLength(0);
		await expect(row).toHaveAccessibleDescription("Stopped");
	});
	await step("a second tap lets it move again, focus still on it", async () => {
		const row = pressRow(canvas, "Tap to start the facts");
		await tap(userEvent)(row);
		await expect(row).toHaveFocus();
		await expect(running(region).length).toBeGreaterThan(0);
		await expect(row).toHaveAccessibleName("The facts, still while focused");
		await expect(row).toHaveAccessibleDescription("");
	});
};

export const NoPauseControlTap: Story = {
	args: {
		pauseControl: false,
		pausedLabel: "Stopped",
		focusLabel: "The facts, still while focused",
		resumeLabel: "Tap to start the facts",
	},
	play: tapTwice,
};

/** The same two taps on a phone, where nothing hovers. */
export const NoPauseControlTapPhone: Story = {
	...NoPauseControlTap,
	globals: pin("phone"),
};

/**
 * A screen reader's click arrives with no pointer before it, and stops the
 * row; a pointer that only lands on the band, to scroll the page, does not.
 */
export const NoPauseControlClickOnly: Story = {
	args: { pauseControl: false },
	play: async ({ canvas }) => {
		const row = pressRow(canvas, MOVING);
		row.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }));
		await new Promise((done) => requestAnimationFrame(() => done(null)));
		await expect(row).toHaveAccessibleName(MOVING);
		row.click();
		await waitFor(() =>
			expect(pressRow(canvas, "Press to play")).toHaveAccessibleDescription("Paused"),
		);
	},
};

/** A press on a link inside the row, by mouse or by tap, is the link's, and leaves the row as it was. */
export const NoPauseControlLinks: Story = {
	args: { pauseControl: false, ariaLabel: "Ways in", children: links },
	play: async ({ canvas, userEvent }) => {
		const row = pressRow(canvas, MOVING, "Ways in");
		const link = within(row).getByRole("link", { name: "Order ahead" });
		await userEvent.click(link);
		await tap(userEvent)(link);
		await expect(row).toHaveAccessibleName(MOVING);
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
		const tapAndLeave = async (row: HTMLElement) => {
			await tap(userEvent)(row);
			// React hears a pointer leave from the pointer moving out to the page.
			row.dispatchEvent(
				new PointerEvent("pointerout", {
					bubbles: true,
					pointerType: "touch",
					isPrimary: true,
					relatedTarget: document.body,
				}),
			);
		};
		await step("a tap stops the row", async () => {
			await tapAndLeave(pressRow(canvas, MOVING));
			await expect(running(region)).toHaveLength(0);
		});
		await step("a second tap lets it move, and the lift's leave keeps it moving", async () => {
			await tapAndLeave(pressRow(canvas, "Press to play"));
			await new Promise((done) => requestAnimationFrame(() => done(null)));
			await expect(running(region).length).toBeGreaterThan(0);
			await expect(pressRow(canvas, MOVING)).toHaveFocus();
		});
	},
};

const linkedFacts = [
	<ProofFact key="rating" value="4.9" label="212 reviews" href="https://example.com/reviews" />,
	...proofFacts.map((fact) => <ProofFact key={fact.value} value={fact.value} label={fact.label} />),
];

/**
 * A row of facts, one of them a link (`ProofFact`'s `href`): the linked fact
 * keeps the pointer while the row wears the arrow, a mouse click or a tap on
 * it follows the link and never stops the row, it is in the tab order once,
 * and the focus on it holds the row still.
 */
const linkedFact: Story["play"] = async ({ canvas, userEvent, step }) => {
	const region = band(canvas);
	const row = pressRow(canvas, MOVING);
	const link = within(region).getByRole("link", { name: /^4\.9 ?, 212 reviews$/ });
	const followed: boolean[] = [];
	// Heard after the row's handler and before the story's guard stops the page leaving.
	const hear = (event: MouseEvent) => {
		if ((event.target as Element).closest("a[href]") === link)
			followed.push(!event.defaultPrevented);
	};
	document.addEventListener("click", hear);
	try {
		await step("one link, in the tab order once, its copies kept out", async () => {
			await expect(within(region).getAllByRole("link")).toHaveLength(1);
			const copies = [...region.querySelectorAll("a")].filter((copy) => copy !== link);
			await expect(copies.length).toBeGreaterThan(0);
			for (const copy of copies) await expect(copy).toHaveAttribute("tabindex", "-1");
			await expect(link).not.toHaveAttribute("tabindex");
		});
		await step("the pointer over the link, the arrow over the row", async () => {
			await expect(cursorOver(link)).toBe("pointer");
			await expect(cursorOver(row)).toBe("default");
		});
		await step("a mouse click follows the link and leaves the row moving", async () => {
			await userEvent.click(link);
			await expect(followed).toEqual([true]);
			await expect(row).not.toHaveAttribute("data-paused");
			await expect(row).toHaveAccessibleName(MOVING);
		});
		await step("a tap follows it too, and leaves the row as it was", async () => {
			await tap(userEvent)(link);
			await expect(followed).toEqual([true, true]);
			await expect(row).not.toHaveAttribute("data-paused");
		});
		await step("the focus on the link holds the row still", async () => {
			link.blur();
			await expect(running(region).length).toBeGreaterThan(0);
			link.focus();
			await expect(running(region)).toHaveLength(0);
		});
		await step("its focus ring shows whole inside the row's clip", async () => {
			const style = getComputedStyle(link);
			const reach = Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
			const ring = link.getBoundingClientRect();
			const clip = row.getBoundingClientRect();
			await expect(ring.top - reach).toBeGreaterThanOrEqual(clip.top);
			await expect(ring.bottom + reach).toBeLessThanOrEqual(clip.bottom);
		});
	} finally {
		document.removeEventListener("click", hear);
	}
};

export const LinkedFact: Story = {
	args: { pauseControl: false, children: linkedFacts },
	play: linkedFact,
};

/** On a dark ground a linked fact keeps the band's light words, and its focus ring is light. */
export const LinkedFactDark: Story = {
	args: { pauseControl: false, ground: "dark", children: linkedFacts },
	play: async ({ canvas }) => {
		const region = band(canvas);
		const link = within(region).getByRole("link", { name: /^4\.9 ?, 212 reviews$/ });
		const light = resolvedColor(region, "var(--on-dark)");
		await expect(getComputedStyle(within(link).getByText("4.9")).color).toBe(light);
		link.focus();
		await expect(getComputedStyle(link).outlineStyle).toBe("solid");
		await expect(getComputedStyle(link).outlineColor).toBe(light);
	},
};

const manyLinkedFacts = [
	["4.9", "212 reviews on the map"],
	["Since 2014", "On Alder Street by the mill"],
	["1,200 loaves", "Baked every week before dawn"],
	["11 cafes", "Carry the morning bake"],
	["Two days", "Notice for a celebration cake"],
	["Six ovens", "Fired from four in the morning"],
	["Rye and spelt", "Milled a mile from the shop"],
	["Open daily", "From seven until the bread runs out"],
].map(([value, label]) => (
	<ProofFact
		key={value}
		value={value}
		label={label}
		href={`https://example.com/${value.toLowerCase().replace(/[^a-z0-9]+/g, "")}`}
	/>
));

/**
 * Tabs through every link of the first copy and finds each one whole inside
 * the band, clear of the toggle, with room for its focus ring; then tabs out
 * and finds the row moving on from where the last link left it.
 */
const tabThroughLinks: Story["play"] = async ({ canvas, userEvent, step }) => {
	const region = band(canvas, "Ways in");
	const scroller = rows(region)[0].parentElement?.parentElement as HTMLElement;
	const links = within(region).getAllByRole("link");
	const toggle = within(region).queryByRole("button");
	// The toggle and its collar cover the band's end.
	const visibleEnd = () =>
		toggle
			? toggle.getBoundingClientRect().left - marqueeShadowReach(getComputedStyle(toggle).boxShadow)
			: scroller.getBoundingClientRect().right;
	await step("the row is longer than the band, a link starting beyond it", async () => {
		await expect(links).toHaveLength(8);
		const right = scroller.getBoundingClientRect().right;
		await expect(links.some((link) => link.getBoundingClientRect().left >= right)).toBe(true);
	});
	await step("each link the keyboard reaches shows whole, its ring unclipped", async () => {
		const reached: string[] = [];
		for (let at = 0; at < 12 && reached.length < links.length; at++) {
			await userEvent.tab();
			const focused = document.activeElement as HTMLElement;
			if (!links.includes(focused)) continue;
			reached.push(focused.textContent ?? "");
			const style = getComputedStyle(focused);
			const reach = Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
			const box = focused.getBoundingClientRect();
			const clip = scroller.getBoundingClientRect();
			await expect(box.left - reach).toBeGreaterThanOrEqual(clip.left);
			await expect(box.right + reach).toBeLessThanOrEqual(visibleEnd());
			await expect(box.top - reach).toBeGreaterThanOrEqual(clip.top);
			await expect(box.bottom + reach).toBeLessThanOrEqual(clip.bottom);
		}
		await expect(reached).toHaveLength(links.length);
		// The first link of the row among them, its ring whole at the band's start.
		await expect(reached[0]).toBe(links[0].textContent);
	});
};

/** Then the focus leaves, and the row moves on from where the focus left it, with no jump back. */
const leaveAndMove: Story["play"] = async ({ canvas, step }) => {
	const region = band(canvas, "Ways in");
	await step("the focus leaves, and the row moves on from where it stood", async () => {
		const lead = rows(region)[0].getAnimations()[0];
		const held = Number(lead.currentTime);
		(document.activeElement as HTMLElement).blur();
		await waitFor(() => expect(running(region).length).toBeGreaterThan(0));
		// Moving on means a little later in the loop than where it stood,
		// never back to where it was before the focus placed it.
		await waitFor(() => expect(Number(lead.currentTime)).toBeGreaterThan(held));
		await expect(Number(lead.currentTime) - held).toBeLessThan(2000);
	});
};

/**
 * The keyboard's focus on a link brings it into the band: the row's loop is
 * set so the focused link, which may stand outside the band while its twin
 * shows, sits whole inside it, and the row moves on from there when the
 * focus leaves.
 */
export const FocusShowsLink: Story = {
	args: { ariaLabel: "Ways in", children: manyLinkedFacts },
	play: async (context) => {
		await tabThroughLinks(context);
		await leaveAndMove(context);
	},
};

/** The same with no toggle, the row a tab stop of its own before its links. */
export const FocusShowsLinkNoToggle: Story = {
	...FocusShowsLink,
	args: { ...FocusShowsLink.args, pauseControl: false },
};

/**
 * Under reduced motion nothing moves and the row scrolls sideways; the
 * keyboard's focus on a link scrolls it into the band, whole, its ring
 * clear of the edge.
 */
export const FocusShowsLinkReducedMotion: Story = {
	args: { ariaLabel: "Ways in", children: manyLinkedFacts },
	beforeEach: withReducedMotion,
	play: tabThroughLinks,
};

/**
 * A standing row of linked facts on a phone keeps all of itself inside the
 * band: the pause a screen reader hears inside each link is placed
 * absolutely, and the row's clip holds it as it holds the rest, so the page
 * runs no wider than the screen. A row stands still under reduced motion,
 * and for everyone before the first measure.
 */
export const StandingRowStaysInBand: Story = {
	args: { ariaLabel: "Ways in", children: manyLinkedFacts },
	globals: pin("phone"),
	beforeEach: withReducedMotion,
	play: async ({ canvas }) => {
		const region = band(canvas, "Ways in");
		await expect(region.getAnimations({ subtree: true })).toHaveLength(0);
		const scroller = rows(region)[0].parentElement?.parentElement as HTMLElement;
		await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
		await expectNoSidewaysScroll();
	},
};

/**
 * A keyboard focus that arrives in a row a tap let go holds it again: the
 * focused link is brought into the band and the row stands still under it,
 * where the tap's release would have let it drift on.
 */
export const FocusAfterTapRelease: Story = {
	args: { ariaLabel: "Ways in", pauseControl: false, children: manyLinkedFacts },
	play: async ({ canvas, userEvent, step }) => {
		const region = band(canvas, "Ways in");
		const row = pressRow(canvas, MOVING, "Ways in");
		await step("two taps stop the row and let it go", async () => {
			await tap(userEvent)(row);
			await tap(userEvent)(pressRow(canvas, "Press to play", "Ways in"));
			await expect(row).toHaveAttribute("data-released");
			await expect(running(region).length).toBeGreaterThan(0);
		});
		await step("tabbed to a link, the row holds still with the link in the band", async () => {
			await userEvent.tab();
			const link = document.activeElement as HTMLElement;
			await expect(within(row).getAllByRole("link")).toContain(link);
			await expect(row).not.toHaveAttribute("data-released");
			await expect(running(region)).toHaveLength(0);
			const box = link.getBoundingClientRect();
			const clip = row.getBoundingClientRect();
			await expect(box.left).toBeGreaterThanOrEqual(clip.left);
			await expect(box.right).toBeLessThanOrEqual(clip.right);
		});
	},
};
