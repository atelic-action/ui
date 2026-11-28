import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Button, SectionHeading } from "../../src/primitives";
import { LinkColumns } from "../../src/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Lists links in columns under a heading, such as the areas a business serves
 * by region. Columns of links under a section's heading: service areas by
 * region, here with counts.
 */
const meta = {
	title: "Sections/LinkColumns",
	component: LinkColumns,
	args: {
		columns: [
			{
				heading: "Fairhaven",
				href: "/areas/fairhaven",
				links: [
					{ label: "Alder Street", href: "/areas/alder-street", count: "14 orders" },
					{ label: "Old Mill", href: "/areas/old-mill", count: "9" },
					{ label: "Birch Row", href: "/areas/birch-row", count: "6" },
				],
			},
			{
				heading: "Riverside",
				links: [
					{ label: "The Riverside blocks", href: "/areas/riverside", count: "11" },
					{ label: "Lantern Square", href: "/areas/lantern-square", count: "102" },
					{ label: "Ferry Landing", href: "/areas/ferry-landing" },
				],
			},
			{
				heading: "Further out",
				links: [
					{ label: "Hollow Creek", href: "/areas/hollow-creek", count: "3" },
					{ label: "The orchard roads", href: "/areas/orchards", count: "1" },
				],
			},
		],
	},
	decorators: [
		(Story) => (
			<section className="section surface-alt">
				<div className="wrap">
					<SectionHeading
						eyebrow="Where we deliver"
						title="Every morning, before the doors open"
						lead="The counts are the standing wholesale orders in each neighborhood."
					/>
					<Story />
				</div>
			</section>
		),
	],
	globals: pin("desktop"),
} satisfies Meta<typeof LinkColumns>;

export default meta;
type Story = StoryObj<typeof meta>;

const box = (element: Element) => element.getBoundingClientRect();

/** As many across as fit, with every count set flush right on its link's line. */
export const Default: Story = {
	play: async ({ canvas, step }) => {
		const heads = canvas.getAllByRole("heading", { level: 3 });
		await step("the three columns sit side by side", async () => {
			await expect(new Set(heads.map((head) => Math.round(box(head).top))).size).toBe(1);
		});
		await step("a heading with an href is a link", async () => {
			await expect(canvas.getByRole("link", { name: "Fairhaven" })).toHaveAttribute(
				"href",
				"/areas/fairhaven",
			);
			await expect(within(heads[1]).queryByRole("link")).toBeNull();
		});
		await step("counts sit right aligned, digit under digit, on their label's line", async () => {
			const riverside = canvas.getByRole("link", { name: /The Riverside blocks/ });
			const lantern = canvas.getByRole("link", { name: /Lantern Square/ });
			const eleven = within(riverside).getByText("11");
			const hundredTwo = within(lantern).getByText("102");
			await expect(Math.round(box(eleven).right)).toBe(Math.round(box(riverside).right));
			await expect(Math.round(box(eleven).right)).toBe(Math.round(box(hundredTwo).right));
			await expect(
				Math.abs(
					box(eleven).bottom - box(within(riverside).getByText("The Riverside blocks")).bottom,
				),
			).toBeLessThan(3);
			await expect(getComputedStyle(eleven).fontVariantNumeric).toBe("tabular-nums");
		});
		await step("a link with no count carries none", async () => {
			await expect(canvas.getByRole("link", { name: "Ferry Landing" })).toHaveTextContent(
				/^Ferry Landing$/,
			);
		});
	},
};

/** On a phone the columns stack, each keeping its counts flush right. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const heads = canvas.getAllByRole("heading", { level: 3 });
		await expect(box(heads[1]).top).toBeGreaterThan(box(heads[0]).bottom);
		const alder = canvas.getByRole("link", { name: /Alder Street/ });
		await expect(Math.round(box(within(alder).getByText("14 orders")).right)).toBe(
			Math.round(box(alder).right),
		);
		await expectNoSidewaysScroll();
	},
};

/** Plain links with no figures: a hub page's children. */
export const NoCounts: Story = {
	args: {
		columns: [
			{
				heading: "Bread",
				links: [
					{ label: "Country sourdough", href: "/menu/sourdough" },
					{ label: "Seeded rye", href: "/menu/rye" },
				],
			},
			{
				heading: "Pastry",
				links: [
					{ label: "Morning buns", href: "/menu/buns" },
					{ label: "Croissants", href: "/menu/croissants" },
				],
			},
		],
	},
};

