import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BlogBrowser, Marquee, ProofFact } from "../../src/sections";
import { blogPosts, blogTopics } from "../fixtures/sections";
import { groundColor, resolvedColor } from "../support/color";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Is a blog's own page: the opener, a search over the posts, and the posts in
 * one shape, grouped under their topics when the page names them. It is the
 * page a help page of questions sits on, with posts in place of questions: a
 * search reads each post's title, subtitle, description, and topic, hides
 * the posts that do not match and the topics it empties, and while it is
 * typed shows every match at once.
 */
const meta = {
	title: "Sections/BlogBrowser",
	component: BlogBrowser,
	args: {
		hero: {
			eyebrow: "The journal",
			title: "Notes from the bakehouse",
			lead: "What we bake, why we bake it that way, and the shop around it.",
		},
		items: blogPosts,
	},
	globals: pin("desktop"),
} satisfies Meta<typeof BlogBrowser>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const search = (canvas: Canvas) => canvas.getByRole("searchbox", { name: "Search posts" });
const postTitles = (canvas: Canvas, level = 2) =>
	canvas.queryAllByRole("heading", { level }).map((heading: HTMLElement) => heading.textContent);
const topicHeadings = (canvas: Canvas) =>
	canvas.queryAllByRole("heading", { level: 2 }).map((heading: HTMLElement) => heading.textContent);
const rail = (canvas: Canvas) => canvas.queryByRole("navigation", { name: "Topics" });
const railTopics = (canvas: Canvas) =>
	within(canvas.getByRole("navigation", { name: "Topics" }))
		.getAllByRole("link")
		.map((link) => link.textContent);
const bandOf = (heading: HTMLElement) => heading.closest("section") as HTMLElement;
const opener = (canvas: Canvas) => bandOf(canvas.getByRole("heading", { level: 1 }));
/** The grounds of the opener and of each topic's band, top to bottom. */
const grounds = (canvas: Canvas) => [
	groundColor(opener(canvas)),
	...canvas
		.getAllByRole("heading", { level: 2 })
		.map((heading: HTMLElement) => groundColor(bandOf(heading))),
];

/** Every post as a card, three to a row, under the opener and its search. */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Notes from the bakehouse",
		);
		await expect(search(canvas)).toBeVisible();
		const list = canvas.getByRole("list", { name: "Posts" });
		await expect(within(list).getAllByRole("link")).toHaveLength(6);
		await expect(postTitles(canvas)).toHaveLength(6);
		await expect(rail(canvas)).toBeNull();
	},
};

/** A search narrows the posts to those whose words hold every word of it, whatever its case. */
export const SearchNarrows: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("a word in a title and a description, in capitals", async () => {
			await userEvent.type(search(canvas), "RYE");
			await expect(postTitles(canvas)).toEqual(["Why our rye rests two days"]);
		});
		await step("a word only a subtitle holds", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "levain");
			await expect(postTitles(canvas)).toEqual(["Feeding the starter at ten"]);
		});
		await step("a topic's name", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "pastry");
			await expect(postTitles(canvas)).toEqual([
				"What two days of notice buys a cake",
				"A note on cardamom",
			]);
		});
		await step("two words, one in a subtitle and one in a title, in either order", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "counter rye");
			await expect(postTitles(canvas)).toEqual(["Why our rye rests two days"]);
		});
		await step("clearing brings every post back", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
			await expect(postTitles(canvas)).toHaveLength(6);
			await expect(search(canvas)).toHaveFocus();
		});
	},
};

/**
 * Held to one row of two, the rest wait behind the Show All button; while a
 * search is typed every match shows and the button is gone.
 */
