import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, type within } from "storybook/test";
import { Footer } from "../../src/chrome";
import { HighlightCard, SectionHeading } from "../../src/primitives";
import { ProofStrip } from "../../src/sections";
import { address, brand, email, phone } from "../fixtures/bakery";
import { pin } from "../support/viewports";

/**
 * The tokens 10.17.0 adds for the smallest type a page sets, so a site's
 * theme can raise it: a section's eyebrow, a proof fact's label, the
 * footer's column headings and the heading over the hours in its brand
 * column, and a highlight card's badge. Every one defaults to the size it
 * had before it was a token.
 */
function Page({ tokens }: { tokens?: Record<string, string> }) {
	return (
		<div style={tokens as CSSProperties}>
			<ProofStrip
				ariaLabel="Why the line is long"
				items={[
					{ value: "Since 2014", label: "On Alder Street" },
					{ value: "11 cafes", label: "Carry the morning bake" },
				]}
			/>
			<section className="section">
				<div className="wrap">
					<SectionHeading eyebrow="Wholesale" title="Bread for the cafes in town" />
					<HighlightCard title="Morning buns" badge="Popular" href="/menu/buns" />
				</div>
			</section>
			<Footer
				brand={brand}
				address={address}
				addressHref="https://maps.example.com/?q=418+Alder+Street"
				phone={phone}
				email={email}
				hours={[{ label: "Tue to Sun", range: "07:00 to 15:00" }]}
				columns={[{ heading: "Company", links: [{ label: "Wholesale", href: "/wholesale" }] }]}
			/>
		</div>
	);
}

const meta = {
	title: "Foundations/SmallTypeTokens",
	component: Page,
	globals: pin("desktop"),
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The size each token sets, in pixels as the browser computes it. */
function sizes(canvas: ReturnType<typeof within>) {
	const size = (element: Element) => Number.parseFloat(getComputedStyle(element).fontSize);
	return {
		eyebrow: size(canvas.getByText("Wholesale", { selector: ".eyebrow" })),
		proofLabel: size(canvas.getByText("On Alder Street")),
		footerHeading: size(canvas.getByRole("heading", { name: "Company" })),
		hoursHeading: size(canvas.getByRole("heading", { name: "Hours" })),
		badge: size(canvas.getByText("Popular")),
	};
}

/** Checks two sizes in pixels agree to a hundredth of a pixel. */
async function expectSize(actual: number, expected: number) {
	await expect(Math.abs(actual - expected)).toBeLessThan(0.01);
}

/** Nothing set: every size is the one it had before it was a token. */
export const Defaults: Story = {
	args: {},
	play: async ({ canvas }) => {
		const at = sizes(canvas);
		await expectSize(at.eyebrow, 0.74 * 16);
		await expectSize(at.proofLabel, 0.86 * 16);
		await expectSize(at.footerHeading, 0.84 * 16);
		await expectSize(at.hoursHeading, 0.72 * 16);
		await expectSize(at.badge, 12.5);
	},
};

/** A theme that raises its smallest type: each token reaches its own piece. */
export const Raised: Story = {
	args: {
		tokens: {
			"--eyebrow-size": "14px",
			"--proof-label-size": "15px",
			"--footer-heading-size": "16px",
			"--footer-brand-heading-size": "13px",
			"--highlight-badge-size": "14.5px",
		},
	},
	play: async ({ canvas }) => {
		const at = sizes(canvas);
		await expectSize(at.eyebrow, 14);
		await expectSize(at.proofLabel, 15);
		await expectSize(at.footerHeading, 16);
		await expectSize(at.hoursHeading, 13);
		await expectSize(at.badge, 14.5);
	},
};
