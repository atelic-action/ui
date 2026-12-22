import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { FeatureDetail } from "../../src/sections";
import { image, marks, unbroken } from "../fixtures/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Describes one feature or service at length, copy beside a photo; use
 * `FeatureGrid` for several short ones side by side. One feature row: the copy
 * (index, eyebrow, title, tags, lead, ticks) beside its photo, flipping sides
 * row to row.
 */
const meta = {
	title: "Sections/FeatureDetail",
	component: FeatureDetail,
	args: {
		id: "sourdough",
		num: "01",
		eyebrow: "The daily loaf",
		title: "Country sourdough",
		tags: ["Two day ferment", "Organic flour"],
		lead: "Mixed at night, rested until three, and baked at dawn in the deck ovens.",
		ticks: ["A crust that crackles", "Keeps for four days", "Sliced on request"],
		image: { src: image("loaves"), alt: "Loaves cooling on a rack" },
	},
	decorators: [
		(Story) => (
			<section className="section">
				<div className="wrap">
					<Story />
				</div>
			</section>
		),
	],
	globals: pin("desktop"),
} satisfies Meta<typeof FeatureDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

const photoBox = (canvas: ReturnType<typeof within>, name = "Loaves cooling on a rack") =>
	canvas.getByRole("img", { name }).getBoundingClientRect();
const titleBox = (canvas: ReturnType<typeof within>) =>
	canvas.getByRole("heading", { level: 2 }).getBoundingClientRect();

/** Copy on the left, the photo on the right, and every part of the copy shown. */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(photoBox(canvas).left).toBeGreaterThan(titleBox(canvas).right);
		await expect(canvas.getByText("01")).toBeVisible();
		await expect(canvas.getByText("Two day ferment")).toBeVisible();
		await expect(within(canvas.getByRole("list")).getAllByRole("listitem")).toHaveLength(3);
		await expect(canvas.getByRole("article")).toHaveAttribute("id", "sourdough");
	},
};

/** Flipped: the photo on the left, for the alternating row. */
export const Flipped: Story = {
	args: { flip: true },
	play: async ({ canvas }) => {
		await expect(photoBox(canvas).right).toBeLessThan(titleBox(canvas).left);
	},
};

/** Before the photography exists: the shot brief in the frame. */
export const Placeholder: Story = {
	args: { image: undefined, placeholder: "Photo: the loaves on the rack, from above" },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Photo: the loaves on the rack, from above")).toBeVisible();
		await expect(canvas.queryByRole("img")).toBeNull();
	},
};

/** Only a title: every other part is optional, and the frame still holds its place. */
export const TitleOnly: Story = {
	args: {
		num: undefined,
		eyebrow: undefined,
		tags: undefined,
		lead: undefined,
		ticks: undefined,
		image: undefined,
	},
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("list")).toBeNull();
		await expect(canvas.getByText("Image")).toBeVisible();
	},
};

/** On a phone the copy and the photo stack. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		await expect(photoBox(canvas).top).toBeGreaterThanOrEqual(titleBox(canvas).bottom);
		await expectNoSidewaysScroll();
	},
};

/** The longest realistic copy and many tags, on a phone. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: {
		eyebrow: "The daily loaf, every day but Monday",
		title: "Country sourdough with a two day ferment and organic flour from the mill",
		tags: ["Two day ferment", "Organic flour", "Hollow Creek mill", "Sliced on request"],
		lead: "Mixed at night, rested until three in the morning, and baked at dawn in the deck ovens you can see from the counter, then sold until it is gone.",
		ticks: [
			"A crust that crackles when it cools on the rack",
			"Keeps for four days in a paper bag, longer in the freezer",
			"Sliced on request, thick or thin",
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/**
 * One unbroken word in a tag, on a phone: the chip wraps it inside the
 * column, and the page stays still.
 */
export const UnbrokenTag: Story = {
	globals: pin("phone"),
	args: { tags: ["Two day ferment", unbroken] },
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

const linkBox = (canvas: ReturnType<typeof within>, name = "See every loaf") =>
	canvas.getByRole("link", { name }).getBoundingClientRect();

/** A link under the copy, in the copy column, with an arrow after its words. */
export const WithLink: Story = {
	args: { link: { label: "See every loaf", href: "/menu/bread" } },
	play: async ({ canvas }) => {
		const link = canvas.getByRole("link", { name: "See every loaf" });
		await expect(link).toHaveAttribute("href", "/menu/bread");
		await expect(link).not.toHaveAttribute("target");
		await expect(Math.round(linkBox(canvas).left)).toBe(Math.round(titleBox(canvas).left));
		await expect(linkBox(canvas).top).toBeGreaterThan(titleBox(canvas).bottom);
		await expect(linkBox(canvas).right).toBeLessThan(photoBox(canvas).left);
	},
};

/** Flipped, the link still sits under the copy, beside the photo rather than under it. */
export const FlippedWithLink: Story = {
	args: { flip: true, link: { label: "See every loaf", href: "/menu/bread" } },
	play: async ({ canvas }) => {
		await expect(Math.round(linkBox(canvas).left)).toBe(Math.round(titleBox(canvas).left));
		await expect(linkBox(canvas).left).toBeGreaterThan(photoBox(canvas).right);
	},
};

/** A link to another site opens a new tab; a phone link never does, whatever it asks. */
export const ExternalLink: Story = {
	args: {
		link: { label: "Order through the cafe", href: "https://example.com/order", external: true },
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: "Order through the cafe" })).toHaveAttribute(
			"target",
			"_blank",
		);
	},
};