export const ShowAllWhileSearching: Story = {
	args: { columns: 2, visibleRows: 1 },
	play: async ({ canvas, userEvent, step }) => {
		const list = () => canvas.getByRole("list", { name: "Posts" });
		await step("with nothing typed, two posts show and the button waits", async () => {
			await expect(within(list()).getAllByRole("link")).toHaveLength(2);
			await expect(canvas.getByRole("button", { name: "Show all" })).toBeVisible();
		});
		await step("a search with three matches shows all three, and no button", async () => {
			await userEvent.type(search(canvas), "bake");
			await expect(within(list()).getAllByRole("link")).toHaveLength(3);
			await expect(canvas.queryByRole("button", { name: "Show all" })).toBeNull();
		});
		await step("cleared, the grid holds back again", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
			await expect(within(list()).getAllByRole("link")).toHaveLength(2);
			await expect(canvas.getByRole("button", { name: "Show all" })).toBeVisible();
		});
	},
};

/** No match: a line naming what was typed, and no posts. */
export const NoMatch: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "croissant");
		await expect(canvas.getByText('No matches for "croissant".')).toBeVisible();
		await expect(canvas.queryByRole("list", { name: "Posts" })).toBeNull();
		await expect(postTitles(canvas)).toHaveLength(0);
	},
};

/**
 * With topics, the posts group under each topic's heading in the order given,
 * the bands alternating their grounds, and a sticky row of the topics above.
 */
export const Topics: Story = {
	args: { topics: blogTopics },
	play: async ({ canvas, step }) => {
		await step("each topic is an h2, in the order given, its posts h3 under it", async () => {
			await expect(topicHeadings(canvas)).toEqual(["Bread", "Pastry", "The shop"]);
			await expect(postTitles(canvas, 3)).toEqual(blogPosts.map((post) => post.title));
		});
		await step("each post sits in its topic's band", async () => {
			const pastry = bandOf(canvas.getByRole("heading", { level: 2, name: "Pastry" }));
			await expect(
				within(pastry)
					.getAllByRole("heading", { level: 3 })
					.map((heading) => heading.textContent),
			).toEqual(["What two days of notice buys a cake", "A note on cardamom"]);
		});
		await step("the row of topics jumps to each band", async () => {
			await expect(railTopics(canvas)).toEqual(["Bread", "Pastry", "The shop"]);
			const shop = within(canvas.getByRole("navigation", { name: "Topics" })).getByRole("link", {
				name: "The shop",
			});
			const band = bandOf(canvas.getByRole("heading", { level: 2, name: "The shop" }));
			await expect(shop).toHaveAttribute("href", `#${band.id}`);
		});
		await step("no two bands in a row wear the same ground", async () => {
			const grounds = ["Bread", "Pastry", "The shop"].map(
				(name) =>
					getComputedStyle(bandOf(canvas.getByRole("heading", { level: 2, name }))).backgroundColor,
			);
			await expect(grounds[0]).not.toBe(grounds[1]);
			await expect(grounds[1]).not.toBe(grounds[2]);
		});
	},
};

/**
 * An opener on the primary fill with the kicker alone, as a site whose other
 * interior pages open that way sets it: the first topic's band on the page
 * surface, and no two grounds in a row the same.
 */
export const PrimaryHero: Story = {
	args: {
		topics: blogTopics,
		hero: { ...meta.args.hero, eyebrowRule: false, surface: "primary" },
	},
	play: async ({ canvas, step }) => {
		await step("the opener is on the primary fill, its kicker without the rule", async () => {
			await expect(opener(canvas)).toHaveAttribute("data-ground", "primary");
			await expect(groundColor(opener(canvas))).toBe(
				resolvedColor(opener(canvas), "var(--primary-fill, var(--primary))"),
			);
			await expect(getComputedStyle(canvas.getByText("The journal"), "::after").display).toBe(
				"none",
			);
		});
		await step("the first band is on the page surface, and the grounds alternate", async () => {
			const [hero, first, ...rest] = grounds(canvas);
			await expect(first).toBe(resolvedColor(opener(canvas), "var(--surface)"));
			const all = [hero, first, ...rest];
			for (let at = 1; at < all.length; at++) await expect(all[at]).not.toBe(all[at - 1]);
		});
	},
};

