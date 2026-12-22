import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button, GridLayout, HighlightCard, ImageFrame } from "../../src/primitives";
import { journalCards, longWord, menuCards, recentOrders } from "../fixtures/primitives";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Lifts out one thing (a finished piece of work, an article, an event) as a
 * card, when a page shows a few of them side by side. An eyebrow, a title, a
 * line or two of body, and a meta line, with a small square picture beside
 * them, a picture across the top (`stacked`), a picture column of its own
 * (`wide`), or none at all; given a link and no rows of links, a compact or
 * stacked card is the link as a whole. `HighlightGrid` sets a band of them.
 */
const meta = {
	title: "Primitives/HighlightCard",
	component: HighlightCard,
	args: recentOrders[0],
	// One card at the width a card takes in a grid; the grid stories render their own.
	render: (args) => (
		<div style={{ maxWidth: 420 }}>
			<HighlightCard {...args} />
		</div>
	),
	decorators: [
		(Story) => (
			<div className="wrap" style={{ paddingBlock: 24 }}>
				<Story />
			</div>
		),
	],
	globals: pin("desktop"),
} satisfies Meta<typeof HighlightCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A small square picture beside the text, the whole card one link. */
export const Picture: Story = {
	play: async ({ canvas }) => {
		const card = canvas.getByRole("link");
		await expect(card).toHaveAttribute("href", "/orders/lemon-cake");
		await expect(card).not.toHaveAttribute("target");
		await expect(canvas.getByRole("heading", { level: 3 })).toHaveTextContent("Fairhaven");
		const picture = canvas.getByRole("img", { name: "The lemon cake on its stand" });
		const box = picture.getBoundingClientRect();
		await expect(Math.round(box.width)).toBe(112);
		await expect(Math.round(box.height)).toBe(112);
		await expect(box.right).toBeLessThan(
			canvas.getByText("Fairhaven").getBoundingClientRect().left,
		);
		await expect(picture).toHaveAttribute("loading", "lazy");
	},
};

/**
 * The one card that opens its page (`priority`) loads its picture at once and
 * at high fetch priority; without it the picture waits for the screen.
 */
export const PicturePriority: Story = {
	args: { priority: true },
	play: async ({ canvas }) => {
		const picture = canvas.getByRole("img", { name: "The lemon cake on its stand" });
		await expect(picture).toHaveAttribute("fetchpriority", "high");
		await expect(picture).not.toHaveAttribute("loading");
	},
};

/** No picture: the article's look, an eyebrow over its title and meta line. */
export const NoPicture: Story = {
	args: { ...journalCards[0], body: undefined, detail: undefined, image: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("img")).toBeNull();
		const eyebrow = canvas.getByText("From the oven").getBoundingClientRect();
		const title = canvas.getByRole("heading", { level: 3 }).getBoundingClientRect();
		await expect(eyebrow.bottom).toBeLessThanOrEqual(title.top);
		await expect(canvas.getByRole("link")).toHaveAttribute("href", "/blog/rye");
	},
};

/** With no link it is a plain card. */
export const Plain: Story = {
	args: { href: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("link")).toBeNull();
		await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
	},
};

/** Before the photography exists: the shot brief in the square, silent to a screen reader. */
export const Placeholder: Story = {
	args: { image: undefined, placeholder: "Photo: the cake" },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Photo: the cake")).toBeVisible();
		await expect(canvas.getByRole("link")).toHaveAccessibleName(
			"Fairhaven A three tier lemon cake Wedding, 120 guests June 2026",
		);
	},
};

/** A card that opens another site: a new tab, and a screen reader is told so. */
export const External: Story = {
	args: { href: "https://example.com/orders", external: true },
	play: async ({ canvas }) => {
		const card = canvas.getByRole("link");
		await expect(card).toHaveAttribute("target", "_blank");
		await expect(card).toHaveAccessibleName(/opens in a new tab$/);
	},
};

/** The title's level set by the page, under a heading of its own. */
export const HeadingLevel: Story = {
	args: { headingLevel: 2 },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("Fairhaven");
	},
};