export const PhoneNumberLink: Story = {
	args: { link: { label: "Call the shop", href: "tel:+15555550142", external: true } },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: "Call the shop" })).not.toHaveAttribute("target");
	},
};

/** On a phone the row stacks and the link stays with the copy, above the photo. */
export const LinkPhone: Story = {
	args: { flip: true, link: { label: "See every loaf", href: "/menu/bread" } },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		await expect(linkBox(canvas).bottom).toBeLessThanOrEqual(photoBox(canvas).top);
		await expectNoSidewaysScroll();
	},
};

const aboveArgs = {
	heading: "above" as const,
	title:
		"Every loaf on the rack was mixed the night before, by hand, in the room behind the counter",
	lead: "The dough rests until three, the ovens are lit at four, and the first loaves come off the deck as the door opens, so the bread on the shelf is never more than a few hours old.",
	link: { label: "See every loaf", href: "/menu/bread" },
};

/**
 * The heading above: the eyebrow, title, and lead across the whole measure,
 * then the ticks and the link beside the photo, side by side and as tall as
 * each other, the points starting level with the photo's top.
 */
export const HeadingAbove: Story = {
	args: aboveArgs,
	play: async ({ canvas, step }) => {
		const title = titleBox(canvas);
		const lead = canvas.getByText(/^The dough rests/).getBoundingClientRect();
		const photo = photoBox(canvas);
		const ticks = canvas.getByRole("list").getBoundingClientRect();
		const link = linkBox(canvas);
		const article = canvas.getByRole("article").getBoundingClientRect();
		await step("the heading and the lead span the measure, above both columns", async () => {
			await expect(title.right).toBeGreaterThan(photo.left);
			await expect(lead.width).toBeGreaterThan(article.width * 0.85);
			await expect(photo.top).toBeGreaterThanOrEqual(lead.bottom + 27);
			await expect(ticks.top).toBeGreaterThanOrEqual(lead.bottom + 27);
		});
		await step("the points on the left beside the photo, 40px apart", async () => {
			await expect(Math.round(photo.left - ticks.right)).toBeGreaterThanOrEqual(40);
			await expect(photo.width / photo.height).toBeCloseTo(1.6, 1);
		});
		await step(
			"the points start level with the photo's top, the link 16px under them",
			async () => {
				await expect(Math.abs(ticks.top - photo.top)).toBeLessThan(1);
				await expect(photo.bottom - link.bottom).toBeGreaterThan(40);
				await expect(Math.round(link.top - ticks.bottom)).toBe(16);
			},
		);
		await step("the title fills each line before it breaks", async () => {
			await expect(getComputedStyle(canvas.getByRole("heading", { level: 2 })).textWrap).toContain(
				"pretty",
			);
		});
	},
};

/** With `centered`, the points sit at the photo's middle, as much room over them as under. */
export const HeadingAboveCentered: Story = {
	args: { ...aboveArgs, centered: true },
	play: async ({ canvas }) => {
		const photo = photoBox(canvas);
		const top = canvas.getByRole("list").getBoundingClientRect().top - photo.top;
		const bottom = photo.bottom - linkBox(canvas).bottom;
		await expect(top).toBeGreaterThan(40);
		await expect(Math.abs(top - bottom)).toBeLessThan(3);
	},
};

/** Flipped, the photo comes first, on the left, and the points on the right. */
export const HeadingAboveFlipped: Story = {
	args: { ...aboveArgs, flip: true },
	play: async ({ canvas }) => {
		const photo = photoBox(canvas);
		await expect(photo.right).toBeLessThan(canvas.getByRole("list").getBoundingClientRect().left);
		await expect(photo.top).toBeGreaterThan(titleBox(canvas).bottom);
	},
};

/** The index and the tags still show, with the heading, above the columns. */
export const HeadingAboveWithTags: Story = {
	args: { ...aboveArgs, num: "02", tags: ["Two day ferment", "Organic flour"] },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("02")).toBeVisible();
		const tag = canvas.getByText("Organic flour").getBoundingClientRect();
		await expect(tag.top).toBeGreaterThan(titleBox(canvas).bottom - 1);
		await expect(tag.bottom).toBeLessThan(photoBox(canvas).top);
	},
};

/** Before the photography exists: the brief in the wider frame. */
export const HeadingAbovePlaceholder: Story = {
	args: { ...aboveArgs, image: undefined, placeholder: "Photo: the bench at three in the morning" },
	play: async ({ canvas }) => {
		const brief = canvas
			.getByText("Photo: the bench at three in the morning")
			.getBoundingClientRect();
		await expect(brief.width / brief.height).toBeCloseTo(1.6, 1);
	},
};