/** An opener on the page surface: the first topic's band takes the alternate ground instead. */
export const HeroOnPageSurface: Story = {
	args: { topics: blogTopics, hero: { ...meta.args.hero, surface: "default" } },
	play: async ({ canvas }) => {
		const all = grounds(canvas);
		await expect(all[0]).toBe(resolvedColor(opener(canvas), "var(--surface)"));
		await expect(all[1]).toBe(resolvedColor(opener(canvas), "var(--surface-alt)"));
		for (let at = 1; at < all.length; at++) await expect(all[at]).not.toBe(all[at - 1]);
	},
};

/**
 * A row of proof under the opener (`afterHero`): it sits between the opener
 * and the first band, and it is not a band, so the topics' grounds are the
 * ones they take without it, the first on the alternate ground under an
 * opener on the page surface.
 */
export const ProofUnderOpener: Story = {
	args: {
		topics: blogTopics,
		hero: { ...meta.args.hero, surface: "default" },
		afterHero: (
			<Marquee ariaLabel="Why the line is long">
				<ProofFact value="Since 2014" label="On Alder Street" />
				<ProofFact value="11 cafes" label="Carry the morning bake" />
				<ProofFact value="4.9" label="212 reviews" />
			</Marquee>
		),
	},
	play: async ({ canvas }) => {
		const proof = canvas.getByRole("region", { name: "Why the line is long" });
		const firstBand = bandOf(canvas.getAllByRole("heading", { level: 2 })[0]);
		await expect(proof.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			opener(canvas).getBoundingClientRect().bottom - 1,
		);
		await expect(firstBand.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			proof.getBoundingClientRect().bottom - 1,
		);
		const all = grounds(canvas);
		await expect(all[1]).toBe(resolvedColor(opener(canvas), "var(--surface-alt)"));
		for (let at = 1; at < all.length; at++) await expect(all[at]).not.toBe(all[at - 1]);
	},
};

/** A topic with no posts gets no band and no place in the row. */
export const EmptyTopicHidden: Story = {
	args: { topics: ["Bread", "Wholesale", "Pastry", "The shop"] },
	play: async ({ canvas }) => {
		await expect(topicHeadings(canvas)).toEqual(["Bread", "Pastry", "The shop"]);
		await expect(railTopics(canvas)).toEqual(["Bread", "Pastry", "The shop"]);
	},
};

/** A search hides the topics it empties, with their places in the row. */
export const SearchHidesEmptiedTopics: Story = {
	args: { topics: blogTopics },
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "cardamom");
		await expect(topicHeadings(canvas)).toEqual(["Pastry"]);
		await expect(railTopics(canvas)).toEqual(["Pastry"]);
		await expect(postTitles(canvas, 3)).toEqual(["A note on cardamom"]);
	},
};

/**
 * A post whose topic the page does not list, and one with none, show last,
 * under a heading of their own that the row of topics reaches too.
 */
export const UnlistedTopicLast: Story = {
	args: {
		topics: blogTopics,
		otherLabel: "Everything else",
		items: [
			{
				slug: "rye-at-home",
				title: "Baking our rye at home",
				description: "The recipe, scaled down to one loaf.",
				publishedAt: "2026-10-20",
				topic: "Recipes",
			},
			...blogPosts,
			{ slug: "hello", title: "Hello from Alder Street", publishedAt: "2026-05-01" },
		],
	},
	play: async ({ canvas }) => {
		// The loose posts get the last h2, in the page's own words, and their titles sit at level 3 under it.
		await expect(topicHeadings(canvas)).toEqual(["Bread", "Pastry", "The shop", "Everything else"]);
		await expect(postTitles(canvas, 3).slice(-2)).toEqual([
			"Baking our rye at home",
			"Hello from Alder Street",
		]);
		await expect(
			canvas.getByRole("heading", { level: 2, name: "Everything else" }).getBoundingClientRect()
				.top,
		).toBeGreaterThan(
			canvas
				.getByRole("heading", { level: 3, name: "Ten years on Alder Street" })
				.getBoundingClientRect().bottom,
		);
		await expect(railTopics(canvas)).toEqual(["Bread", "Pastry", "The shop", "Everything else"]);
	},
};