/** The longest content: a long unbroken word, and every line filled, on a phone. */
export const LongestContent: Story = {
	args: {
		eyebrow: "From the oven",
		title: longWord,
		body: "A three tier lemon cake with elderflower curd between every layer",
		detail: "Wedding at the Birchmoor mill, 120 guests and a cake for the staff",
		meta: "June 2026, delivered at dawn",
	},
	globals: pin("phone"),
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** Three cards with pictures in a grid at least 320px a card: as many across as the column holds. */
export const InGrid: Story = {
	render: () => (
		<GridLayout minItemWidth={320} ariaLabel="Recent orders">
			{recentOrders.map((order) => (
				<HighlightCard key={order.title} {...order} />
			))}
		</GridLayout>
	),
	play: async ({ canvas }) => {
		const cards = canvas.getAllByRole("link");
		await expect(cards).toHaveLength(3);
		await expect(cards[1].getBoundingClientRect().top).toBe(cards[0].getBoundingClientRect().top);
		await expect(cards[1].getBoundingClientRect().left).toBeGreaterThan(
			cards[0].getBoundingClientRect().right,
		);
	},
};

/** The articles' grid on a phone: one card to a line, never sideways. */
export const InGridPhone: Story = {
	globals: pin("phone"),
	render: () => (
		<GridLayout minItemWidth={280} gap="20px" stretch ariaLabel="From the journal">
			{journalCards.map((post) => (
				<HighlightCard key={post.title} {...post} />
			))}
		</GridLayout>
	),
	play: async ({ canvas }) => {
		const cards = canvas.getAllByRole("link");
		await expect(cards[1].getBoundingClientRect().top).toBeGreaterThan(
			cards[0].getBoundingClientRect().bottom,
		);
		await expectNoSidewaysScroll();
	},
};

/** A card that holds links is never one link: the title is the link, and each row its own. */
export const CompactWithLinks: Story = {
	args: { links: menuCards[0].links },
	play: async ({ canvas }) => {
		const links = canvas.getAllByRole("link");
		await expect(links.map((link) => link.getAttribute("href"))).toEqual([
			"/orders/lemon-cake",
			"/menu/bread/sourdough",
			"/menu/bread/rye",
			"/menu/bread/seeded",
		]);
		await expect(canvas.getByRole("link", { name: "Fairhaven" })).toBeVisible();
		await expect(within(canvas.getByRole("heading", { level: 3 })).getByRole("link")).toBeVisible();
		// No link holds another.
		for (const link of links) await expect(link.querySelector("a")).toBeNull();
	},
};

/**
 * The stacked layout: the picture across the top of the card, filled edge to
 * edge, and the words under it, for a row of cards that lead with their pictures.
 */
export const Stacked: Story = {
	args: { layout: "stacked" },
	play: async ({ canvas }) => {
		const card = canvas.getByRole("link");
		const picture = canvas.getByRole("img", { name: "The lemon cake on its stand" });
		const title = canvas.getByRole("heading", { level: 3 });
		const box = picture.getBoundingClientRect();
		await expect(box.bottom).toBeLessThanOrEqual(title.getBoundingClientRect().top);
		// Edge to edge: the picture fills the card inside its border.
		await expect(Math.round(box.width)).toBe(card.clientWidth);
		await expect(Math.round(box.left)).toBe(
			Math.round(card.getBoundingClientRect().left + card.clientLeft),
		);
		await expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
	},
};

/** Stacked before the photography exists: the shot brief across the top, silent to a screen reader. */
export const StackedPlaceholder: Story = {
	args: { layout: "stacked", image: undefined, placeholder: "Photo: the cake" },
	play: async ({ canvas }) => {
		const brief = canvas.getByText("Photo: the cake");
		await expect(brief).toBeVisible();
		await expect(brief.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			canvas.getByRole("heading", { level: 3 }).getBoundingClientRect().top,
		);
		await expect(canvas.getByRole("link")).toHaveAccessibleName(
			"Fairhaven A three tier lemon cake Wedding, 120 guests June 2026",
		);
	},
};

/**
 * A stacked card with a page and no links is one link as a whole, named by
 * its title and the words under it, with no link inside it.
 */
export const StackedWholeLink: Story = {
	args: {
		...journalCards[1],
		layout: "stacked",
		body: undefined,
		detail: undefined,
		image: undefined,
		placeholder: "Photo: a cake on the bench",
	},
	play: async ({ canvas }) => {
		const links = canvas.getAllByRole("link");
		await expect(links).toHaveLength(1);
		const [card] = links;
		await expect(card).toHaveAttribute("href", "/blog/cake-notice");
		await expect(card).toHaveAccessibleName(
			"Cakes What two days of notice buys a wedding cake 6 min read",
		);
		await expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent(
			"What two days of notice buys a wedding cake",
		);
		await expect(card.querySelector("a")).toBeNull();
	},
};

/** A stacked card on a phone: the picture still on top, the longest word wrapping, never sideways. */
export const StackedPhone: Story = {
	globals: pin("phone"),
	args: { layout: "stacked", title: longWord },
	play: async ({ canvas }) => {
		const picture = canvas.getByRole("img", { name: "The lemon cake on its stand" });
		await expect(picture.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			canvas.getByRole("heading", { level: 3 }).getBoundingClientRect().top,
		);
		await expectNoSidewaysScroll();
	},
};

const wideRender = (args: Parameters<typeof HighlightCard>[0]) => <HighlightCard {...args} />;

/**
 * The wide layout: the picture fills a column of its own beside the text, the
 * title with its badge, a body line, and the pages beneath as rows of links.
 * The title is the link to the card's page, and the picture a second way to
 * it for the pointer, out of the tab order and silent.
 */
export const Wide: Story = {
	args: { ...menuCards[0], layout: "wide" },
	render: wideRender,
	play: async ({ canvas, step, userEvent }) => {
		const title = canvas.getByRole("link", { name: "Bread" });
		await step("the title is the link to the card's page", async () => {
			await expect(title).toHaveAttribute("href", "/menu/bread");
			await expect(canvas.getByRole("heading", { level: 3 })).toHaveTextContent("Bread");
		});
		await step("the picture fills its column, at most 320px, edge to edge", async () => {
			const picture = canvas.getByRole("img", { hidden: true });
			const box = picture.getBoundingClientRect();
			await expect(Math.round(box.width)).toBe(320);
			await expect(box.height).toBeGreaterThanOrEqual(200);
			await expect(box.right).toBeLessThan(title.getBoundingClientRect().left);
			await expect(getComputedStyle(picture).objectFit).toBe("cover");
		});
		await step("the picture's link is for the pointer only", async () => {
			const pictureLink = canvas.getByRole("img", { hidden: true }).closest("a");
			await expect(pictureLink).toHaveAttribute("href", "/menu/bread");
			await expect(pictureLink).toHaveAttribute("tabindex", "-1");
			await expect(pictureLink).toHaveAttribute("aria-hidden", "true");
			await expect(canvas.getAllByRole("link", { name: "Bread" })).toHaveLength(1);
		});
		await step("the badge sits beside the title on its line", async () => {
			const badge = canvas.getByText("Daily").getBoundingClientRect();
			const words = title.getBoundingClientRect();
			await expect(badge.left).toBeGreaterThan(words.right);
			await expect(
				Math.abs((badge.top + badge.bottom) / 2 - (words.top + words.bottom) / 2),
			).toBeLessThan(4);
		});
		await step("each row is a link with its arrow at the right edge, a finger tall", async () => {
			const row = canvas.getByRole("link", { name: "Three day rye" });
			await expect(row).toHaveAttribute("href", "/menu/bread/rye");
			const box = row.getBoundingClientRect();
			await expect(box.height).toBeGreaterThanOrEqual(44);
			const arrow = within(row).getByText("→");
			await expect(arrow).toHaveAttribute("aria-hidden", "true");
			await expect(Math.round(arrow.getBoundingClientRect().right)).toBe(Math.round(box.right));
		});
		await step("the keyboard meets the title, then each row, and never the picture", async () => {
			const order: (string | null | undefined)[] = [];
			for (let i = 0; i < 4; i++) {
				await userEvent.tab();
				order.push(document.activeElement?.textContent);
			}
			await expect(order).toEqual([
				"Bread",
				"Country sourdough→",
				"Three day rye→",
				"Seeded loaf→",
			]);
			await expect(getComputedStyle(document.activeElement as Element).outlineStyle).toBe("solid");
		});
	},
};

/** A wide card with no page: the title is words, and the picture is a plain picture a screen reader hears. */
export const WidePlain: Story = {
	args: { ...menuCards[1], layout: "wide", href: undefined },
	render: wideRender,
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("link", { name: "Cakes" })).toBeNull();
		await expect(canvas.getByRole("heading", { level: 3 })).toHaveTextContent("Cakes");
		await expect(canvas.getByRole("img", { name: "The lemon cake on its stand" })).toBeVisible();
		await expect(canvas.getAllByRole("link")).toHaveLength(2);
	},
};

