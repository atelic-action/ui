import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BasePathProvider } from "../../src/routing";
import { BlogIndex } from "../../src/sections";
import { blogItems, blogPosts, unbroken } from "../fixtures/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Lists a site's journal posts for its archive page, or a few of them in a
 * band on another page, as a plain stack, rows, or a grid of cards. The
 * journal's archive: every post newest first, each a link to its page; the
 * rows and the cards lead with each post's picture.
 */
const meta = {
	title: "Sections/BlogIndex",
	component: BlogIndex,
	args: { items: blogItems },
	globals: pin("desktop"),
} satisfies Meta<typeof BlogIndex>;

export default meta;
type Story = StoryObj<typeof meta>;

const entries = (canvas: ReturnType<typeof within>) =>
	within(canvas.getByRole("list")).getAllByRole("listitem");

/** Each entry: the date and reading time, the title, the excerpt, all one link. */
export const Default: Story = {
	play: async ({ canvas }) => {
		const items = entries(canvas);
		await expect(items).toHaveLength(3);
		const first = within(items[0]).getByRole("link");
		await expect(first).toHaveAttribute("href", "/blog/why-the-rye-rests");
		await expect(within(first).getByRole("heading", { level: 2 })).toHaveTextContent(
			"Why our rye rests two days",
		);
		await expect(first).toHaveTextContent("5 min read");
		await expect(within(first).getByText(/baked on Tuesday/)).toBeVisible();
		await expect(within(first).getByText("October 14, 2026")).toBeVisible();
		// An entry with no excerpt or reading time carries neither.
		await expect(within(items[2]).getByRole("link")).not.toHaveTextContent("min read");
	},
};

/** The slugs hang from another path. */
export const OtherBasePath: Story = {
	args: { basePath: "/journal" },
	play: async ({ canvas }) => {
		await expect(within(entries(canvas)[0]).getByRole("link")).toHaveAttribute(
			"href",
			"/journal/why-the-rye-rests",
		);
	},
};

/** Under a site's base path (a preview served at /proto), every link carries it. */
export const UnderBasePath: Story = {
	decorators: [
		(Story) => (
			<BasePathProvider base="/proto">
				<Story />
			</BasePathProvider>
		),
	],
	play: async ({ canvas }) => {
		await expect(within(entries(canvas)[0]).getByRole("link")).toHaveAttribute(
			"href",
			"/proto/blog/why-the-rye-rests",
		);
	},
};

export const AltSurface: Story = { args: { surface: "alt" } };

/** A subtitle in the plain stack sits under its post's title, inside the one link. */
export const ListSubtitle: Story = {
	args: { items: blogPosts.slice(0, 2) },
	play: async ({ canvas }) => {
		const first = within(entries(canvas)[0]).getByRole("link");
		const title = within(first).getByRole("heading", { level: 2 });
		const subtitle = within(first).getByText("What happens between the oven and the counter");
		await expect(subtitle.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			title.getBoundingClientRect().bottom,
		);
		await expect(canvas.queryByRole("img")).toBeNull();
	},
};

/** With descriptions off, each entry is its date, title, and subtitle alone. */
export const DescriptionsOff: Story = {
	args: { items: blogPosts.slice(0, 2), descriptions: false },
	play: async ({ canvas }) => {
		await expect(canvas.queryByText(/the wait is the point/)).toBeNull();
		await expect(canvas.getByText("What happens between the oven and the counter")).toBeVisible();
	},
};

/** The words after a reading time are the page's own. */
export const MinutesLabel: Story = {
	args: { minutesLabel: "minutes to read" },
	play: async ({ canvas }) => {
		await expect(within(entries(canvas)[0]).getByRole("link")).toHaveTextContent(
			"5 minutes to read",
		);
		await expect(canvas.queryByText(/min read/)).toBeNull();
	},
};

