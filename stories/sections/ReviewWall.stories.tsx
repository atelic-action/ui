import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { ReviewCarousel, ReviewWall } from "../../src/sections";
import { longestReview, manyReviews, reviews, unbroken } from "../fixtures/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Shows every review on a page of its own, filterable, sortable, and a few
 * rows at a time behind Load more when asked; use `ReviewCarousel` for a
 * highlight on another page. The reviews page: a
 * heading, a tag filter and a date sort when the data can drive them, and a
 * grid of cards, a long quote clamped behind Read more. Given `rows`, it
 * shows that many full rows and a Load more button that shows as many again.
 */
const meta = {
	title: "Sections/ReviewWall",
	component: ReviewWall,
	args: {
		eyebrow: "Reviews",
		title: "What the line says",
		lead: "Quoted as written, with the name each reviewer gave.",
		items: reviews,
		allTagsLabel: "Everything we bake",
	},
	decorators: [
		// The page's own band, as a site sets the wall; a wall given a
		// band draws its own band, so it gets none.
		(Story, { args }) =>
			args.band ? (
				<Story />
			) : (
				<section className="section">
					<div className="wrap">
						<Story />
					</div>
				</section>
			),
	],
	globals: pin("desktop"),
} satisfies Meta<typeof ReviewWall>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

/** The reviewers' names, in the order the wall shows them. */
const names = (canvas: Canvas) =>
	canvas
		.getAllByRole("figure")
		.map(
			(card: HTMLElement) =>
				manyReviews
					.concat(longestReview)
					.find((review) => within(card).queryByText(review.by, { exact: true }))?.by,
		);

/** Newest first, each card's date linking out to the review at its source. The data arrives oldest first, so the sort has work to do. */
export const Default: Story = {
	args: { items: [...reviews].reverse() },
	play: async ({ canvas, step }) => {
		await step("the newest first", async () => {
			await expect(names(canvas)).toEqual([
				"Priya N.",
				"Marcus T.",
				"Dana R.",
				"Owen at Lantern Coffee",
			]);
		});
		await step("a dated review with a source links out in a new tab", async () => {
			const link = canvas.getByRole("link", {
				name: "Read the 2026-09-14 review from Priya N. at its source",
			});
			await expect(link).toHaveAttribute("href", "https://reviews.example.com/1");
			await expect(link).toHaveAttribute("target", "_blank");
		});
		await step("a dated review with no source shows its date as text", async () => {
			await expect(canvas.getByText("2026-06-21")).toBeVisible();
			await expect(canvas.queryByRole("link", { name: /2026-06-21/ })).toBeNull();
		});
		await step("the two controls, named for what they do", async () => {
			await expect(canvas.getByRole("combobox", { name: "Filter reviews by tag" })).toHaveValue("");
			await expect(canvas.getByRole("combobox", { name: "Sort reviews by date" })).toHaveValue(
				"newest",
			);
		});
	},
};

/** The filter keeps a tag's reviews; back to everything brings them all back. */
export const Filter: Story = {
	play: async ({ canvas, userEvent, step }) => {
		const filter = canvas.getByRole("combobox", { name: "Filter reviews by tag" });
		await step("the options are the data's tags, sorted, after the label for all", async () => {
			const options = within(filter)
				.getAllByRole("option")
				.map((option) => option.textContent);
			await expect(options).toEqual([
				"Everything we bake",
				"Bread",
				"Cakes",
				"Pastry",
				"Wholesale",
			]);
		});
		await step("Cakes keeps the one cake review", async () => {
			await userEvent.selectOptions(filter, "Cakes");
			await expect(names(canvas)).toEqual(["Marcus T."]);
		});
		await step("back to everything, all four return", async () => {
			await userEvent.selectOptions(filter, "");
			await expect(canvas.getAllByRole("figure")).toHaveLength(4);
		});
	},
};

/** The sort turns the wall oldest first, and back. */
export const Sort: Story = {
	play: async ({ canvas, userEvent }) => {
		const sort = canvas.getByRole("combobox", { name: "Sort reviews by date" });
		await userEvent.selectOptions(sort, "oldest");
		await expect(names(canvas)).toEqual([
			"Owen at Lantern Coffee",
			"Dana R.",
			"Marcus T.",
			"Priya N.",
		]);
		await userEvent.selectOptions(sort, "newest");
		await expect(names(canvas)[0]).toBe("Priya N.");
	},
};

/**
 * A quote past the budget is clamped behind Read more; the button opens it
 * and closes it again, saying which it is. The full words ship either way.
 */