/** A row with no page is plain words with no arrow. */
export const WideRowWithoutPage: Story = {
	args: {
		...menuCards[0],
		layout: "wide",
		links: [
			{ label: "Country sourdough", href: "/menu/bread/sourdough" },
			{ label: "Spelt, coming in spring" },
		],
	},
	render: wideRender,
	play: async ({ canvas }) => {
		const words = canvas.getByText("Spelt, coming in spring");
		await expect(words.closest("a")).toBeNull();
		await expect(words.parentElement?.textContent).not.toContain("→");
	},
};

/** Links to another site open a new tab, and say so; a phone link never does. */
export const WideExternal: Story = {
	args: {
		...menuCards[0],
		layout: "wide",
		href: "https://example.com/bread",
		external: true,
		links: [
			{ label: "Order through the cafe", href: "https://example.com/order", external: true },
			{ label: "Call the shop", href: "tel:+15555550142", external: true },
		],
	},
	render: wideRender,
	play: async ({ canvas }) => {
		const title = canvas.getByRole("link", { name: /^Bread\W+opens in a new tab$/ });
		await expect(title).toHaveAttribute("target", "_blank");
		await expect(
			canvas.getByRole("link", { name: /^Order through the cafe\W+opens in a new tab$/ }),
		).toHaveAttribute("target", "_blank");
		await expect(canvas.getByRole("link", { name: "Call the shop" })).not.toHaveAttribute("target");
	},
};