/** A post with a page of its own elsewhere links there instead of under the base path. */
export const ItemHref: Story = {
	args: {
		items: [{ ...blogItems[0], href: "https://example.com/rye-recipe" }, ...blogItems.slice(1)],
	},
	play: async ({ canvas }) => {
		const [first, second] = entries(canvas);
		await expect(within(first).getByRole("link")).toHaveAttribute(
			"href",
			"https://example.com/rye-recipe",
		);
		await expect(within(second).getByRole("link")).toHaveAttribute(
			"href",
			"/blog/the-saturday-line",
		);
	},
};

/**
 * The rows layout: one wide card a post, its picture beside its words, the
 * title the link and the picture a second way to it for the pointer alone.
 */
export const Rows: Story = {
	args: { items: blogPosts.slice(0, 3), layout: "rows", ariaLabel: "Posts" },
	play: async ({ canvas }) => {
		const list = canvas.getByRole("list", { name: "Posts" });
		await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
		const rye = canvas.getByRole("link", { name: "Why our rye rests two days" });
		await expect(rye).toHaveAttribute("href", "/blog/why-the-rye-rests");
		await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(3);
		const picture = canvas.getAllByRole("img", { hidden: true })[0];
		await expect(picture.getBoundingClientRect().right).toBeLessThan(
			rye.getBoundingClientRect().left,
		);
		const starter = canvas.getByRole("link", { name: "Feeding the starter at ten" });
		await expect(starter.getBoundingClientRect().top).toBeGreaterThan(
			rye.getBoundingClientRect().bottom,
		);
		await expect(canvas.getByText("What happens between the oven and the counter")).toBeVisible();
		await expect(canvas.getByText(/5 min read/)).toBeVisible();
	},
};

/** The cards layout: three to a row, each card a picture over its words and one link as a whole. */
export const Cards: Story = {
	args: { items: blogPosts.slice(0, 3), layout: "cards", ariaLabel: "Posts" },
	play: async ({ canvas }) => {
		const cards = within(canvas.getByRole("list", { name: "Posts" })).getAllByRole("link");
		await expect(cards).toHaveLength(3);
		await expect(cards[0]).toHaveAttribute("href", "/blog/why-the-rye-rests");
		await expect(cards[1].getBoundingClientRect().top).toBe(cards[0].getBoundingClientRect().top);
		const picture = within(cards[0]).getByRole("img", { name: "Seeded rye sliced on a board" });
		await expect(picture.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			within(cards[0]).getByRole("heading", { level: 2 }).getBoundingClientRect().top,
		);
	},
};

/**
 * A list that opens its page (`leadPriority`) loads its first post's picture
 * at once and at high priority, and only that one.
 */
export const LeadPriority: Story = {
	args: { items: blogPosts.slice(0, 3), layout: "cards", ariaLabel: "Posts", leadPriority: true },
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

/** The cards held to one row of two, the rest behind the Show All button. */
export const CardsShowAll: Story = {
	args: { items: blogPosts, layout: "cards", columns: 2, visibleRows: 1, ariaLabel: "Posts" },
	play: async ({ canvas, userEvent }) => {
		const list = canvas.getByRole("list", { name: "Posts" });
		await expect(within(list).getAllByRole("link")).toHaveLength(2);
		await userEvent.click(canvas.getByRole("button", { name: "Show all" }));
		await expect(within(list).getAllByRole("link")).toHaveLength(6);
	},
};

/**
 * A heading over three posts, as a band of related posts under a post: the
 * band's title an h2 and each post's a level 3 heading under it.
 */
export const HeadingOverThree: Story = {
	args: {
		items: blogPosts.slice(1, 4),
		layout: "cards",
		eyebrow: "Keep reading",
		title: "More from the journal",
		lead: "A few more posts from the bakehouse.",
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent(
			"More from the journal",
		);
		await expect(
			canvas.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent),
		).toEqual([
			"Feeding the starter at ten",
			"What two days of notice buys a cake",
			"A note on cardamom",
		]);
		await expect(canvas.getByText("Keep reading")).toBeVisible();
	},
};

/**
 * The plain stack under a heading of its own: the band's title an h2, each
 * post's an h3, and the list named by `ariaLabel`.
 */
