import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CTASection } from "../../src/sections";
import { site } from "../fixtures/bakery";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Closes a page with the site's primary action, the last section on every
 * page. The closing call to action every page ends on: the site's primary
 * action, a page's own secondary beside it, and an optional line of small
 * print under them. With its own primary and a footnote it is also the block
 * a page sets before the site's closer, such as an offer or a referral.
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