/** Before the photography exists: the shot brief fills the wide picture column. */
export const WidePlaceholder: Story = {
	args: {
		...menuCards[0],
		layout: "wide",
		image: undefined,
		placeholder: "Photo: the morning bake on the racks",
	},
	render: (args) => (
		<>
			<HighlightCard {...args} />
			<div style={{ marginTop: 24, maxWidth: 320 }}>
				<ImageFrame placeholder="Photo: a frame of its own" aspectRatio="4/3" />
			</div>
		</>
	),
	play: async ({ canvas }) => {
		const brief = canvas.getByText("Photo: the morning bake on the racks");
		await expect(brief).toBeVisible();
		// The brief sets as one in a frame of its own does, not as the compact square's.
		const own = getComputedStyle(canvas.getByText("Photo: a frame of its own"));
		await expect(getComputedStyle(brief).fontSize).toBe(own.fontSize);
		await expect(getComputedStyle(brief).paddingTop).toBe(own.paddingTop);
		await expect(Number.parseFloat(getComputedStyle(brief).fontSize)).toBeGreaterThanOrEqual(12);
		const box = brief.getBoundingClientRect();
		await expect(Math.round(box.width)).toBe(320);
		await expect(box.right).toBeLessThan(
			canvas.getByRole("link", { name: "Bread" }).getBoundingClientRect().left,
		);
	},
};

/** A wide card with no picture is its text alone. */
export const WideNoPicture: Story = {
	args: { ...menuCards[0], layout: "wide", image: undefined },
	render: wideRender,
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("img", { hidden: true })).toBeNull();
		await expect(canvas.getByRole("link", { name: "Bread" })).toBeVisible();
	},
};

/** One wide card to a row, each the same size, as a page of services stacks them. */
export const WideInGrid: Story = {
	globals: pin("desktop"),
	render: () => (
		<GridLayout columns={1} narrowColumns={1} gap="20px" as="div">
			{menuCards.map((card) => (
				<HighlightCard key={card.title} {...card} layout="wide" />
			))}
		</GridLayout>
	),
	play: async ({ canvas }) => {
		const [bread, cakes] = canvas.getAllByRole("heading", { level: 3 });
		await expect(cakes.getBoundingClientRect().top).toBeGreaterThan(
			bread.getBoundingClientRect().bottom,
		);
		await expect(Math.round(bread.getBoundingClientRect().left)).toBe(
			Math.round(cakes.getBoundingClientRect().left),
		);
	},
};