export const ListWithHeading: Story = {
	args: {
		items: blogPosts.slice(0, 3),
		eyebrow: "Keep reading",
		title: "More from the journal",
		lead: "A few more posts from the bakehouse.",
		ariaLabel: "More posts",
	},
	play: async ({ canvas }) => {
		const headings = canvas.getAllByRole("heading", { level: 2 });
		await expect(headings).toHaveLength(1);
		await expect(headings[0]).toHaveTextContent("More from the journal");
		await expect(canvas.getByText("Keep reading")).toBeVisible();
		await expect(canvas.getByText("A few more posts from the bakehouse.")).toBeVisible();
		const list = canvas.getByRole("list", { name: "More posts" });
		await expect(
			within(list)
				.getAllByRole("heading", { level: 3 })
				.map((heading) => heading.textContent),
		).toEqual(blogPosts.slice(0, 3).map((post) => post.title));
		await expect(list.getBoundingClientRect().top).toBeGreaterThan(
			headings[0].getBoundingClientRect().bottom,
		);
	},
};

/** A heading the page sets above the band, over the posts' own titles. */
const underPageHeading: Decorator = (Story) => (
	<>
		<div className="wrap">
			<h2>From the journal</h2>
		</div>
		<Story />
	</>
);

/**
 * A band with no heading of its own under another band's heading says its
 * posts' level: every title an h3, in the cards and in the plain stack alike.
 */
export const HeadingLevelWithoutTitle: Story = {
	args: { items: blogPosts.slice(0, 3), layout: "cards", headingLevel: 3, ariaLabel: "Posts" },
	decorators: [underPageHeading],
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(1);
		await expect(
			within(canvas.getByRole("list", { name: "Posts" }))
				.getAllByRole("heading", { level: 3 })
				.map((heading) => heading.textContent),
		).toEqual(blogPosts.slice(0, 3).map((post) => post.title));
	},
};

/** The same level in the plain stack. */
export const HeadingLevelWithoutTitleList: Story = {
	args: { items: blogPosts.slice(0, 3), headingLevel: 3, ariaLabel: "Posts" },
	decorators: [underPageHeading],
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(1);
		await expect(
			within(canvas.getByRole("list", { name: "Posts" }))
				.getAllByRole("heading", { level: 3 })
				.map((heading) => heading.textContent),
		).toEqual(blogPosts.slice(0, 3).map((post) => post.title));
	},
};

/** The cards on a phone: one to a row, never sideways. */
export const CardsPhone: Story = {
	globals: pin("phone"),
	args: { items: blogPosts, layout: "cards", ariaLabel: "Posts" },
	play: async ({ canvas }) => {
		const [first, second] = within(canvas.getByRole("list", { name: "Posts" })).getAllByRole(
			"link",
		);
		await expect(second.getBoundingClientRect().top).toBeGreaterThan(
			first.getBoundingClientRect().bottom,
		);
		await expectNoSidewaysScroll();
	},
};

/** No posts yet: an empty list. */
export const Empty: Story = {
	args: { items: [] },
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("listitem")).toHaveLength(0);
	},
};

/** Many posts, the longest realistic titles, on a phone. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: {
		items: Array.from({ length: 8 }, (_, i) => ({
			slug: `post-${i}`,
			title: "Why our seeded rye rests two whole days before it reaches the counter on Thursday",
			description:
				"The seeded rye is baked on Tuesday and sold on Thursday, and the two days between are the whole point of the loaf.",
			publishedAt: `2026-0${(i % 9) + 1}-14`,
			readingMinutes: 12,
		})),
	},
	play: async ({ canvas }) => {
		await expect(entries(canvas)).toHaveLength(8);
		await expectNoSidewaysScroll();
	},
};

/**
 * One unbroken word in an entry's title, on a phone: the heading breaks it
 * where it must, and the page stays still.
 */
export const UnbrokenWord: Story = {
	globals: pin("phone"),
	args: { items: [{ slug: "guild", title: `The ${unbroken}`, publishedAt: "2026-10-01" }] },
	play: async () => {
		await expectNoSidewaysScroll();
	},
};
