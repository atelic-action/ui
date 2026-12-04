import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, type within } from "storybook/test";
import { ImageFrame, SectionHeading } from "../../src/primitives";
import { SplitSection } from "../../src/sections";
import { image, longEmail } from "../fixtures/sections";
import { brokenWords, expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/*
 * Each column's content is a named region, so a story measures a column by
 * what the reader sees in it rather than by the section's markup.
 */
const copy = (
	<section aria-label="The copy">
		<h2>Baked in the back of the shop</h2>
		<p>
			Every loaf is mixed the night before and baked at dawn, in the deck ovens you can see from the
			counter.
		</p>
	</section>
);

const photo = (
	<section aria-label="The photo">
		<ImageFrame src={image("ovens")} alt="The ovens at dawn" aspectRatio="4/3" />
	</section>
);

/**
 * Sets two columns side by side, copy beside copy or a photo beside copy, for
 * any section that is neither a grid nor a list. The two column section: copy
 * beside copy, or a photo beside copy.
 */
const meta = {
	title: "Sections/SplitSection",
	component: SplitSection,
	args: { left: photo, right: copy },
	globals: pin("desktop"),
} satisfies Meta<typeof SplitSection>;

export default meta;
type Story = StoryObj<typeof meta>;

function columns(canvas: ReturnType<typeof within>) {
	return {
		left: canvas.getByRole("region", { name: "The photo" }).getBoundingClientRect(),
		right: canvas.getByRole("region", { name: /The copy|Wholesale/ }).getBoundingClientRect(),
	};
}

/** Even halves, side by side, tops aligned. */
export const Even: Story = {
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		await expect(Math.abs(left.width - right.width)).toBeLessThan(2);
		await expect(right.left).toBeGreaterThan(left.right);
		await expect(Math.round(left.top)).toBe(Math.round(right.top));
	},
};

/** The first column a little narrower. */
export const NarrowFirst: Story = {
	args: { ratio: "narrow-first" },
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		await expect(left.width).toBeLessThan(right.width);
		await expect(right.left).toBeGreaterThan(left.right);
	},
};

/** A fixed media column of 420 px beside the copy. */
export const Media: Story = {
	args: { ratio: "media" },
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		await expect(Math.round(left.width)).toBe(420);
		await expect(right.left).toBeGreaterThan(left.right);
	},
};

/** The media ratio splits from 761 px, so a tablet keeps it side by side. */
export const MediaTablet: Story = {
	args: { ratio: "media" },
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		await expect(right.left).toBeGreaterThan(left.right);
	},
};

/** Centered on each other: the shorter column sits in the middle of the taller. */
export const AlignCenter: Story = {
	args: { align: "center" },
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		const middle = (rect: DOMRect) => (rect.top + rect.bottom) / 2;
		await expect(Math.abs(middle(left) - middle(right))).toBeLessThan(2);
	},
};

export const AltSurface: Story = { args: { surface: "alt" } };

/** Tight top and bottom, for a section that continues the thought of the one before. */
export const Tight: Story = { args: { tightTop: true, tightBottom: true } };

/** Copy beside copy. */
export const CopyAndCopy: Story = {
	args: {
		left: copy,
		right: (
			<section aria-label="The detail">
				<h3>What it takes</h3>
				<p>Two bakers, one mixer, and a night's rest for the dough.</p>
			</section>
		),
	},
};

/** The tablet sits below the even split's step, so the halves stack. */
export const Tablet: Story = {
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		await expect(right.top).toBeGreaterThanOrEqual(left.bottom);
	},
};

/** On a phone the halves stack inside the page. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const { left, right } = columns(canvas);
		await expect(right.top).toBeGreaterThanOrEqual(left.bottom);
		await expectNoSidewaysScroll();
	},
};

/**
 * A long email address in the copy, on a phone, the way a wholesale page
 * writes one: the paragraph breaks it where it must, and the page stays
 * still.
 */
