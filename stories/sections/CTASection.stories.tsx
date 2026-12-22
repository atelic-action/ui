import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { CTASection } from "../../src/sections";
import { site } from "../fixtures/bakery";
import { image } from "../fixtures/sections";
import { expectNoSidewaysScroll, textLeft, textRects } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Closes a page with the site's primary action, the last section on every
 * page. The closing call to action every page ends on: the site's primary
 * action, a page's own secondary beside it, and an optional line of small
 * print under them. With its own primary and a footnote it is also the block
 * a page sets before the site's closer, such as an offer or a referral, and
 * with an `image` its words sit left aligned beside a picture that keeps its
 * own shape, side by side from 900px and stacked below.
 */
const meta = {
	title: "Sections/CTASection",
	component: CTASection,
	args: {
		site,
		eyebrow: "Saturday mornings",
		title: "Skip the line, order ahead",
		lead: "Order by Friday noon and the loaf waits for you at the counter.",
		secondary: { label: "See the menu", href: "/menu" },
	},
	globals: pin("desktop"),
} satisfies Meta<typeof CTASection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The site's action first, the page's ghost second, on one line in the middle. */
export const Default: Story = {
	play: async ({ canvas }) => {
		const primary = canvas.getByRole("link", { name: /Order ahead/ });
		const secondary = canvas.getByRole("link", { name: "See the menu" });
		await expect(primary).toHaveAttribute("href", "/order");
		await expect(primary).not.toHaveAttribute("target");
		await expect(Math.round(primary.getBoundingClientRect().top)).toBe(
			Math.round(secondary.getBoundingClientRect().top),
		);
		await expect(secondary.getBoundingClientRect().left).toBeGreaterThan(
			primary.getBoundingClientRect().right,
		);
		await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent(
			"Skip the line, order ahead",
		);
	},
};

/** On the page's own surface, after a band on the alternate one. */
export const DefaultSurface: Story = { args: { surface: "default" } };

/** A page overrides the action, and an external one opens in a new tab. */
export const OverriddenPrimary: Story = {
	args: {
		primary: { label: "Book a tasting", href: "https://book.example.com/tasting", newTab: true },
	},
	play: async ({ canvas }) => {
		const primary = canvas.getByRole("link", { name: /Book a tasting/ });
		await expect(primary).toHaveAttribute("target", "_blank");
		await expect(canvas.queryByRole("link", { name: /Order ahead/ })).toBeNull();
	},
};

/** The site's own action marked external opens in a new tab too. */
export const ExternalSiteAction: Story = {
	args: {
		site: { cta: { label: "Order ahead", href: "https://order.example.com", external: true } },
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: /Order ahead/ })).toHaveAttribute(
			"target",
			"_blank",
		);
	},
};

/** A tel action never opens a new tab, whatever it asks for. */
export const PhoneAction: Story = {
	args: { secondary: { label: "Call (555) 555-0142", href: "tel:+15555550142", newTab: true } },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: "Call (555) 555-0142" })).not.toHaveAttribute(
			"target",
		);
	},
};

/** Only the headline and the site's action. */
export const Minimal: Story = {
	args: { eyebrow: undefined, lead: undefined, secondary: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("link")).toHaveLength(1);
	},
};

