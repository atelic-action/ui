import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, type MockInstance, spyOn, waitFor, within } from "storybook/test";
import { FAQBrowser, Marquee, ProofFact } from "../../src/sections";
import { faqCategories, unbroken } from "../fixtures/sections";
import { groundColor, resolvedColor } from "../support/color";
import { holdFragmentJumps } from "../support/fragments";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Is the help page of a business with many questions, searchable and grouped
 * by category; for a short set of questions use `FAQList`. The help center: a
 * hero with live search, a sticky rail of categories that follows the scroll,
 * and each category's questions folding open, with expand all, back to top,
 * and a copyable link per question.
 */
const meta = {
	title: "Sections/FAQBrowser",
	component: FAQBrowser,
	args: {
		hero: {
			eyebrow: "Questions",
			title: "Ask the bakery",
			lead: "Ordering ahead, cakes, and wholesale, answered.",
		},
		categories: faqCategories,
	},
	globals: pin("desktop"),
} satisfies Meta<typeof FAQBrowser>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const search = (canvas: Canvas) => canvas.getByRole("searchbox", { name: "Search questions" });
const rail = (canvas: Canvas) =>
	within(canvas.getByRole("navigation", { name: "Question categories" }));
const question = (canvas: Canvas, name: string | RegExp) =>
	canvas
		.getAllByRole("button", { name })
		.find((button: HTMLElement) => !button.getAttribute("aria-label")) as HTMLElement;
const chevron = (canvas: Canvas, name: string | RegExp) =>
	within(question(canvas, name).parentElement as HTMLElement).getByRole("button", {
		name: /answer$/,
	});
const categoryHeadings = (canvas: Canvas) =>
	canvas.getAllByRole("heading", { level: 2 }).map((heading: HTMLElement) => heading.textContent);
const opener = (canvas: Canvas) =>
	canvas.getByRole("heading", { level: 1 }).closest("section") as HTMLElement;
/** The grounds of the opener and of each category's band, top to bottom. */
const grounds = (canvas: Canvas) => [
	groundColor(opener(canvas)),
	...canvas
		.getAllByRole("heading", { level: 2 })
		.map((heading: HTMLElement) => groundColor(heading.closest("section") as HTMLElement)),
];

/**
 * A row of proof under the opener (`afterHero`): it sits between the opener
 * and the first category, and it is not a band, so the categories keep the
 * grounds they take without it.
 */
export const ProofUnderOpener: Story = {
	args: {
		afterHero: (
			<Marquee ariaLabel="Why the line is long">
				<ProofFact value="Since 2014" label="On Alder Street" />
				<ProofFact value="4.9" label="212 reviews" />
			</Marquee>
		),
	},
	play: async ({ canvas }) => {
		const proof = canvas.getByRole("region", { name: "Why the line is long" });
		const first = canvas.getAllByRole("heading", { level: 2 })[0].closest("section") as HTMLElement;
		await expect(proof.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			opener(canvas).getBoundingClientRect().bottom - 1,
		);
		await expect(first.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			proof.getBoundingClientRect().bottom - 1,
		);
		const all = grounds(canvas);
		await expect(all[1]).toBe(resolvedColor(opener(canvas), "var(--surface)"));
		for (let at = 1; at < all.length; at++) await expect(all[at]).not.toBe(all[at - 1]);
	},
};

/** Every category and question, all closed, the rail and the browse link in place. */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Ask the bakery");
		await expect(categoryHeadings(canvas)).toEqual([
			"Ordering ahead",
			"Cakes to order",
			"Wholesale",
		]);
		await expect(
			rail(canvas)
				.getAllByRole("link")
				.map((link) => link.textContent),
		).toEqual(["Ordering", "Cakes", "Wholesale"]);
		await expect(canvas.getByRole("link", { name: /Browse all questions/ })).toHaveAttribute(
			"href",
			"#cat-ordering",
		);
		for (const button of canvas.getAllByRole("button", { expanded: false })) {
			await expect(button).toHaveAttribute("aria-expanded", "false");
		}
		await expect(canvas.getByRole("link", { name: /Order for Saturday/ })).toHaveAttribute(
			"href",
			"/order",
		);
	},
};

/**
 * An opener on the primary fill with the kicker alone, as a site whose other
 * interior pages open that way sets it: the first category on the page
 * surface, and no two grounds in a row the same.
 */