export const LongAddressPhone: Story = {
	globals: pin("phone"),
	args: {
		right: (
			<section aria-label="Wholesale">
				<h2>Wholesale</h2>
				<p>
					Write to <a href={`mailto:${longEmail}`}>{longEmail}</a> for a standing order.
				</p>
			</section>
		),
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

const heading = (
	<section aria-label="The heading">
		<SectionHeading eyebrow="Wholesale" title="Bread for the cafes before they open" />
	</section>
);

const paragraphs = (
	<section aria-label="The paragraphs">
		<p>
			Eleven cafes take the morning bake. Their loaves leave the back door at five, sliced or whole,
			with a note of what changed since the day before.
		</p>
		<p>
			A standing order runs until a cafe changes it, and a change made by noon lands the next day.
		</p>
	</section>
);

const parts = (canvas: ReturnType<typeof within>) => ({
	left: canvas.getByRole("region", { name: "The heading" }).getBoundingClientRect(),
	right: canvas.getByRole("region", { name: "The paragraphs" }).getBoundingClientRect(),
});

/** A heading beside the paragraphs it opens, two parts to three. */
export const TwoThree: Story = {
	args: { ratio: "two-three", left: heading, right: paragraphs },
	play: async ({ canvas }) => {
		const { left, right } = parts(canvas);
		await expect(right.left).toBeGreaterThan(left.right);
		await expect(left.width / right.width).toBeCloseTo(2 / 3, 1);
		await expect(Math.round(left.top)).toBe(Math.round(right.top));
	},
};

/** Below 920px the heading stacks over its paragraphs. */
export const TwoThreeTablet: Story = {
	args: { ratio: "two-three", left: heading, right: paragraphs },
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const { left, right } = parts(canvas);
		await expect(right.top).toBeGreaterThanOrEqual(left.bottom);
		await expectNoSidewaysScroll();
	},
};

/*
 * A heading whose words are as long as ordinary words get (thirteen to
 * sixteen letters), in heavy capitals, the widest a theme sets them: in the
 * narrow side of a two three split its size steps down to the column, so no
 * word is broken inside itself and the page never scrolls sideways.
 */
const longWordHeading = (
	<section aria-label="The heading" style={{ "--heading-transform": "uppercase" } as CSSProperties}>
		<SectionHeading
			eyebrow="Wholesale"
			title="Neighborhoods, recommendations, and no misunderstanding"
		/>
	</section>
);

const longWordsWhole = async (canvas: ReturnType<typeof within>) => {
	const title = canvas.getByRole("heading", { name: /Neighborhoods/ });
	await expect(brokenWords(title)).toEqual([]);
	await expectNoSidewaysScroll();
};

/** Long words in the heading's narrow column, each kept whole on its line. */
export const TwoThreeLongWords: Story = {
	args: { ratio: "two-three", left: longWordHeading, right: paragraphs },
	play: async ({ canvas }) => {
		await longWordsWhole(canvas);
	},
};

/** At 1024 the heading's column is at its narrowest beside the paragraphs, and still no word breaks. */
export const TwoThreeLongWordsLaptop: Story = {
	...TwoThreeLongWords,
	globals: pin("laptop"),
};

/** Just under the split's step the heading takes the page's width, and no word breaks. */
export const TwoThreeLongWordsSmallDesktop: Story = {
	...TwoThreeLongWords,
	globals: pin("smallDesktop"),
};

/** On the narrowest phone a site meets, the sixteen letter word still fits its line whole. */
export const TwoThreeLongWordsSmallPhone: Story = {
	...TwoThreeLongWords,
	globals: pin("smallPhone"),
};

/**
 * A SectionHeading with an eyebrow, set straight in the left column, beside
 * the paragraphs it opens: the paragraphs start level with the heading, not
 * the eyebrow (10.9.0).
 */
export const HeadingBesideParagraphs: Story = {
	args: {
		ratio: "two-three",
		left: <SectionHeading eyebrow="Wholesale" title="Bread for the cafes before they open" />,
		right: paragraphs,
	},
	play: async ({ canvas }) => {
		const heading = canvas.getByRole("heading", { level: 2 });
		const eyebrow = canvas.getByText("Wholesale");
		const right = canvas.getByRole("region", { name: "The paragraphs" }).getBoundingClientRect();
		await expect(Math.round(right.top)).toBe(Math.round(heading.getBoundingClientRect().top));
		await expect(eyebrow.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			heading.getBoundingClientRect().top,
		);
	},
};

/** Below 920px the eyebrow, the heading, and the paragraphs stack in that order. */
export const HeadingBesideParagraphsTablet: Story = {
	...HeadingBesideParagraphs,
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const heading = canvas.getByRole("heading", { level: 2 }).getBoundingClientRect();
		const right = canvas.getByRole("region", { name: "The paragraphs" }).getBoundingClientRect();
		await expect(right.top).toBeGreaterThanOrEqual(heading.bottom);
		await expectNoSidewaysScroll();
	},
};

/** The two columns' tops, for the states that keep the plain layout. */
const topsLevel = async (canvas: ReturnType<typeof within>) => {
	const left = canvas.getByText("Wholesale").closest(".section-head") as HTMLElement;
	const right = canvas.getByRole("region", { name: "The paragraphs" });
	await expect(Math.round(right.getBoundingClientRect().top)).toBe(
		Math.round(left.getBoundingClientRect().top),
	);
};

/** A centered split keeps the plain layout: both columns start at their tops. */
export const HeadingBesideParagraphsCentered: Story = {
	...HeadingBesideParagraphs,
	args: { ...HeadingBesideParagraphs.args, align: "center" },
	play: async ({ canvas }) => {
		const left = canvas.getByText("Wholesale").closest(".split > *") as HTMLElement;
		await expect(getComputedStyle(left).display).not.toBe("contents");
	},
};

/** A heading with no eyebrow keeps the plain layout, its top level with the paragraphs'. */
export const HeadingWithoutEyebrow: Story = {
	args: {
		ratio: "two-three",
		left: <SectionHeading title="Bread for the cafes before they open" />,
		right: paragraphs,
	},
	play: async ({ canvas }) => {
		const heading = canvas.getByRole("heading", { level: 2 });
		const right = canvas.getByRole("region", { name: "The paragraphs" });
		await expect(Math.round(right.getBoundingClientRect().top)).toBe(
			Math.round(heading.getBoundingClientRect().top),
		);
	},
};

/** A left column holding more than the heading keeps the plain layout. */
export const HeadingWithMoreInColumn: Story = {
	args: {
		ratio: "two-three",
		left: (
			<>
				<SectionHeading eyebrow="Wholesale" title="Bread for the cafes before they open" />
				<p>Orders by noon.</p>
			</>
		),
		right: paragraphs,
	},
	play: async ({ canvas }) => {
		await topsLevel(canvas);
	},
};

/** A centered heading keeps the plain layout. */
export const HeadingCentered: Story = {
	args: {
		ratio: "two-three",
		left: (
			<SectionHeading eyebrow="Wholesale" title="Bread for the cafes before they open" center />
		),
		right: paragraphs,
	},
	play: async ({ canvas }) => {
		await topsLevel(canvas);
	},
};