export const ReadMore: Story = {
	play: async ({ canvas, userEvent, step }) => {
		const more = canvas.getByRole("button", { name: "Read more" });
		const quote = canvas.getByText(/Country sourdough with a crust/);
		const clamped = quote.getBoundingClientRect().height;
		await step("closed, the quote is clamped, and only the long one has the button", async () => {
			await expect(canvas.getAllByRole("button")).toHaveLength(1);
			await expect(more).toHaveAttribute("aria-expanded", "false");
			await expect(quote).toHaveTextContent(/three in the morning to do them properly/);
		});
		await step("Read more opens it in full", async () => {
			await userEvent.click(more);
			await expect(more).toHaveAttribute("aria-expanded", "true");
			await expect(more).toHaveAccessibleName("Show less");
			await expect(quote.getBoundingClientRect().height).toBeGreaterThan(clamped);
		});
		await step("Show less clamps it again, by the keyboard too", async () => {
			more.focus();
			await userEvent.keyboard("{Enter}");
			await expect(more).toHaveAttribute("aria-expanded", "false");
			await expect(Math.round(quote.getBoundingClientRect().height)).toBe(Math.round(clamped));
		});
	},
};

/** A larger budget: nothing clamps, and no button. */
export const NoClamp: Story = {
	args: { clampAt: 1000 },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** The controls turned off, though the data could drive them. */
export const NoControls: Story = {
	args: { filterable: false, sortable: false, items: [...reviews].reverse() },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("combobox")).toBeNull();
		// Unsorted, the wall keeps the data's order: here the oldest first.
		await expect(names(canvas)[0]).toBe("Owen at Lantern Coffee");
	},
};

/** Data with no tags and no dates: no controls at all, and no top row on a card. */
export const BareWall: Story = {
	args: {
		eyebrow: undefined,
		title: undefined,
		lead: undefined,
		items: reviews.map(({ quote, by, detail }) => ({ quote, by, detail })),
	},
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("combobox")).toBeNull();
		await expect(canvas.queryByRole("heading")).toBeNull();
		await expect(canvas.queryByRole("link")).toBeNull();
	},
};

/** Two across on a tablet. */
export const Tablet: Story = {
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const [a, b, c] = canvas
			.getAllByRole("figure")
			.map((card) => Math.round(card.getBoundingClientRect().top));
		await expect(a).toBe(b);
		await expect(c).toBeGreaterThan(a);
	},
};

/** One to a row on a phone, with the longest review inside the page. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: { items: [...reviews, longestReview] },
	play: async ({ canvas }) => {
		const [a, b] = canvas.getAllByRole("figure").map((card) => card.getBoundingClientRect());
		await expect(b.top).toBeGreaterThanOrEqual(a.bottom);
		await expectNoSidewaysScroll();
	},
};

/**
 * One unbroken word as a reviewer's name, on a phone: the name breaks where
 * it must, and neither the card nor the page scrolls sideways.
 */
