import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { DataTable, Delta } from "../../src/components";
import { inWrap } from "../primitives/support";
import { textRects } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Shows how far one figure moved and against what, as a line under a stat or
 * alone in a table cell. The earlier figure when given, an arrow read aloud
 * as up, down, or unchanged, the change in the tone the news deserves, and
 * the basis, spelled out on hover when it is abbreviated.
 */
const meta = {
	title: "Components/Delta",
	component: Delta,
	decorators: [inWrap],
	args: {
		delta: {
			direction: "down",
			change: "5%",
			basis: "YoY",
			basisTitle: "year over year",
			was: "$23,244",
			tone: "good",
		},
	},
	globals: pin("desktop"),
} satisfies Meta<typeof Delta>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One comparison: the earlier figure, the arrow, the change, and its basis. */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("$23,244")).toBeVisible();
		await expect(canvas.getByRole("img", { name: "Down" })).toBeVisible();
		await expect(canvas.getByTitle("year over year")).toHaveTextContent("YoY");
	},
};

/** No earlier figure and a basis with nothing to spell out. */
export const ChangeAlone: Story = {
	args: { delta: { direction: "flat", change: "0", basis: "MoM" } },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("img", { name: "Unchanged" })).toBeVisible();
		await expect(canvas.queryByTitle(/./)).toBeNull();
	},
};

/** How far apart two boxes sit up and down, middle to middle. */
function apart(a: Element, b: Element) {
	const [one, two] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
	return Math.abs(one.top + one.height / 2 - (two.top + two.height / 2));
}

/**
 * Bare, alone in each cell of a table's change column on a wide screen, on
 * one line with its row and at the right aligned column's edge.
 */
export const BareInATable: Story = {
	globals: pin("desktop"),
	args: { bare: true },
	render: (args) => (
		<DataTable
			columns={[
				{ label: "Page" },
				{ label: "Sessions", align: "right" },
				{ label: "Change", align: "right" },
			]}
			rows={[
				{ cells: ["Home", "1,240", <Delta {...args} key="home" />] },
				{
					cells: [
						"Menu",
						"860",
						<Delta
							key="menu"
							bare
							delta={{ direction: "up", change: "2%", basis: "MoM", tone: "good" }}
						/>,
					],
				},
			]}
		/>
	),
	play: async ({ canvas }) => {
		const home = canvas.getAllByRole("row")[1] as HTMLElement;
		const change = within(home).getAllByRole("cell").at(-1) as HTMLElement;
		const arrow = within(change).getByRole("img", { name: "Down" });
		await expect(arrow).toBeVisible();
		const parts = [within(change).getByText("$23,244"), arrow, within(change).getByText("YoY")];
		for (const part of parts) {
			await expect(apart(part, within(home).getByText("1,240"))).toBeLessThan(4);
		}
		// Pinned to a wide screen, where the change column is the last and right
		// aligned, so the comparison ends where the table's own right edge less
		// the cell's padding does. Stacked on a phone it follows its label
		// instead, short of that edge.
		const table = canvas.getByRole("table").getBoundingClientRect();
		const edge = table.right - Number.parseFloat(getComputedStyle(change).paddingRight);
		const end = within(change).getByText("YoY").getBoundingClientRect().right;
		await expect(Math.abs(end - edge)).toBeLessThanOrEqual(1);
	},
};

/**
 * The middle of a stacked cell's label's first line, top to bottom. The
 * label is the cell's `::before`, the first piece on the cell's line and
 * set at its top, so its first line starts past the cell's own padding and
 * the room the label keeps above itself.
 */
function labelMiddle(cell: Element) {
	const label = getComputedStyle(cell, "::before");
	const own = getComputedStyle(cell);
	return (
		cell.getBoundingClientRect().top +
		Number.parseFloat(own.borderTopWidth) +
		Number.parseFloat(own.paddingTop) +
		Number.parseFloat(label.paddingTop) +
		Number.parseFloat(label.lineHeight) / 2
	);
}

/**
 * The same table stacked on a phone, where each bare comparison follows its
 * column's label: the change sits level with the label, and the earlier
 * figure, the arrow, and the basis on one line with the change.
 */
export const BareInAStackedCell: Story = {
	...BareInATable,
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const home = canvas.getAllByRole("row")[1] as HTMLElement;
		const change = within(home).getAllByRole("cell").at(-1) as HTMLElement;
		const figure = textRects(within(change).getByText("5%"))[0] as DOMRect;
		const middle = figure.top + figure.height / 2;
		await expect(Math.abs(labelMiddle(change) - middle)).toBeLessThanOrEqual(1);
		const parts = [
			within(change).getByText("$23,244"),
			within(change).getByRole("img", { name: "Down" }),
			within(change).getByText("YoY"),
		];
		for (const part of parts) {
			const box = part.getBoundingClientRect();
			await expect(Math.abs(box.top + box.height / 2 - middle)).toBeLessThan(4);
		}
	},
};
