import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, within } from "storybook/test";
import { Marquee, ProofFact, ResourceBrowser } from "../../src/sections";
import { resolvedColor } from "../support/color";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/** One term of the bakehouse's glossary: the thing a story looks through. */
interface Term {
	term: string;
	meaning: string;
}

const terms: Term[] = [
	{ term: "Levain", meaning: "The starter a loaf rises on, fed every night at ten." },
	{ term: "Crumb", meaning: "The inside of a loaf: its holes, its chew, its color." },
	{ term: "Proof", meaning: "The last rise, after the dough is shaped and before the oven." },
	{ term: "Lamination", meaning: "Folding butter into dough, layer on layer, for the buns." },
	{ term: "Scoring", meaning: "The cut across a loaf's top that lets it open in the oven." },
];

/** The glossary as a plain list, each term over its meaning. */
function Glossary({ matches }: { matches: Term[] }) {
	return (
		<section className="section">
			<div className="wrap">
				<ul aria-label="Terms">
					{matches.map((item) => (
						<li key={item.term}>
							<strong>{item.term}</strong> {item.meaning}
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

// The component at the glossary's type, so the story's args are typed; at run time it is ResourceBrowser itself.
const TermBrowser = ResourceBrowser<Term>;

/**
 * Is a page of things to look through with a search over them, the page a
 * help page of questions and a blog of posts both sit on: the opener, a
 * search field under it, and the page's body drawn from whatever matches.
 * The page says what its items are, which of their words a search reads, and
 * how the matches are drawn; here, a glossary of the bakehouse's words as a
 * plain list.
 */
const meta = {
	title: "Sections/ResourceBrowser",
	component: TermBrowser,
	args: {
		hero: {
			eyebrow: "Glossary",
			title: "The words we bake by",
			lead: "What the bakers mean when they say it.",
		},
		items: terms,
		searchText: (item: Term) => [item.term, item.meaning],
		searchPlaceholder: "Try levain, or oven",
		searchLabel: "Search the glossary",
		children: (matches: Term[], _query: string): ReactNode => <Glossary matches={matches} />,
	},
	globals: pin("desktop"),
} satisfies Meta<typeof TermBrowser>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const search = (canvas: Canvas) => canvas.getByRole("searchbox", { name: "Search the glossary" });
const shown = (canvas: Canvas) =>
	within(canvas.getByRole("list", { name: "Terms" }))
		.queryAllByRole("listitem")
		.map((item) => item.querySelector("strong")?.textContent);

/** The opener, the search field under it, and every term with nothing typed. */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
			"The words we bake by",
		);
		await expect(search(canvas)).toHaveAttribute("placeholder", "Try levain, or oven");
		await expect(shown(canvas)).toEqual(["Levain", "Crumb", "Proof", "Lamination", "Scoring"]);
		await expect(canvas.queryByRole("button", { name: "Clear search" })).toBeNull();
	},
};

/**
 * A row of proof under the opener (`afterHero`): it sits between the opener
 * and the body, and it stays while a search narrows the terms.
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
	play: async ({ canvas, userEvent }) => {
		const proof = () => canvas.getByRole("region", { name: "Why the line is long" });
		const opener = canvas.getByRole("heading", { level: 1 }).closest("section") as HTMLElement;
		await expect(proof().getBoundingClientRect().top).toBeGreaterThanOrEqual(
			opener.getBoundingClientRect().bottom - 1,
		);
		await expect(
			canvas.getByRole("list", { name: "Terms" }).getBoundingClientRect().top,
		).toBeGreaterThanOrEqual(proof().getBoundingClientRect().bottom - 1);
		await userEvent.type(search(canvas), "levain");
		await expect(shown(canvas)).toEqual(["Levain"]);
		await expect(proof()).toBeVisible();
	},
};

/**
 * Typing keeps the items whose named words hold every word typed, whatever
 * their case: a term's own name, or a word only its meaning holds.
 */
export const SearchFilters: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("a term's name, typed in capitals", async () => {
			await userEvent.type(search(canvas), "LEVAIN");
			await expect(shown(canvas)).toEqual(["Levain"]);
		});
		await step("a word only the meanings hold", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "oven");
			await expect(shown(canvas)).toEqual(["Proof", "Scoring"]);
		});
	},
};

/**
 * A search reads words, not a phrase: an item stays when it holds every word
 * typed, apart, across its fields, and in any order, and goes when it lacks
 * any one of them.
 */
