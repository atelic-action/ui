import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect } from "storybook/test";
import { ExpandableText, Lead } from "../../src/primitives";
import { PageHero } from "../../src/sections";
import { unbroken } from "../fixtures/sections";
import { resolvedColor } from "../support/color";
import { brokenWords, expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Opens an interior page with its title and lead; use `Hero` on the home page.
 * An interior page's opener on the alternate band: eyebrow, headline, lead.
 */
const meta = {
	title: "Sections/PageHero",
	component: PageHero,
	args: {
		eyebrow: "Cakes to order",
		title: (
			<>
				A cake for the <em className="serif">day itself</em>
			</>
		),
		lead: "Two days for a round cake, two weeks for anything tiered. Every one is decorated by hand.",
	},
	globals: pin("desktop"),
} satisfies Meta<typeof PageHero>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Left aligned: the headline and the lead start on one edge. */
export const Default: Story = {
	play: async ({ canvas }) => {
		const title = canvas.getByRole("heading", { level: 1 });
		await expect(title).toHaveTextContent("A cake for the day itself");
		const lead = canvas.getByText(/Two days for a round cake/);
		await expect(Math.round(lead.getBoundingClientRect().left)).toBe(
			Math.round(title.getBoundingClientRect().left),
		);
	},
};

/** Centered: the headline sits in the middle of the page. */
export const Centered: Story = {
	args: { center: true },
	play: async ({ canvas }) => {
		const title = canvas.getByRole("heading", { level: 1 });
		const range = document.createRange();
		range.selectNodeContents(title);
		const words = range.getBoundingClientRect();
		const middle = (words.left + words.right) / 2;
		await expect(Math.abs(middle - window.innerWidth / 2)).toBeLessThan(4);
	},
};

/** On the page's own surface, for a page whose next band is the alternate one. */
export const DefaultSurface: Story = { args: { surface: "default" } };

/** Extra content under the lead: jump links. */
export const WithChildren: Story = {
	args: {
		children: (
			<p>
				<a href="#round">Round cakes</a> · <a href="#tiered">Tiered cakes</a>
			</p>
		),
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: "Round cakes" })).toHaveAttribute(
			"href",
			"#round",
		);
	},
};

/** Only the headline: the eyebrow and the lead are optional. */
export const HeadlineOnly: Story = {
	args: { eyebrow: undefined, lead: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
	},
};

/** The longest realistic copy, on a phone. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: {
		eyebrow: "Cakes, tarts, and the wedding season",
		title: "Cakes for birthdays, weddings, anniversaries, and the Saturday after a long week",
		lead: "Two days for a round cake, two weeks for anything tiered, and a tasting on a Saturday morning for a wedding, with every one decorated by hand in the back of the shop.",
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/**
 * One unbroken word in the headline, on a phone: a word wider than the
 * screen breaks where it must, and the page stays still.
 */
export const UnbrokenWord: Story = {
	globals: pin("phone"),
	args: { title: `The ${unbroken}` },
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/**
 * Ordinary long words (thirteen to sixteen letters) in heavy capitals, on the
 * narrowest phone a site meets: the headline sets small enough that each
 * fits its line whole, and the page stays still.
 */
export const LongWordsSmallPhone: Story = {
	globals: pin("smallPhone"),
	args: { title: "Neighborhoods, recommendations, and no misunderstanding" },
	decorators: [
		(Story) => (
			<div style={{ "--heading-transform": "uppercase" } as CSSProperties}>
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		await expect(brokenWords(canvas.getByRole("heading", { level: 1 }))).toEqual([]);
		await expectNoSidewaysScroll();
	},
};

/**
 * `surface="primary"`: the band on the primary fill, the kicker, the
 * headline, its accent, and the lead each in --on-primary.
 */
export const OnPrimary: Story = {
	args: { surface: "primary" },
	play: async ({ canvas }) => {
		const title = canvas.getByRole("heading", { level: 1 });
		const band = title.closest("section") as HTMLElement;
		await expect(band).toHaveAttribute("data-ground", "primary");
		const onPrimary = resolvedColor(band, "var(--on-primary)");
		await expect(getComputedStyle(band).backgroundColor).toBe(
			resolvedColor(band, "var(--primary-fill, var(--primary))"),
		);
		for (const words of [
			title,
			canvas.getByText("day itself"),
			canvas.getByText("Cakes to order"),
			canvas.getByText(/Two days for a round cake/),
		]) {
			await expect(getComputedStyle(words).color).toBe(onPrimary);
		}
	},
};

/** `eyebrowRule={false}`: the kicker alone, without its trailing rule, as the hero's can be. */
export const KickerAlone: Story = {
	args: { eyebrowRule: false },
	play: async ({ canvas }) => {
		const kicker = canvas.getByText("Cakes to order");
		await expect(getComputedStyle(kicker, "::after").display).toBe("none");
	},
};

/** Unset, the kicker keeps its rule and the eyebrow's own type. */
export const KickerDefault: Story = {
	play: async ({ canvas }) => {
		const kicker = canvas.getByText("Cakes to order");
		await expect(getComputedStyle(kicker, "::after").display).not.toBe("none");
		await expect(getComputedStyle(kicker).fontSize).toBe(`${0.74 * 16}px`);
		await expect(getComputedStyle(kicker).textTransform).toBe("uppercase");
	},
};

/** A design's page hero: the kicker in the body face, its own headline size, and a tighter band. */
export const Tokens: Story = {
	decorators: [
		(Story) => (
			<div
				style={
					{
						"--page-hero-kicker-font": "var(--font-sans)",
						"--page-hero-kicker-size": "13px",
						"--page-hero-kicker-weight": "700",
						"--page-hero-kicker-tracking": "0.08em",
						"--page-hero-title-size": "40px",
						"--page-hero-pad-block": "36px",
					} as CSSProperties
				}
			>
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		const kicker = getComputedStyle(canvas.getByText("Cakes to order"));
		const title = canvas.getByRole("heading", { level: 1 });
		const band = getComputedStyle(title.closest("section") as HTMLElement);
		await expect(kicker.fontSize).toBe("13px");
		await expect(kicker.fontWeight).toBe("700");
		await expect(kicker.letterSpacing).toBe(`${13 * 0.08}px`);
		const probe = document.createElement("span");
		probe.style.fontFamily = "var(--font-sans)";
		title.appendChild(probe);
		const sans = getComputedStyle(probe).fontFamily;
		probe.remove();
		await expect(kicker.fontFamily).toBe(sans);
		await expect(getComputedStyle(title).fontSize).toBe("40px");
		await expect(band.paddingTop).toBe("36px");
		await expect(band.paddingBottom).toBe("36px");
	},
};

/**
 * A paragraph fold under the lead (`ExpandableText` with `paragraphs`, as a
 * disclaimer before a tool): opened, its paragraphs keep the lead's own gap
 * (10.7.0).
 */
export const WithParagraphFold: Story = {
	args: {
		surface: "primary",
		children: (
			<ExpandableText paragraphs={1} defaultExpanded>
				<Lead>Every price here is a starting point, not a quote.</Lead>
				<Lead>A tiered cake is priced by its tiers and the work on each.</Lead>
			</ExpandableText>
		),
	},
	play: async ({ canvas }) => {
		const lead = canvas.getByText(/Two days for a round cake/);
		const folded = canvas.getByText(/priced by its tiers/);
		await expect(folded).toBeVisible();
		await expect(getComputedStyle(folded).marginTop).toBe(getComputedStyle(lead).marginTop);
	},
};