export const UnbrokenName: Story = {
	globals: pin("phone"),
	args: { items: [{ quote: "Best bread in the county.", by: unbroken }] },
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** The band behind a heading: the section it sits in, which has no role to find it by. */
const bandOf = (canvas: Canvas) =>
	canvas.getByRole("heading", { name: "What the line says" }).closest("section") as HTMLElement;

/**
 * Given `band`, the wall draws its own band, one band wide as the
 * page, its cards inside the page's column.
 */
export const OwnBand: Story = {
	args: { band: true },
	play: async ({ canvas, canvasElement, step }) => {
		const band = bandOf(canvas);
		await step("one band, the wall's own", async () => {
			await expect(canvasElement.querySelectorAll("section")).toHaveLength(1);
			await expect(band).toContainElement(canvas.getAllByRole("figure")[0] ?? null);
		});
		await step("its cards sit inside the band's padding", async () => {
			const edge = band.getBoundingClientRect();
			const [first] = canvas.getAllByRole("figure").map((card) => card.getBoundingClientRect());
			await expect(first?.left).toBeGreaterThan(edge.left);
			await expect(first?.top).toBeGreaterThan(edge.top);
		});
	},
};

/** The wall's own band on the alternate surface. */
export const AltBand: Story = {
	args: { band: true, surface: "alt" },
	play: async ({ canvas }) => {
		// The page band is see through; the alternate one paints its own ground.
		await expect(getComputedStyle(bandOf(canvas)).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
	},
};

/**
 * The reviews page's order: the carousel on the alternate band, then the
 * wall on its own band on the page surface, the two meeting edge to edge.
 */
export const AfterTheCarousel: Story = {
	args: { band: true, eyebrow: undefined, title: "Every review", lead: undefined },
	render: (args) => (
		<>
			<ReviewCarousel
				eyebrow="What the line says"
				score="4.9"
				rating={5}
				caption="from 200+ Google reviews"
				items={reviews}
				autoAdvance={false}
				surface="alt"
			/>
			<ReviewWall {...args} />
		</>
	),
	play: async ({ canvas }) => {
		const carousel = canvas.getByText("4.9").closest("section") as HTMLElement;
		const wall = canvas
			.getByRole("heading", { name: "Every review" })
			.closest("section") as HTMLElement;
		await expect(Math.round(wall.getBoundingClientRect().top)).toBe(
			Math.round(carousel.getBoundingClientRect().bottom),
		);
		await expect(getComputedStyle(wall).backgroundColor).not.toBe(
			getComputedStyle(carousel).backgroundColor,
		);
	},
};

/** The cards a reader sees: a card waiting behind Load more is out of the page. */
const cards = (canvas: Canvas): HTMLElement[] => canvas.getAllByRole("figure");

/** The top of each card a reader sees, rounded, so a row is the cards sharing one. */
const rowsOf = (canvas: Canvas) => {
	const tops = cards(canvas).map((card) => Math.round(card.getBoundingClientRect().top));
	return [...new Set(tops)].map((top) => tops.filter((each) => each === top).length);
};

const loadMore = (canvas: Canvas) => canvas.queryByRole("button", { name: "Load more reviews" });

/**
 * Twenty six reviews shown three rows at a time: three full rows of three
 * on a desktop, then a Load more button under them that shows three rows
 * more on each press and goes once every review is out.
 */
export const LoadMore: Story = {
	args: { items: manyReviews, rows: 3 },
	play: async ({ canvas, userEvent, step }) => {
		await step("the first view is three full rows of three", async () => {
			await expect(rowsOf(canvas)).toEqual([3, 3, 3]);
		});
		await step("a waiting card is out of the tab order: its link refuses focus", async () => {
			const waiting = canvas.getByRole("link", {
				name: "Read the 2026-08-22 review from Cal D. at its source",
				hidden: true,
			});
			waiting.focus();
			await expect(waiting).not.toHaveFocus();
			await expect(waiting).not.toBeVisible();
		});
		await step("a press shows three rows more and moves focus to the first of them", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(rowsOf(canvas)).toEqual([3, 3, 3, 3, 3, 3]);
			await waitFor(() => expect(cards(canvas)[9]).toHaveFocus());
			await expect(cards(canvas)[9]).toHaveTextContent("Cal D.");
			await expect(canvas.getByText("Showing 18 of 26 reviews")).toBeInTheDocument();
		});
		await step("the card's link is a stop now", async () => {
			const link = canvas.getByRole("link", {
				name: "Read the 2026-08-22 review from Cal D. at its source",
			});
			link.focus();
			await expect(link).toHaveFocus();
		});
		await step("the last press shows the rest, and the button goes", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(cards(canvas)).toHaveLength(26);
			await expect(rowsOf(canvas)).toEqual([3, 3, 3, 3, 3, 3, 3, 3, 2]);
			await expect(loadMore(canvas)).toBeNull();
			await waitFor(() => expect(cards(canvas)[18]).toHaveFocus());
			await expect(canvas.getByText("Showing 26 of 26 reviews")).toBeInTheDocument();
		});
	},
};

/** On a tablet the same rows are two across: six cards, then six more by the keyboard. */
export const LoadMoreTablet: Story = {
	globals: pin("tablet"),
	args: { items: manyReviews, rows: 3 },
	play: async ({ canvas, userEvent, step }) => {
		await step("the first view is three full rows of two", async () => {
			await expect(rowsOf(canvas)).toEqual([2, 2, 2]);
		});
		await step("Enter on the button shows three rows more", async () => {
			loadMore(canvas)?.focus();
			await userEvent.keyboard("{Enter}");
			await expect(rowsOf(canvas)).toEqual([2, 2, 2, 2, 2, 2]);
			await waitFor(() => expect(cards(canvas)[6]).toHaveFocus());
		});
		await step("two more presses still leave two waiting, and the fourth shows them", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(cards(canvas)).toHaveLength(24);
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(cards(canvas)).toHaveLength(26);
			await expect(loadMore(canvas)).toBeNull();
		});
	},
};

/**
 * On a phone, one card to a row, the first view is five cards whatever
 * `rows` is, a screenful or two, and each press shows five more.
 */
export const LoadMorePhone: Story = {
	globals: pin("phone"),
	args: { items: manyReviews, rows: 3 },
	play: async ({ canvas, userEvent, step }) => {
		await step("five cards, one to a row, and the button under them", async () => {
			await expect(rowsOf(canvas)).toEqual([1, 1, 1, 1, 1]);
			const button = (loadMore(canvas) as HTMLElement).getBoundingClientRect();
			await expect(button.top).toBeGreaterThan(
				cards(canvas)[4]?.getBoundingClientRect().bottom ?? 0,
			);
		});
		await step("a press shows five more", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(cards(canvas)).toHaveLength(10);
			await waitFor(() => expect(cards(canvas)[5]).toHaveFocus());
			await expectNoSidewaysScroll();
		});
	},
};

