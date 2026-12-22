import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, type within } from "storybook/test";
import { HighlightGrid } from "../../src/sections";
import { highlights } from "../fixtures/sections";
import { resolvedColor } from "../support/color";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Lifts out a few things side by side under an optional heading, such as
 * related pages, recent posts, or the services under one, as a band of
 * highlight cards that all take one shape. Three stacked cards to a row by
 * default, each a picture over its words and one link as a whole. Cards per
 * row are counted, or as many as fit at a least width (`minItemWidth`); a
 * counted grid can hold itself to a few rows behind a Show All button.
 */
const meta = {
	title: "Sections/HighlightGrid",
	component: HighlightGrid,
	args: {
		eyebrow: "From the counter",
		title: "What we bake",
		lead: "A few of the things on the shelves every week.",
		items: highlights.slice(0, 3),
	},
	globals: pin("desktop"),
} satisfies Meta<typeof HighlightGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const cardTitles = (canvas: Canvas, level: number) =>
	canvas.getAllByRole("heading", { level }).map((heading: HTMLElement) => heading.textContent);

/** The heading over three stacked cards in one row, each card's title a level under it. */
export const Default: Story = {
	play: async ({ canvas, step }) => {
		await step("the band's title is an h2 and each card's a level 3 heading", async () => {
			await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("What we bake");
			await expect(cardTitles(canvas, 3)).toEqual([
				"Country sourdough",
				"Morning buns",
				"Cakes to order",
			]);
		});
		await step("each card is one link to its page", async () => {
			const links = canvas.getAllByRole("link");
			await expect(links.map((link) => link.getAttribute("href"))).toEqual([
				"/menu/bread/sourdough",
				"/menu/pastry/buns",
				"/menu/cakes",
			]);
		});
		await step("the three share a row, and each picture sits over its words", async () => {
			const [first, second, third] = canvas.getAllByRole("link");
			await expect(second.getBoundingClientRect().top).toBe(first.getBoundingClientRect().top);
			await expect(third.getBoundingClientRect().left).toBeGreaterThan(
				second.getBoundingClientRect().right,
			);
			const picture = canvas.getByRole("img", { name: "Loaves cooling on a rack" });
			const title = canvas.getByRole("heading", { level: 3, name: "Country sourdough" });
			await expect(picture.getBoundingClientRect().bottom).toBeLessThanOrEqual(
				title.getBoundingClientRect().top,
			);
		});
	},
};

/**
 * No heading: the band is the cards alone, each card's title steps up to
 * level 2, and the list takes its name from `ariaLabel`.
 */
export const NoHeading: Story = {
	args: { eyebrow: undefined, title: undefined, lead: undefined, ariaLabel: "What we bake" },
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("heading", { level: 3 })).toHaveLength(0);
		await expect(cardTitles(canvas, 2)).toEqual([
			"Country sourdough",
			"Morning buns",
			"Cakes to order",
		]);
		await expect(canvas.getByRole("list", { name: "What we bake" })).toBeVisible();
	},
};

/**
 * No heading of its own, under another band's heading: the page says the
 * cards' level, so each title is a level 3 heading under the page's h2.
 */
export const CardHeadingLevel: Story = {
	args: {
		eyebrow: undefined,
		title: undefined,
		lead: undefined,
		ariaLabel: "What we bake",
		cardHeadingLevel: 3,
	},
	decorators: [
		(Story) => (
			<>
				<div className="wrap">
					<h2>On the shelves</h2>
				</div>
				<Story />
			</>
		),
	],
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(1);
		await expect(cardTitles(canvas, 3)).toEqual([
			"Country sourdough",
			"Morning buns",
			"Cakes to order",
		]);
	},
};

/** The wide layout: one card to a row, each picture beside its words and the title the link. */
export const Wide: Story = {
	args: { layout: "wide", items: highlights.slice(0, 2) },
	play: async ({ canvas }) => {
		const sourdough = canvas.getByRole("link", { name: "Country sourdough" });
		const buns = canvas.getByRole("link", { name: "Morning buns" });
		await expect(buns.getBoundingClientRect().top).toBeGreaterThan(
			sourdough.getBoundingClientRect().bottom,
		);
		const picture = canvas.getAllByRole("img", { hidden: true })[0];
		await expect(picture.getBoundingClientRect().right).toBeLessThan(
			sourdough.getBoundingClientRect().left,
		);
	},
};

/** The compact layout, two to a row: a small square picture beside each card's words. */
export const Compact: Story = {
	args: { layout: "compact", columns: 2, items: highlights.slice(0, 4) },
	play: async ({ canvas }) => {
		const cards = canvas.getAllByRole("link");
		await expect(cards).toHaveLength(4);
		await expect(cards[1].getBoundingClientRect().top).toBe(cards[0].getBoundingClientRect().top);
		await expect(cards[2].getBoundingClientRect().top).toBeGreaterThan(
			cards[0].getBoundingClientRect().bottom,
		);
		const picture = canvas.getByRole("img", { name: "Loaves cooling on a rack" });
		const box = picture.getBoundingClientRect();
		await expect(Math.round(box.width)).toBe(Math.round(box.height));
		await expect(box.right).toBeLessThan(
			canvas.getByRole("heading", { level: 3, name: "Country sourdough" }).getBoundingClientRect()
				.left,
		);
	},
};

/** The text column of a card: its title's box, which spans the words beside the square. */
const textWidth = (canvas: Canvas, name: string) =>
	canvas.getByRole("heading", { level: 3, name }).getBoundingClientRect().width;

/**
 * Compact cards by width: as many to a row as fit at 320px each, so the
 * words beside each square keep a readable column at every width.
 */