export const SearchEveryWord: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("two words apart in one meaning", async () => {
			await userEvent.type(search(canvas), "oven loaf");
			await expect(shown(canvas)).toEqual(["Scoring"]);
		});
		await step("the same words the other way round", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "loaf   oven");
			await expect(shown(canvas)).toEqual(["Scoring"]);
		});
		await step("one word in a term's name and the other in its meaning", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "ten levain");
			await expect(shown(canvas)).toEqual(["Levain"]);
		});
		await step("a word no term holds hides them all", async () => {
			await userEvent.clear(search(canvas));
			await userEvent.type(search(canvas), "oven croissant");
			await expect(canvas.getByText('No matches for "oven croissant".')).toBeVisible();
		});
	},
};

/** The clear button empties the field, brings every item back, and hands focus to the field. */
export const ClearReturnsFocus: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "crumb");
		await expect(shown(canvas)).toEqual(["Crumb"]);
		await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
		await expect(search(canvas)).toHaveValue("");
		await expect(shown(canvas)).toHaveLength(5);
		await expect(canvas.queryByRole("button", { name: "Clear search" })).toBeNull();
		await expect(search(canvas)).toHaveFocus();
	},
};

/** No match: a plain line naming what was typed, trimmed, in the body's place. */
export const NoMatch: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "  croissant  ");
		await expect(canvas.getByText('No matches for "croissant".')).toBeVisible();
		await expect(canvas.queryByRole("list", { name: "Terms" })).toBeNull();
	},
};

/** The page's own line for no match, in its own words. */
export const OwnEmptyLine: Story = {
	args: {
		empty: (query: string) => <p>Nothing in the glossary for {query}. Ask at the counter.</p>,
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "croissant");
		await expect(
			canvas.getByText("Nothing in the glossary for croissant. Ask at the counter."),
		).toBeVisible();
	},
};

/**
 * With `bodyDrawsEmpty`, a search with no match still draws the body, with
 * no matches, and the body says so in its own way.
 */
export const EmptyLeftToTheBody: Story = {
	args: {
		bodyDrawsEmpty: true,
		children: (matches: Term[], query: string) =>
			matches.length ? (
				<Glossary matches={matches} />
			) : (
				<div className="wrap">
					<p>The glossary has no word like {query} yet.</p>
				</div>
			),
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(search(canvas), "croissant");
		await expect(canvas.getByText("The glossary has no word like croissant yet.")).toBeVisible();
		await expect(canvas.queryByText(/No matches for/)).toBeNull();
	},
};

/** A line under the search field, inside the opener, drawn from the matches and what was typed. */
export const UnderSearch: Story = {
	args: {
		underSearch: (matches: Term[], query: string) => (
			<p>{query ? `${matches.length} of ${terms.length} words` : `${terms.length} words`}</p>
		),
	},
	play: async ({ canvas, userEvent }) => {
		const line = canvas.getByText("5 words");
		const field = search(canvas);
		await expect(line.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			field.getBoundingClientRect().bottom,
		);
		await expect(line.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			canvas.getByRole("list", { name: "Terms" }).getBoundingClientRect().top,
		);
		await userEvent.type(field, "oven");
		await expect(canvas.getByText("2 of 5 words")).toBeVisible();
	},
};

/** On a phone, the opener, the field, and the list stay inside the page. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/**
 * An opener on the primary fill, its kicker without the rule: the search pill
 * sits on the fill, and its focus border and ring take the opener's words so
 * focus still shows against it.
 */
export const PrimaryHero: Story = {
	args: { hero: { ...meta.args.hero, eyebrowRule: false, surface: "primary" } },
	play: async ({ canvas, step }) => {
		const opener = canvas.getByRole("heading", { level: 1 }).closest("section") as HTMLElement;
		await step("the opener is on the primary fill, its kicker without the rule", async () => {
			await expect(opener).toHaveAttribute("data-ground", "primary");
			await expect(getComputedStyle(canvas.getByText("Glossary"), "::after").display).toBe("none");
		});
		await step("focusing the search draws the border in the opener's words", async () => {
			const pill = search(canvas).closest(".resource-search") as HTMLElement;
			search(canvas).focus();
			// The border eases in over 0.15s, so let it settle before reading it.
			await new Promise((done) => setTimeout(done, 400));
			await expect(getComputedStyle(pill).borderTopColor).toBe(
				resolvedColor(opener, "var(--on-primary)"),
			);
		});
	},
};