/** Seven reviews on a phone: five show, and the button waits under them for the other two. */
export const LoadMoreSevenOnPhone: Story = {
	globals: pin("phone"),
	args: { items: manyReviews.slice(0, 7), rows: 3 },
	play: async ({ canvas, userEvent }) => {
		await expect(cards(canvas)).toHaveLength(5);
		await userEvent.click(loadMore(canvas) as HTMLElement);
		await expect(cards(canvas)).toHaveLength(7);
		await expect(loadMore(canvas)).toBeNull();
	},
};

/** The same seven on a desktop fit in three rows of three: every one shows and the button is hidden. */
export const LoadMoreSevenOnDesktop: Story = {
	args: { items: manyReviews.slice(0, 7), rows: 3 },
	play: async ({ canvas }) => {
		await expect(cards(canvas)).toHaveLength(7);
		await expect(loadMore(canvas)).toBeNull();
	},
};

/** The button sits centered under the grid, on the quiet ghost look. */
export const LoadMoreCentered: Story = {
	args: { items: manyReviews, rows: 2 },
	play: async ({ canvas }) => {
		const button = (loadMore(canvas) as HTMLElement).getBoundingClientRect();
		const grid = (
			(cards(canvas)[0] as HTMLElement).parentElement as HTMLElement
		).getBoundingClientRect();
		await expect(
			Math.abs(button.left + button.width / 2 - (grid.left + grid.width / 2)),
		).toBeLessThanOrEqual(1);
		await expect(button.top).toBeGreaterThan(grid.bottom);
	},
};

/**
 * A new filter or sort starts its result at the first view again, and a
 * result that fits in the first view gets no button.
 */
export const LoadMoreFilter: Story = {
	args: { items: manyReviews, rows: 3 },
	play: async ({ canvas, userEvent, step }) => {
		const filter = canvas.getByRole("combobox", { name: "Filter reviews by tag" });
		const sort = canvas.getByRole("combobox", { name: "Sort reviews by date" });
		await step("Bread's ten reviews show nine, with the button", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await userEvent.selectOptions(filter, "Bread");
			await expect(cards(canvas)).toHaveLength(9);
			await expect(loadMore(canvas)).toBeVisible();
		});
		await step("a press shows the tenth, and the button goes", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(cards(canvas)).toHaveLength(10);
			await expect(loadMore(canvas)).toBeNull();
		});
		await step("Cakes' three fit in the first view: no button", async () => {
			await userEvent.selectOptions(filter, "Cakes");
			await expect(names(canvas)).toEqual(["Yara P.", "Marcus T.", "Juno T."]);
			await expect(loadMore(canvas)).toBeNull();
		});
		await step("back to everything, the first view again", async () => {
			await userEvent.selectOptions(filter, "");
			await expect(cards(canvas)).toHaveLength(9);
		});
		await step("a new sort starts at the first view too", async () => {
			await userEvent.click(loadMore(canvas) as HTMLElement);
			await expect(cards(canvas)).toHaveLength(18);
			await userEvent.selectOptions(sort, "oldest");
			await expect(cards(canvas)).toHaveLength(9);
			await expect(names(canvas)[0]).toBe("Vera K.");
		});
	},
};

/** The four reviews fit in three rows: every one shows and no button is drawn. */
export const LoadMoreFits: Story = {
	args: { rows: 3 },
	play: async ({ canvas }) => {
		await expect(cards(canvas)).toHaveLength(4);
		await expect(loadMore(canvas)).toBeNull();
	},
};

/**
 * The reviews page as a site sets it: the carousel on the alternate band,
 * then the wall on its own band, three rows at a time.
 */
export const LoadMoreAfterTheCarousel: Story = {
	args: {
		band: true,
		eyebrow: undefined,
		title: "Every review",
		lead: undefined,
		items: manyReviews,
		rows: 3,
	},
	render: (args) => (
		<>
			<ReviewCarousel
				eyebrow="What the line says"
				score="4.9"
				rating={5}
				caption="from 200+ Google reviews"
				items={reviews}
				autoAdvance={false}
				surface="alt"
			/>
			<ReviewWall {...args} />
		</>
	),
	play: async ({ canvas }) => {
		const wall = canvas
			.getByRole("heading", { name: "Every review" })
			.closest("section") as HTMLElement;
		const button = loadMore(canvas) as HTMLElement;
		await expect(within(wall).getAllByRole("figure")).toHaveLength(9);
		await expect(wall).toContainElement(button);
		await expect(button.getBoundingClientRect().bottom).toBeLessThan(
			wall.getBoundingClientRect().bottom,
		);
	},
};