/** On a phone the two actions stack or wrap, inside the page. */
export const Phone: Story = {
	globals: pin("phone"),
	args: {
		title: "Skip the Saturday line and order your loaf, buns, and cake ahead",
		lead: "Order by Friday noon and the loaf waits for you at the counter, paid at pickup.",
		secondary: { label: "See this week's whole menu", href: "/menu" },
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** A line of small print under the actions, quieter and smaller than the lead. */
export const Footnote: Story = {
	args: { footnote: "Orders placed after Friday noon are baked the following week." },
	play: async ({ canvas }) => {
		const note = canvas.getByText(/Orders placed after Friday noon/);
		const primary = canvas.getByRole("link", { name: /Order ahead/ });
		const lead = canvas.getByText(/waits for you at the counter/);
		await expect(note.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			primary.getBoundingClientRect().bottom,
		);
		await expect(Number.parseFloat(getComputedStyle(note).fontSize)).toBeLessThan(
			Number.parseFloat(getComputedStyle(lead).fontSize),
		);
	},
};

/**
 * Two in a row, as a page closes on an offer and then the site's own
 * action: the offer on the page surface, opening an outside address in a
 * new tab, with its small print under the button, then the closer on the
 * alternate band. The two bands meet edge to edge in different colors.
 */
export const OfferThenCloser: Story = {
	args: {
		eyebrow: undefined,
		title: "Had a good morning at Kestrel Hollow?",
		lead: "Tell us about it, and send a friend for a loaf on the house.",
		primary: { label: "Share your story", href: "https://refer.example.com/", newTab: true },
		secondary: undefined,
		footnote: "Good for any friend's first standing order.",
		surface: "default",
	},
	render: (args) => (
		<>
			<CTASection {...args} />
			<CTASection site={site} title="Skip the line, order ahead" />
		</>
	),
	play: async ({ canvas, step }) => {
		const offer = canvas
			.getByRole("heading", { name: "Had a good morning at Kestrel Hollow?" })
			.closest("section") as HTMLElement;
		const closer = canvas
			.getByRole("heading", { name: "Skip the line, order ahead" })
			.closest("section") as HTMLElement;
		await step("the offer's button opens the outside address in a new tab", async () => {
			const share = canvas.getByRole("link", { name: /Share your story/ });
			await expect(share).toHaveAttribute("href", "https://refer.example.com/");
			await expect(share).toHaveAttribute("target", "_blank");
			await expect(share).toHaveAttribute("rel", "noopener");
		});
		await step("its small print sits under the button, inside its own band", async () => {
			const note = canvas.getByText("Good for any friend's first standing order.");
			const share = canvas.getByRole("link", { name: /Share your story/ });
			await expect(note.getBoundingClientRect().top).toBeGreaterThanOrEqual(
				share.getBoundingClientRect().bottom,
			);
			await expect(offer).toContainElement(note);
		});
		await step("the closer keeps the site's action", async () => {
			await expect(canvas.getByRole("link", { name: /Order ahead/ })).toHaveAttribute(
				"href",
				"/order",
			);
		});
		await step("the two bands meet edge to edge, in different colors", async () => {
			await expect(Math.round(closer.getBoundingClientRect().top)).toBe(
				Math.round(offer.getBoundingClientRect().bottom),
			);
			await expect(getComputedStyle(offer).backgroundColor).not.toBe(
				getComputedStyle(closer).backgroundColor,
			);
		});
	},
};

/** The pair on a phone, each band inside the page. */
export const OfferThenCloserPhone: Story = {
	...OfferThenCloser,
	globals: pin("phone"),
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** A promotional picture, at the file's own size, for the referral block. */
const promo = {
	src: image("cake"),
	alt: "A birthday cake with three tiers",
	width: 800,
	height: 600,
};

/** The referral block a reviews page sets before the site's closer. */
const referral = {
	eyebrow: "Tell a friend",
	title: "Had a good morning at Kestrel Hollow?",
	lead: "Leave us a review, and send a friend for a loaf on the house.",
	primary: {
		label: "Leave a review",
		href: "https://reviews.example.com/kestrel-hollow",
		newTab: true,
	},
	secondary: undefined,
	footnote: "Good for any friend's first standing order.",
	image: promo,
	surface: "default" as const,
};

type Canvas = Parameters<NonNullable<Story["play"]>>[0]["canvas"];

/** The referral block's words, found the way a reader does. */
function referralWords(canvas: Canvas) {
	const heading = canvas.getByRole("heading", { name: referral.title });
	return {
		section: heading.closest("section") as HTMLElement,
		column: heading.parentElement as HTMLElement,
		eyebrow: canvas.getByText(referral.eyebrow),
		heading,
		lead: canvas.getByText(referral.lead),
		action: canvas.getByRole("link", { name: /Leave a review/ }),
		footnote: canvas.getByText(referral.footnote),
	};
}

/**
 * The eyebrow, title, lead, button, and small print all start at one left
 * edge, their boxes and their words alike.
 */
async function expectOneLeftEdge(parts: ReturnType<typeof referralWords>) {
	const edge = Math.round(parts.heading.getBoundingClientRect().left);
	for (const part of [parts.eyebrow, parts.heading, parts.lead, parts.action, parts.footnote]) {
		await expect(Math.round(part.getBoundingClientRect().left)).toBe(edge);
	}
	for (const part of [parts.eyebrow, parts.heading, parts.lead, parts.footnote]) {
		await expect(Math.round(textLeft(part))).toBe(edge);
	}
}

/**
 * Stacked over the picture: the eyebrow, title, and lead start at one left
 * edge, and the button and the small print's words are centered in the
 * column.
 */
async function expectStackedShape(parts: ReturnType<typeof referralWords>) {
	const edge = Math.round(parts.heading.getBoundingClientRect().left);
	for (const part of [parts.eyebrow, parts.heading, parts.lead]) {
		await expect(Math.round(part.getBoundingClientRect().left)).toBe(edge);
		await expect(Math.round(textLeft(part))).toBe(edge);
	}
	const column = parts.column.getBoundingClientRect();
	const middle = column.left + column.width / 2;
	const action = parts.action.getBoundingClientRect();
	await expect(Math.abs(action.left + action.width / 2 - middle)).toBeLessThan(1.5);
	await expect(Math.round(action.left)).toBeGreaterThan(edge);
	const words = textRects(parts.footnote);
	const left = Math.min(...words.map((rect) => rect.left));
	const right = Math.max(...words.map((rect) => rect.right));
	await expect(Math.abs((left + right) / 2 - middle)).toBeLessThan(1.5);
	await expect(Math.round(left)).toBeGreaterThan(edge);
}

/** The picture keeps the file's own shape, never cropped. */
async function expectWhole(picture: HTMLElement) {
	const box = picture.getBoundingClientRect();
	await expect(box.width / box.height).toBeCloseTo(promo.width / promo.height, 2);
	await expect(getComputedStyle(picture).objectFit).toBe("contain");
}

/**
 * With a picture, the words sit left aligned in one column and the picture
 * in the other, centered against them, a plain picture that loads lazily.
 */
export const WithPicture: Story = {
	args: referral,
	play: async ({ canvas, step }) => {
		const parts = referralWords(canvas);
		const picture = canvas.getByRole("img", { name: promo.alt });
		await step("the words start at one left edge", async () => {
			await expectOneLeftEdge(parts);
		});
		await step("the picture sits beside the words, on the right", async () => {
			const column = parts.column.getBoundingClientRect();
			const box = picture.getBoundingClientRect();
			await expect(box.left).toBeGreaterThan(column.right);
			await expect(
				Math.abs(box.top + box.height / 2 - (column.top + column.height / 2)),
			).toBeLessThan(2);
		});
		await step("the picture is whole, sized, and lazy, and is no link", async () => {
			await expectWhole(picture);
			await expect(picture).toHaveAttribute("width", "800");
			await expect(picture).toHaveAttribute("height", "600");
			await expect(picture).toHaveAttribute("loading", "lazy");
			await expect(picture.closest("a")).toBeNull();
		});
		await expectNoSidewaysScroll();
	},
};

/**
 * A tablet stacks the band: the words first, then the picture; the eyebrow,
 * title, and lead left aligned, the button and the small print centered.
 */
export const WithPictureTablet: Story = {
	args: referral,
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const parts = referralWords(canvas);
		const picture = canvas.getByRole("img", { name: promo.alt });
		await expectStackedShape(parts);
		await expect(picture.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			parts.footnote.getBoundingClientRect().bottom,
		);
		await expectWhole(picture);
		await expectNoSidewaysScroll();
	},
};

/** A phone stacks the band the same way, inside the page. */
export const WithPicturePhone: Story = {
	args: referral,
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const parts = referralWords(canvas);
		const picture = canvas.getByRole("img", { name: promo.alt });
		await expectStackedShape(parts);
		await expect(picture.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			parts.footnote.getBoundingClientRect().bottom,
		);
		await expectWhole(picture);
		await expectNoSidewaysScroll();
	},
};

/**
 * The picture as a link, for artwork with a button drawn into it: the whole
 * picture opens the same outside address in a new tab, named by its alt.
 */
export const PictureAsLink: Story = {
	args: {
		...referral,
		image: { ...promo, href: "https://reviews.example.com/kestrel-hollow", newTab: true },
	},
	play: async ({ canvas }) => {
		const link = canvas.getByRole("link", { name: promo.alt });
		await expect(link).toHaveAttribute("href", "https://reviews.example.com/kestrel-hollow");
		await expect(link).toHaveAttribute("target", "_blank");
		await expect(link).toHaveAttribute("rel", "noopener");
		await expect(link).toContainElement(canvas.getByRole("img", { name: promo.alt }));
	},
};

/** The picture on the left on a wide screen, the words still first to a reader. */
export const PictureOnLeft: Story = {
	args: { ...referral, flip: true },
	play: async ({ canvas }) => {
		const parts = referralWords(canvas);
		const picture = canvas.getByRole("img", { name: promo.alt });
		await expect(picture.getBoundingClientRect().right).toBeLessThan(
			parts.column.getBoundingClientRect().left,
		);
		await expect(
			parts.heading.compareDocumentPosition(picture) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
		await expectOneLeftEdge(parts);
	},
};

/** Before the picture exists, its shot brief holds its place beside the words. */
export const PicturePlaceholder: Story = {
	args: { ...referral, image: undefined, placeholder: "Referral card, 7 by 5" },
	play: async ({ canvas }) => {
		const parts = referralWords(canvas);
		const brief = canvas.getByText("Referral card, 7 by 5");
		await expect(brief.getBoundingClientRect().left).toBeGreaterThan(
			parts.column.getBoundingClientRect().right,
		);
		await expectOneLeftEdge(parts);
	},
};

/** A caller may still center the words beside a picture. */
export const CenteredBesidePicture: Story = {
	args: { ...referral, align: "center" },
	play: async ({ canvas }) => {
		const parts = referralWords(canvas);
		await expect(textLeft(parts.heading)).toBeGreaterThan(
			parts.heading.getBoundingClientRect().left + 8,
		);
	},
};

/** Left aligned with no picture: every part starts at the page column's left edge. */
export const StartAligned: Story = {
	args: {
		align: "start",
		footnote: "Orders placed after Friday noon are baked the following week.",
	},
	play: async ({ canvas }) => {
		const heading = canvas.getByRole("heading", { level: 2 });
		const edge = Math.round(heading.getBoundingClientRect().left);
		const words = [
			canvas.getByText("Saturday mornings"),
			heading,
			canvas.getByText(/waits for you at the counter/),
			canvas.getByText(/Orders placed after Friday noon/),
		];
		for (const part of words) {
			await expect(Math.round(part.getBoundingClientRect().left)).toBe(edge);
			await expect(Math.round(textLeft(part))).toBe(edge);
		}
		// The button's box starts at the edge; its words sit inside its padding.
		await expect(
			Math.round(canvas.getByRole("link", { name: /Order ahead/ }).getBoundingClientRect().left),
		).toBe(edge);
		await expectNoSidewaysScroll();
	},
};

/**
 * Left aligned with no picture on a phone: nothing is centered, the button
 * and the small print included.
 */
export const StartAlignedPhone: Story = {
	...StartAligned,
	globals: pin("phone"),
};

/**
 * The page it is for: the referral block with its picture on the page
 * surface, then the site's centered closer on the alternate band.
 */
export const ReferralThenCloser: Story = {
	args: { ...referral, image: { ...promo, href: referral.primary.href, newTab: true } },
	render: (args) => (
		<>
			<CTASection {...args} />
			<CTASection site={site} title="Skip the line, order ahead" />
		</>
	),
	play: async ({ canvas, step }) => {
		const parts = referralWords(canvas);
		const closerHeading = canvas.getByRole("heading", { name: "Skip the line, order ahead" });
		const closer = closerHeading.closest("section") as HTMLElement;
		await step("the referral's words start at one left edge", async () => {
			await expectOneLeftEdge(parts);
		});
		await step("the closer stays centered", async () => {
			const box = closerHeading.getBoundingClientRect();
			const words = textLeft(closerHeading);
			await expect(words).toBeGreaterThan(box.left + 8);
		});
		await step("the two bands meet edge to edge, in different colors", async () => {
			await expect(Math.round(closer.getBoundingClientRect().top)).toBe(
				Math.round(parts.section.getBoundingClientRect().bottom),
			);
			await expect(getComputedStyle(parts.section).backgroundColor).not.toBe(
				getComputedStyle(closer).backgroundColor,
			);
		});
		await expectNoSidewaysScroll();
	},
};

/** The same page on a phone: each band inside the page, the referral stacked. */
export const ReferralThenCloserPhone: Story = {
	...ReferralThenCloser,
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const parts = referralWords(canvas);
		await expectStackedShape(parts);
		await expect(
			canvas.getByRole("img", { name: promo.alt }).getBoundingClientRect().top,
		).toBeGreaterThanOrEqual(parts.footnote.getBoundingClientRect().bottom);
		await expectNoSidewaysScroll();
	},
};

/** A lazy picture under a full run's load can take longer than the default second to load. */
const LAZY = { timeout: 5000 };

/**
 * A picture cut at three widths, named in the query so each story's cuts are
 * its own and the one the browser chose can be read off `currentSrc`.
 */
const cuts = (story: string) =>
	[400, 640, 1024].map((width) => ({ src: `${promo.src}?cut=${story}-${width}`, width }));

/**
 * The picture given as a set of widths: beside the words on a desktop it is
 * drawn under 600px, so the browser takes the 640 pixel cut.
 */
export const PictureWidths: Story = {
	args: { ...referral, image: { ...promo, sources: cuts("closing") } },
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: promo.alt });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=closing-640$/), LAZY);
	},
};

/** The same picture on a phone, under the words: the 400 pixel cut. */
export const PictureWidthsPhone: Story = {
	globals: pin("phone"),
	args: { ...referral, image: { ...promo, sources: cuts("closing-phone") } },
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: promo.alt });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=closing-phone-400$/), LAZY);
	},
};