/** Where two 440px columns do not fit, the points stack over the photo, and flipped the photo over the points. */
export const HeadingAboveTablet: Story = {
	args: { ...aboveArgs, flip: true },
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		await expect(photoBox(canvas).bottom).toBeLessThanOrEqual(
			canvas.getByRole("list").getBoundingClientRect().top,
		);
		await expectNoSidewaysScroll();
	},
};

/** On a phone everything stacks, the points over the photo, and nothing scrolls sideways. */
export const HeadingAbovePhone: Story = {
	args: aboveArgs,
	globals: pin("phone"),
	play: async ({ canvas }) => {
		await expect(linkBox(canvas).bottom).toBeLessThanOrEqual(photoBox(canvas).top);
		await expectNoSidewaysScroll();
	},
};

/** Marks under the points: the row sits in the copy column, below the ticks. */
export const MarksUnderPoints: Story = {
	args: { marks },
	play: async ({ canvas }) => {
		const mark = canvas.getByRole("img", { name: "Guild of Master Bakers, certified member" });
		const ticks = canvas.getByText("Sliced on request").getBoundingClientRect();
		await expect(mark.getBoundingClientRect().top).toBeGreaterThan(ticks.bottom);
		await expect(mark.getBoundingClientRect().right).toBeLessThan(photoBox(canvas).left);
	},
};

/** Marks on the media: a card pinned inside the photo's lower left corner. */
export const MarksOnMedia: Story = {
	args: { marks: [marks[0]], marksOn: "media" },
	play: async ({ canvas }) => {
		const mark = canvas
			.getByRole("img", { name: "Guild of Master Bakers, certified member" })
			.getBoundingClientRect();
		const photo = photoBox(canvas);
		await expect(mark.height).toBe(60);
		await expect(mark.left).toBeGreaterThan(photo.left);
		await expect(mark.right).toBeLessThan(photo.right);
		await expect(mark.bottom).toBeLessThan(photo.bottom);
		await expect(mark.top).toBeGreaterThan(photo.top + photo.height / 2);
	},
};

/** On a phone the card shrinks and stays inside the photo. */
export const MarksOnMediaPhone: Story = {
	args: { marks: [marks[0]], marksOn: "media" },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const mark = canvas
			.getByRole("img", { name: "Guild of Master Bakers, certified member" })
			.getBoundingClientRect();
		const photo = photoBox(canvas);
		await expect(mark.height).toBe(44);
		await expect(mark.left).toBeGreaterThan(photo.left);
		await expect(mark.bottom).toBeLessThan(photo.bottom);
		await expectNoSidewaysScroll();
	},
};

/** With the heading above and the marks on the media, the card sits over the photo itself, not the column. */
export const HeadingAboveMarksOnMedia: Story = {
	args: { ...aboveArgs, marks: [marks[0]], marksOn: "media" },
	play: async ({ canvas }) => {
		const mark = canvas
			.getByRole("img", { name: "Guild of Master Bakers, certified member" })
			.getBoundingClientRect();
		const photo = photoBox(canvas);
		await expect(mark.left).toBeGreaterThan(photo.left);
		await expect(mark.bottom).toBeLessThan(photo.bottom);
		await expect(mark.top).toBeGreaterThan(photo.top + photo.height / 2);
	},
};

/** With the heading above and nothing else for the points column, marks alone fill it. */
export const HeadingAboveMarksOnly: Story = {
	args: { ...aboveArgs, ticks: undefined, link: undefined, marks },
	play: async ({ canvas }) => {
		const mark = canvas
			.getByRole("img", { name: "Guild of Master Bakers, certified member" })
			.getBoundingClientRect();
		await expect(mark.right).toBeLessThan(photoBox(canvas).left);
		await expect(mark.height).toBe(88);
	},
};

/** A lazy picture under a full run's load can take longer than the default second to load. */
const LAZY = { timeout: 5000 };

/**
 * A picture cut at three widths, named in the query so each story's cuts are
 * its own and the one the browser chose can be read off `currentSrc`.
 */
const cuts = (story: string) =>
	[400, 640, 1024].map((width) => ({ src: `${image("loaves")}?cut=${story}-${width}`, width }));

/**
 * The photo given as a set of widths: beside the copy on a desktop it is
 * drawn under 600px, so the browser takes the 640 pixel cut.
 */
export const PhotoWidths: Story = {
	args: { image: { src: image("loaves"), alt: "Loaves cooling on a rack", sources: cuts("row") } },
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "Loaves cooling on a rack" });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=row-640$/), LAZY);
	},
};

/** The same photo on a phone, under the copy: the 400 pixel cut. */
export const PhotoWidthsPhone: Story = {
	globals: pin("phone"),
	args: {
		image: { src: image("loaves"), alt: "Loaves cooling on a rack", sources: cuts("row-phone") },
	},
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "Loaves cooling on a rack" });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=row-phone-400$/), LAZY);
	},
};