export const CompactByWidth: Story = {
	args: { layout: "compact", minItemWidth: 320, items: highlights },
	play: async ({ canvas }) => {
		const cards = canvas.getAllByRole("link");
		const grid = cards[0].closest("ul") as HTMLElement;
		const gap = Number.parseFloat(getComputedStyle(grid).columnGap);
		const fit = Math.floor((grid.getBoundingClientRect().width + gap) / (320 + gap));
		await expect(fit).toBeGreaterThanOrEqual(2);
		const top = cards[0].getBoundingClientRect().top;
		await expect(cards.filter((card) => card.getBoundingClientRect().top === top)).toHaveLength(
			fit,
		);
		for (const card of cards) {
			await expect(card.getBoundingClientRect().width).toBeGreaterThanOrEqual(320);
		}
		await expect(textWidth(canvas, "Country sourdough")).toBeGreaterThan(160);
	},
};

/** By width on a tablet: two compact cards to a row, where three counted columns would squeeze each one's words. */
export const CompactByWidthTablet: Story = {
	globals: pin("tablet"),
	args: { layout: "compact", minItemWidth: 320, items: highlights.slice(0, 4) },
	play: async ({ canvas }) => {
		const cards = canvas.getAllByRole("link");
		await expect(cards[1].getBoundingClientRect().top).toBe(cards[0].getBoundingClientRect().top);
		await expect(cards[2].getBoundingClientRect().top).toBeGreaterThan(
			cards[0].getBoundingClientRect().bottom,
		);
		await expect(textWidth(canvas, "Country sourdough")).toBeGreaterThan(160);
	},
};

/** By width on a phone: one compact card to a row, never sideways. */
export const CompactByWidthPhone: Story = {
	globals: pin("phone"),
	args: { layout: "compact", minItemWidth: 320, items: highlights.slice(0, 3) },
	play: async ({ canvas }) => {
		const [first, second] = canvas.getAllByRole("link");
		await expect(second.getBoundingClientRect().top).toBeGreaterThan(
			first.getBoundingClientRect().bottom,
		);
		await expectNoSidewaysScroll();
	},
};

/** Before the photography exists: each card's shot brief in its picture's place. */
export const Placeholders: Story = {
	args: {
		items: highlights.slice(0, 3).map(({ image: _image, ...card }) => ({
			...card,
			placeholder: `Photo: ${String(card.title).toLowerCase()}`,
		})),
	},
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("img")).toBeNull();
		const brief = canvas.getByText("Photo: morning buns");
		await expect(brief).toBeVisible();
		await expect(brief.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			canvas.getByRole("heading", { level: 3, name: "Morning buns" }).getBoundingClientRect().top,
		);
	},
};

/**
 * Six cards held to one row: three show and the rest wait behind the
 * button, which opens them all and then closes them again, in the page's
 * own words.
 */
export const ShowAll: Story = {
	args: {
		items: highlights,
		visibleRows: 1,
		showAllLabel: "Everything we bake",
		showFewerLabel: "Fewer",
	},
	play: async ({ canvas, userEvent, step }) => {
		const button = canvas.getByRole("button", { name: "Everything we bake" });
		await step("closed, three cards show and the button says more wait", async () => {
			await expect(canvas.getAllByRole("link")).toHaveLength(3);
			await expect(button).toHaveAttribute("aria-expanded", "false");
			await expect(canvas.queryByRole("heading", { name: "Wholesale" })).toBeNull();
		});
		await step("the button opens every card", async () => {
			await userEvent.click(button);
			await expect(canvas.getAllByRole("link")).toHaveLength(6);
			await expect(canvas.getByRole("heading", { level: 3, name: "Wholesale" })).toBeVisible();
			await expect(button).toHaveAttribute("aria-expanded", "true");
			await expect(button).toHaveAccessibleName("Fewer");
		});
		await step("pressed again, it closes them", async () => {
			await userEvent.click(button);
			await expect(canvas.getAllByRole("link")).toHaveLength(3);
			await expect(button).toHaveAccessibleName("Everything we bake");
		});
	},
};

/** On the alternate surface, so it never wears the same ground as the band beside it. */
export const AltSurface: Story = {
	args: { surface: "alt" },
	play: async ({ canvas }) => {
		const band = canvas.getByRole("heading", { level: 2 }).closest("section") as HTMLElement;
		await expect(getComputedStyle(band).backgroundColor).toBe(
			resolvedColor(band, "var(--surface-alt)"),
		);
	},
};

/** On a phone: one card to a row, the longest titles wrapping, never sideways. */
export const Phone: Story = {
	globals: pin("phone"),
	args: {
		items: highlights.map((card) => ({
			...card,
			title: `${card.title}, baked in the back of the shop before the doors open on Alder Street`,
		})),
	},
	play: async ({ canvas }) => {
		const [first, second] = canvas.getAllByRole("link");
		await expect(second.getBoundingClientRect().top).toBeGreaterThan(
			first.getBoundingClientRect().bottom,
		);
		await expectNoSidewaysScroll();
	},
};

/**
 * A grid that opens its page (`leadPriority`) loads its first card's picture
 * at once and at high priority, and only that one: the rest of its row waits
 * for the screen like every card in a band lower on a page.
 */
export const LeadPriority: Story = {
	args: { leadPriority: true },
	play: async ({ canvasElement }) => {
		const [first, ...rest] = [...canvasElement.querySelectorAll("img")];
		await expect(first).toHaveAttribute("fetchpriority", "high");
		await expect(first).not.toHaveAttribute("loading");
		await expect(rest).toHaveLength(2);
		for (const picture of rest) {
			await expect(picture).toHaveAttribute("loading", "lazy");
			await expect(picture).not.toHaveAttribute("fetchpriority");
		}
	},
};