export const PrimaryHero: Story = {
	args: { hero: { ...meta.args.hero, eyebrowRule: false, surface: "primary" } },
	play: async ({ canvas, step }) => {
		await step("the opener is on the primary fill, its kicker without the rule", async () => {
			await expect(opener(canvas)).toHaveAttribute("data-ground", "primary");
			await expect(groundColor(opener(canvas))).toBe(
				resolvedColor(opener(canvas), "var(--primary-fill, var(--primary))"),
			);
			await expect(getComputedStyle(canvas.getByText("Questions"), "::after").display).toBe("none");
		});
		await step("the browse all link under the search takes the opener's words", async () => {
			const browse = canvas.getByRole("link", { name: "Browse all questions ↓" });
			await expect(getComputedStyle(browse).color).toBe(
				resolvedColor(opener(canvas), "var(--on-primary)"),
			);
		});
		await step("the first category is on the page surface, and the grounds alternate", async () => {
			const all = grounds(canvas);
			await expect(all[1]).toBe(resolvedColor(opener(canvas), "var(--surface)"));
			for (let at = 1; at < all.length; at++) await expect(all[at]).not.toBe(all[at - 1]);
		});
	},
};

/** An opener on the page surface: the first category takes the alternate ground instead. */
export const HeroOnPageSurface: Story = {
	args: { hero: { ...meta.args.hero, surface: "default" } },
	play: async ({ canvas }) => {
		const all = grounds(canvas);
		await expect(all[0]).toBe(resolvedColor(opener(canvas), "var(--surface)"));
		await expect(all[1]).toBe(resolvedColor(opener(canvas), "var(--surface-alt)"));
		for (let at = 1; at < all.length; at++) await expect(all[at]).not.toBe(all[at - 1]);
	},
};

/**
 * A question opens by its own words or by its chevron, both saying so, and
 * closes the same two ways; a closed answer's link is out of reach.
 */
export const OpensAndCloses: Story = {
	play: async ({ canvas, userEvent, step }) => {
		const ask = question(canvas, "Do I pay when I order?");
		const answerLink = () => canvas.getByRole("link", { name: /See the pickup times/ });
		await step("closed, the answer's link refuses focus", async () => {
			answerLink().focus();
			await expect(answerLink()).not.toHaveFocus();
			await expect(chevron(canvas, "Do I pay when I order?")).toHaveAccessibleName("Expand answer");
		});
		await step("the question opens it, both controls expanded", async () => {
			await userEvent.click(ask);
			await expect(ask).toHaveAttribute("aria-expanded", "true");
			const fold = chevron(canvas, "Do I pay when I order?");
			await expect(fold).toHaveAttribute("aria-expanded", "true");
			await expect(fold).toHaveAccessibleName("Collapse answer");
			await expect(ask).toHaveFocus();
		});
		await step("Tab walks from the question past its two icons into the answer", async () => {
			await userEvent.tab();
			await expect(
				canvas.getAllByRole("button", { name: "Copy link to this question" })[1],
			).toHaveFocus();
			await userEvent.tab();
			await expect(chevron(canvas, "Do I pay when I order?")).toHaveFocus();
			await userEvent.tab();
			await expect(answerLink()).toHaveFocus();
		});
		await step("the chevron closes it", async () => {
			await userEvent.click(chevron(canvas, "Do I pay when I order?"));
			await expect(ask).toHaveAttribute("aria-expanded", "false");
			answerLink().focus();
			await expect(answerLink()).not.toHaveFocus();
		});
		await step("Enter on the question opens it, Space closes it", async () => {
			ask.focus();
			await userEvent.keyboard("{Enter}");
			await expect(ask).toHaveAttribute("aria-expanded", "true");
			await userEvent.keyboard(" ");
			await expect(ask).toHaveAttribute("aria-expanded", "false");
		});
	},
};