/** An external link opens in a new tab; a tel link never does. */
export const External: Story = {
	args: {
		columns: [
			{
				heading: "Order",
				links: [
					{ label: "Wholesale portal", href: "https://portal.example.com", external: true },
					{ label: "Call the shop", href: "tel:+15555550142", external: true },
				],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: "Wholesale portal" })).toHaveAttribute(
			"target",
			"_blank",
		);
		await expect(canvas.getByRole("link", { name: "Call the shop" })).not.toHaveAttribute("target");
	},
};

/** The longest realistic labels, on a phone: a long name wraps beside its count. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: {
		columns: [
			{
				heading: "The Riverside blocks and Ferry Landing",
				links: [
					{
						label: "The blocks between Lantern Square and the old ferry landing",
						href: "/areas/a",
						count: "102 orders",
					},
					{ label: "Hollow Creek", href: "/areas/b", count: "3" },
				],
			},
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** One page linked twice in a column, under two names: both links stand. */
export const SamePageTwice: Story = {
	args: {
		columns: [
			{
				heading: "Fairhaven",
				links: [
					{ label: "Alder Street", href: "/areas/alder-street" },
					{ label: "The old mill blocks", href: "/areas/alder-street" },
				],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: "Alder Street" })).toHaveAttribute(
			"href",
			"/areas/alder-street",
		);
		await expect(canvas.getByRole("link", { name: "The old mill blocks" })).toHaveAttribute(
			"href",
			"/areas/alder-street",
		);
	},
};

/**
 * A row whose page does not exist yet: its name and its count as words, no
 * link, beside rows that do link.
 */
export const RowWithNoPageYet: Story = {
	args: {
		columns: [
			{
				heading: "Fairhaven",
				links: [
					{ label: "Alder Street", href: "/areas/alder-street", count: "14" },
					{ label: "Birch Row", count: "6" },
				],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("link", { name: /Alder Street/ })).toBeVisible();
		await expect(canvas.queryByRole("link", { name: /Birch Row/ })).toBeNull();
		await expect(canvas.getByText("Birch Row")).toBeVisible();
		await expect(canvas.getByText("6")).toBeVisible();
	},
};

const regions = [
	{
		heading: "Fairhaven",
		href: "/areas/fairhaven",
		links: [
			{ label: "Alder Street", href: "/areas/alder-street", count: "14", strong: true },
			{ label: "Old Mill", href: "/areas/old-mill", count: "9", strong: true },
			{ label: "Birch Row", count: "6" },
		],
		more: { label: "Every Fairhaven street", href: "/areas/fairhaven#streets" },
	},
	{
		heading: "Riverside",
		href: "/areas/riverside",
		links: [
			{ label: "Lantern Square", href: "/areas/lantern-square", count: "102", strong: true },
			{ label: "Ferry Landing", count: "11" },
		],
		more: { label: "Every Riverside street", href: "/areas/riverside#streets" },
	},
	{
		heading: "Hollow Creek",
		href: "/areas/hollow-creek",
		links: [{ label: "The orchard roads", count: "3" }],
		more: { label: "Every Hollow Creek road", href: "/areas/hollow-creek#roads" },
	},
	{
		heading: "Stillwater",
		href: "/areas/stillwater",
		links: [{ label: "Quarry Hill", href: "/areas/quarry-hill", count: "26", strong: true }],
		more: { label: "Every Stillwater street", href: "/areas/stillwater#streets" },
	},
];

/**
 * Regions as ruled lists of places: each heading the link to its region,
 * its busiest places a hairline apart (the ones with a page bold in the
 * primary's words), and a last link to the rest, its arrow at the right edge.
 */
export const RuledWithMore: Story = {
	args: { columns: regions, rules: true, minColumnWidth: 200 },
	play: async ({ canvas, step }) => {
		const heads = canvas.getAllByRole("heading", { level: 3 });
		await step("four columns across a desktop", async () => {
			await expect(heads).toHaveLength(4);
			await expect(new Set(heads.map((head) => Math.round(box(head).top))).size).toBe(1);
		});
		await step("each heading is the link to its region, in the primary's words", async () => {
			const head = canvas.getByRole("link", { name: "Fairhaven" });
			await expect(head).toHaveAttribute("href", "/areas/fairhaven");
			await expect(getComputedStyle(head).color).toBe(
				getComputedStyle(canvas.getByRole("link", { name: /^Alder Street/ })).color,
			);
		});
		await step("every row has a hairline under it, a row with a page bold", async () => {
			const alder = canvas.getByRole("link", { name: /^Alder Street/ });
			await expect(getComputedStyle(alder).borderBottomStyle).toBe("solid");
			await expect(getComputedStyle(alder).fontWeight).toBe("700");
			const birch = canvas.getByText("Birch Row").parentElement as HTMLElement;
			await expect(getComputedStyle(birch).borderBottomStyle).toBe("solid");
		});
		await step(
			"the column closes on its last link, arrow at the right edge, 12px under the rows",
			async () => {
				const more = canvas.getByRole("link", { name: "Every Fairhaven street" });
				await expect(more).toHaveAttribute("href", "/areas/fairhaven#streets");
				const arrow = within(more).getByText("→");
				await expect(arrow).toHaveAttribute("aria-hidden", "true");
				const column = box(heads[0]);
				await expect(Math.round(box(arrow).right)).toBe(Math.round(column.right));
				const lastRow = canvas.getByText("Birch Row").parentElement as HTMLElement;
				await expect(Math.round(box(more).top - box(lastRow).bottom)).toBe(12);
			},
		);
	},
};

/** A wider least column sets one column to a row on a phone. */
export const RuledPhone: Story = {
	args: { columns: regions, rules: true, minColumnWidth: 200 },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const heads = canvas.getAllByRole("heading", { level: 3 });
		await expect(Math.round(box(heads[1]).left)).toBe(Math.round(box(heads[0]).left));
		await expect(box(heads[1]).top).toBeGreaterThan(box(heads[0]).bottom);
		await expectNoSidewaysScroll();
	},
};