/** The rows layout: one wide card a post, its picture beside its words. */
export const Rows: Story = {
	args: { layout: "rows", topics: blogTopics },
	play: async ({ canvas }) => {
		const rye = canvas.getByRole("link", { name: "Why our rye rests two days" });
		const starter = canvas.getByRole("link", { name: "Feeding the starter at ten" });
		await expect(starter.getBoundingClientRect().top).toBeGreaterThan(
			rye.getBoundingClientRect().bottom,
		);
		const picture = canvas.getAllByRole("img", { hidden: true })[0];
		await expect(picture.getBoundingClientRect().right).toBeLessThan(
			rye.getBoundingClientRect().left,
		);
	},
};

/** The cards layout under topics: a topic's cards share a row, each one link. */
export const CardsUnderTopics: Story = {
	args: { layout: "cards", topics: blogTopics },
	play: async ({ canvas }) => {
		const bread = bandOf(canvas.getByRole("heading", { level: 2, name: "Bread" }));
		const [rye, starter] = within(bread).getAllByRole("link");
		await expect(starter.getBoundingClientRect().top).toBe(rye.getBoundingClientRect().top);
		await expect(within(rye).getByRole("heading", { level: 3 })).toHaveTextContent(
			"Why our rye rests two days",
		);
	},
};

/** The plain stack under topics: each topic's h2 over its posts, each post's title an h3. */
export const ListUnderTopics: Story = {
	args: { layout: "list", topics: blogTopics },
	play: async ({ canvas }) => {
		await expect(topicHeadings(canvas)).toEqual(["Bread", "Pastry", "The shop"]);
		await expect(postTitles(canvas, 3)).toEqual(blogPosts.map((post) => post.title));
		const shop = bandOf(canvas.getByRole("heading", { level: 2, name: "The shop" }));
		await expect(
			within(shop)
				.getAllByRole("heading", { level: 3 })
				.map((heading) => heading.textContent),
		).toEqual(["The Saturday line, explained", "Ten years on Alder Street"]);
		await expect(canvas.queryByRole("img")).toBeNull();
		await expect(railTopics(canvas)).toEqual(["Bread", "Pastry", "The shop"]);
	},
};

/** On a phone, with topics: one card to a row, the row of topics and the page never sideways. */
export const Phone: Story = {
	globals: pin("phone"),
	args: { topics: blogTopics },
	play: async ({ canvas }) => {
		const [rye, starter] = canvas.getAllByRole("heading", { level: 3 });
		await expect(starter.getBoundingClientRect().top).toBeGreaterThan(
			rye.getBoundingClientRect().bottom,
		);
		await expectNoSidewaysScroll();
	},
};

/**
 * The first post's picture loads at once and at high priority, since on a
 * phone it sits under the opener and is the largest thing painted first;
 * every other post's picture waits until it nears the screen.
 */
export const FirstPictureFirst: Story = {
	args: { layout: "rows", topics: blogTopics },
	globals: pin("phone"),
	play: async ({ canvasElement }) => {
		const [first, ...rest] = [...canvasElement.querySelectorAll("img")];
		await expect(first).toHaveAttribute("fetchpriority", "high");
		await expect(first).not.toHaveAttribute("loading");
		await expect(rest.length).toBeGreaterThan(0);
		for (const picture of rest) {
			await expect(picture).toHaveAttribute("loading", "lazy");
			await expect(picture).not.toHaveAttribute("fetchpriority");
		}
	},
};