/** Below 560px the picture sits on top at 16 by 9, over the text, and nothing scrolls sideways. */
export const WidePhone: Story = {
	globals: pin("phone"),
	args: { ...menuCards[0], layout: "wide", title: longWord },
	render: wideRender,
	play: async ({ canvas }) => {
		const picture = canvas.getByRole("img", { hidden: true }).getBoundingClientRect();
		const title = canvas.getByRole("heading", { level: 3 }).getBoundingClientRect();
		await expect(picture.bottom).toBeLessThanOrEqual(title.top);
		await expect(picture.width / picture.height).toBeCloseTo(16 / 9, 1);
		await expectNoSidewaysScroll();
	},
};

/**
 * A button inside a card keeps its own look: the card styles its own links
 * by class, never every link inside it (Component Rules 7), so a button in
 * the body or the badge focuses and colors as a button outside the card.
 */
export const ButtonInside: Story = {
	args: {
		...menuCards[0],
		layout: "wide",
		body: (
			<Button href="/order" variant="primary">
				Order ahead
			</Button>
		),
		badge: (
			<Button href="/daily" variant="ghost" size="md">
				Daily
			</Button>
		),
	},
	render: (args) => (
		<>
			<HighlightCard {...args} />
			<p style={{ marginTop: 24 }}>
				<Button href="/order-outside" variant="primary">
					Order outside
				</Button>{" "}
				<Button href="/daily-outside" variant="ghost" size="md">
					Daily outside
				</Button>{" "}
				<Button href="/cakes-outside" variant="ghost">
					Cakes outside
				</Button>
			</p>
			<div style={{ marginTop: 24, maxWidth: 420 }}>
				<HighlightCard
					title={
						<Button href="/cakes" variant="ghost">
							Cakes
						</Button>
					}
					body="A plain card whose title is a button."
				/>
			</div>
		</>
	),
	play: async ({ canvas }) => {
		const look = (element: HTMLElement) => {
			element.focus();
			const style = getComputedStyle(element);
			return [style.color, style.outlineStyle, style.outlineColor, style.outlineOffset].join(" ");
		};
		await expect(look(canvas.getByRole("link", { name: "Order ahead" }))).toBe(
			look(canvas.getByRole("link", { name: "Order outside" })),
		);
		await expect(look(canvas.getByRole("link", { name: "Daily" }))).toBe(
			look(canvas.getByRole("link", { name: "Daily outside" })),
		);
		await expect(look(canvas.getByRole("link", { name: "Cakes" }))).toBe(
			look(canvas.getByRole("link", { name: "Cakes outside" })),
		);
	},
};

/** A lazy picture under a full run's load can take longer than the default second to load. */
const LAZY = { timeout: 5000 };

/**
 * A picture cut at three widths, named in the query so each story's cuts are
 * its own and the one the browser chose can be read off `currentSrc`.
 */
const cuts = (src: string, story: string, widths = [400, 640, 1024]) =>
	widths.map((width) => ({ src: `${src}?cut=${story}-${width}`, width }));

/**
 * A stacked card given its picture as a set of widths: on a desktop the
 * browser takes the cut for the 460px the card is drawn at at most, the 640.
 */
export const StackedWidths: Story = {
	args: {
		layout: "stacked",
		image: { ...recentOrders[0].image, sources: cuts(recentOrders[0].image.src, "stacked") },
	},
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "The lemon cake on its stand" });
		await expect(img).toHaveAttribute("loading", "lazy");
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=stacked-640$/), LAZY);
	},
};

/** The same set on a phone: the 400 pixel cut, the phone's, never the desktop's. */
export const StackedWidthsPhone: Story = {
	globals: pin("phone"),
	args: {
		layout: "stacked",
		image: {
			...recentOrders[0].image,
			sources: cuts(recentOrders[0].image.src, "stacked-phone"),
		},
	},
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "The lemon cake on its stand" });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=stacked-phone-400$/), LAZY);
	},
};

/** A compact card's 112px square takes the smallest cut that fills it, never a screen's width. */
export const CompactWidths: Story = {
	args: {
		image: {
			...recentOrders[0].image,
			sources: cuts(recentOrders[0].image.src, "compact", [120, 400, 640]),
		},
	},
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "The lemon cake on its stand" });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=compact-120$/), LAZY);
	},
};