/** Expand all opens a category's every question and becomes Collapse all; the others stay shut. */
export const ExpandAll: Story = {
	play: async ({ canvas, userEvent }) => {
		const [ordering] = canvas.getAllByRole("button", { name: "Expand all" });
		await userEvent.click(ordering);
		await expect(question(canvas, "When is the cutoff for a Saturday order?")).toHaveAttribute(
			"aria-expanded",
			"true",
		);
		await expect(question(canvas, "Do I pay when I order?")).toHaveAttribute(
			"aria-expanded",
			"true",
		);
		await expect(question(canvas, "How much notice does a cake need?")).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		await expect(ordering).toHaveAccessibleName("Collapse all");
		await userEvent.click(ordering);
		await expect(question(canvas, "Do I pay when I order?")).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		await expect(ordering).toHaveAccessibleName("Expand all");
	},
};

/** Opening every question by hand turns Expand all into Collapse all too. */
export const AllOpenByHand: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(question(canvas, "When is the cutoff for a Saturday order?"));
		await userEvent.click(question(canvas, "Do I pay when I order?"));
		await expect(canvas.getAllByRole("button", { name: "Collapse all" })).toHaveLength(1);
	},
};

/**
 * Search keeps the questions whose words or answers match, in any case, and
 * hides a category with none; the rail and the browse link follow. Clearing
 * brings everything back.
 */
export const Search: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("a word in a question and in an answer, either case", async () => {
			await userEvent.type(search(canvas), "CAKE");
			await expect(categoryHeadings(canvas)).toEqual(["Cakes to order"]);
			await expect(question(canvas, "How much notice does a cake need?")).toBeVisible();
			// Matched by its answer: "a trace free cake".
			await expect(question(canvas, "Can you bake without nuts?")).toBeVisible();
		});
		await step("the rail and the browse link follow the categories left", async () => {
			await expect(
				rail(canvas)
					.getAllByRole("link")
					.map((link) => link.textContent),
			).toEqual(["Cakes"]);
			await expect(canvas.getByRole("link", { name: /Browse all questions/ })).toHaveAttribute(
				"href",
				"#cat-cakes",
			);
		});
		await step("a question opened during a search stays open after it", async () => {
			await userEvent.click(question(canvas, "Can you bake without nuts?"));
		});
		await step("the clear button brings every category back", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
			await expect(search(canvas)).toHaveValue("");
			await expect(categoryHeadings(canvas)).toHaveLength(3);
			await expect(question(canvas, "Can you bake without nuts?")).toHaveAttribute(
				"aria-expanded",
				"true",
			);
			await expect(canvas.queryByRole("button", { name: "Clear search" })).toBeNull();
		});
		// The clear button removes itself; the focus it held goes back to
		// the search it cleared, never to the top of the page.
		await step("focus returns to the search", async () => {
			await expect(search(canvas)).toHaveFocus();
		});
	},
};

/**
 * No match: a line saying so, with the word, and a way to ask instead. With
 * no category to jump to, no rail is drawn: an empty navigation landmark
 * would be announced with nothing in it.
 */
export const NoResults: Story = {
	args: { contactHref: "/visit#ask" },
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "  gluten free  ");
		await expect(canvas.getByText(/No questions match "gluten free"/)).toBeVisible();
		await expect(canvas.getByRole("link", { name: "reach out directly" })).toHaveAttribute(
			"href",
			"/visit#ask",
		);
		await expect(canvas.queryByRole("heading", { level: 2 })).toBeNull();
		await expect(canvas.queryByRole("link", { name: /Browse all questions/ })).toBeNull();
		await expect(canvas.queryByRole("navigation", { name: "Question categories" })).toBeNull();
	},
};

/** Spaces alone are no search: everything stays. */
export const BlankSearch: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "   ");
		await expect(categoryHeadings(canvas)).toHaveLength(3);
		await expect(canvas.queryByText(/No questions match/)).toBeNull();
	},
};

/**
 * A category tab jumps to its category, which lands in view below the
 * sticky rail, and the rail marks it.
 */
export const CategoryJump: Story = {
	beforeEach: holdFragmentJumps,
	play: async ({ canvas, userEvent, step }) => {
		const cakes = rail(canvas).getByRole("link", { name: "Cakes" });
		const resting = getComputedStyle(cakes).color;
		const heading = canvas.getByRole("heading", { level: 2, name: "Cakes to order" });
		await step("the tab points at its category", async () => {
			await expect(cakes).toHaveAttribute("href", "#cat-cakes");
		});
		await step("followed, the category comes into view and its tab is marked", async () => {
			await userEvent.click(cakes);
			await waitFor(() =>
				expect(heading.getBoundingClientRect().top).toBeLessThan(window.innerHeight / 2),
			);
			await waitFor(() => expect(getComputedStyle(cakes).color).not.toBe(resting));
		});
		await step("the heading lands below the sticky rail, not under it", async () => {
			const railBottom = canvas
				.getByRole("navigation", { name: "Question categories" })
				.getBoundingClientRect().bottom;
			await expect(heading.getBoundingClientRect().top).toBeGreaterThanOrEqual(railBottom);
		});
	},
};