/** The last link to another site opens a new tab; to a phone number never. */
export const MoreExternal: Story = {
	args: {
		columns: [
			{
				...regions[0],
				more: {
					label: "Order through the cafe",
					href: "https://example.com/order",
					external: true,
				},
			},
			{ ...regions[1], more: { label: "Call the shop", href: "tel:+15555550142", external: true } },
		],
	},
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("link", { name: /^Order through the cafe\W+opens in a new tab$/ }),
		).toHaveAttribute("target", "_blank");
		// A phone link never opens a tab, so it says nothing of one.
		const call = canvas.getByRole("link", { name: "Call the shop" });
		await expect(call).not.toHaveAttribute("target");
	},
};

/** The new tab words are the page's to set, as on a card. */
export const MoreExternalNamed: Story = {
	args: {
		...MoreExternal.args,
		columns: MoreExternal.args?.columns ?? [],
		newTabLabel: "in a new window",
	},
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("link", { name: /^Order through the cafe\W+in a new window$/ }),
		).toBeVisible();
	},
};

/** A button a row carries as its figure keeps its own look: the columns style their own links by class (Component Rules 7). */
export const ButtonInRow: Story = {
	args: {
		columns: [
			{
				heading: "Fairhaven",
				links: [
					{
						label: "Alder Street",
						count: (
							<Button href="/order" variant="ghost">
								Order
							</Button>
						),
					},
				],
			},
		],
	},
	render: (args) => (
		<>
			<LinkColumns {...args} />
			<p style={{ marginTop: 24 }}>
				<Button href="/order-outside" variant="ghost">
					Order outside
				</Button>
			</p>
		</>
	),
	play: async ({ canvas }) => {
		const look = (element: HTMLElement) => {
			element.focus();
			const style = getComputedStyle(element);
			return [style.outlineStyle, style.outlineColor, style.outlineOffset].join(" ");
		};
		await expect(look(canvas.getByRole("link", { name: "Order" }))).toBe(
			look(canvas.getByRole("link", { name: "Order outside" })),
		);
	},
};