/** Browse all jumps to the first category left. */
export const BrowseAll: Story = {
	beforeEach: holdFragmentJumps,
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("link", { name: /Browse all questions/ }));
		const heading = canvas.getByRole("heading", { level: 2, name: "Ordering ahead" });
		await waitFor(() =>
			expect(heading.getBoundingClientRect().top).toBeLessThan(window.innerHeight / 2),
		);
	},
};

let writeText: MockInstance<Clipboard["writeText"]>;

/**
 * A question's link icon copies the address of that question, says so for a
 * moment, and goes back.
 */
export const CopyLink: Story = {
	beforeEach: () => {
		writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
		return () => writeText.mockRestore();
	},
	play: async ({ canvas, userEvent }) => {
		const [copy] = canvas.getAllByRole("button", { name: "Copy link to this question" });
		await userEvent.click(copy);
		await expect(writeText).toHaveBeenCalledWith(
			`${window.location.origin}${window.location.pathname}#order-cutoff`,
		);
		await expect(copy).toHaveAccessibleName("Link copied");
		await waitFor(() => expect(copy).toHaveAccessibleName("Copy link to this question"), {
			timeout: 3000,
		});
	},
};

/** A question's address opens that question on arrival and brings it into view. */
export const DeepLink: Story = {
	beforeEach: () => {
		const before = window.location.href;
		window.history.replaceState(null, "", "#wholesale-minimum");
		return () => window.history.replaceState(null, "", before);
	},
	play: async ({ canvas }) => {
		const ask = question(canvas, "Is there a minimum standing order?");
		await waitFor(() => expect(ask).toHaveAttribute("aria-expanded", "true"));
		await waitFor(() => {
			const box = ask.getBoundingClientRect();
			expect(box.top).toBeGreaterThan(0);
			expect(box.bottom).toBeLessThan(window.innerHeight);
		});
		await expect(question(canvas, "Do I pay when I order?")).toHaveAttribute(
			"aria-expanded",
			"false",
		);
	},
};

/** Back to top asks the page to scroll smoothly to its top. */
export const BackToTop: Story = {
	play: async ({ canvas, userEvent }) => {
		const scrollTo = spyOn(window, "scrollTo");
		try {
			await userEvent.click(canvas.getAllByRole("button", { name: "Back to top ↑" })[2]);
			await expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
		} finally {
			scrollTo.mockRestore();
		}
	},
};

/** A page's own words for the search, the browse link, and none of the latter. */
export const OwnWords: Story = {
	args: { searchPlaceholder: "Try cakes, or pickup", browseAllLabel: "" },
	play: async ({ canvas }) => {
		await expect(search(canvas)).toHaveAttribute("placeholder", "Try cakes, or pickup");
		await expect(canvas.queryByRole("link", { name: /Browse all/ })).toBeNull();
	},
};

/** On a phone, the longest realistic question and many categories, inside the page. */
export const Phone: Story = {
	globals: pin("phone"),
	args: {
		categories: [
			...faqCategories,
			{
				id: "allergens",
				title: "Allergens and ingredients, for every loaf and cake",
				tabLabel: "Allergens and ingredients",
				items: [
					{
						id: "allergen-sheet",
						question:
							"Where can I find the full list of allergens and ingredients for every loaf, bun, and cake you bake?",
						answer: <p>On the counter, and on every price label.</p>,
						answerText: "On the counter, and on every price label.",
					},
				],
			},
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** One unbroken word in a question, on a phone. */
export const UnbrokenWord: Story = {
	globals: pin("phone"),
	args: {
		categories: [
			{
				id: "guild",
				title: "The guild",
				items: [
					{
						id: "guild-prize",
						question: `What is the ${unbroken}?`,
						answer: <p>A prize.</p>,
						answerText: "A prize.",
					},
				],
			},
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};
