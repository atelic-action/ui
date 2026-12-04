import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { StatRow } from "../../src/components";
import { longWord, stats } from "../fixtures/primitives";
import { inWrap } from "../primitives/support";
import { expectNoSidewaysScroll, lines } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Shows a row of headline figures with their period and change, at the top of
 * a report or a dashboard. A row of large figures, each over what it counts
 * and its period on one line, with its comparisons beneath. Arrows and triangles are read
 * aloud as up, down, or unchanged, so a direction is never color alone.
 */
const meta = {
	title: "Components/StatRow",
	component: StatRow,
	decorators: [inWrap],
	args: { stats },
	globals: pin("desktop"),
} satisfies Meta<typeof StatRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The loud row: a report's headline figures, four across at desktop width. */
export const Loud: Story = {
	play: async ({ canvas }) => {
		const tops = ["3,948", "6", "4.1", "12"].map(
			(figure) => canvas.getByText(figure).getBoundingClientRect().top,
		);
		await expect(new Set(tops).size).toBe(1);
		await expect(canvas.getAllByRole("img", { name: "Up" }).length).toBeGreaterThanOrEqual(2);
		await expect(canvas.getAllByRole("img", { name: "Down" }).length).toBeGreaterThanOrEqual(2);
		await expect(canvas.getByTitle("year over year")).toHaveTextContent("YoY");
	},
};

/** The quiet row: a glance row for a working page, divided by hairlines. */
export const Quiet: Story = {
	args: { variant: "quiet" },
};

/** A figure that is a share: a big 6 and a small /7. */
export const OutOf: Story = {
	args: { stats: [{ value: "6", outOf: "7", label: "Pages in the index" }] },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Pages in the index")).toBeVisible();
		await expect(canvas.getByText("/7")).toBeVisible();
	},
};

/** The change beside a figure, in each direction; a flat change reads "Unchanged". */
export const Changes: Story = {
	args: {
		stats: [
			{ value: "100", label: "Reviews", change: { direction: "up", text: "+26" } },
			{
				value: "3.2",
				unit: "s",
				label: "Menu paint",
				change: { direction: "down", text: "0.4 s" },
			},
			{ value: "12", label: "Orders", change: { direction: "flat", text: "0" } },
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("img", { name: "Unchanged" })).toBeVisible();
	},
};

/** One stat, the figure alone over its label. */
export const Single: Story = {
	args: { stats: [{ value: "Since 2014", label: "On Alder Street" }] },
};

/** No stats: an empty row. */
export const Empty: Story = {
	args: { stats: [] },
	play: async ({ canvasElement }) => {
		await expect(canvasElement.textContent?.trim()).toBe("");
	},
};

/** On a phone the loud row is two columns. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const top = (name: string) => canvas.getByText(name).getBoundingClientRect().top;
		await expect(top("3,948")).toBe(top("6"));
		await expect(top("4.1")).toBeGreaterThan(top("3,948"));
		await expectNoSidewaysScroll();
	},
};

export const QuietOnPhone: Story = {
	globals: pin("phone"),
	args: { variant: "quiet" },
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/**
 * The longest figures a report carries, a figure in one long word among
 * them, on a phone: the word breaks inside its column, and the page stays
 * still.
 */
export const LongestOnPhone: Story = {
	globals: pin("phone"),
	args: {
		stats: [
			...stats,
			{ value: `${longWord}`, label: "The loaf people ask for by name" },
			{
				value: "$12,047",
				label: "Wholesale invoiced across every cafe and grocer on a standing order",
				period: "2026 Q3",
				change: { direction: "up", text: "+$1,904" },
			},
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

const longLabel = "Calls from the map listing and the website, counted together";

/**
 * Each label sits right under its figure and over its comparisons, on one
 * line: a label longer than its column ends in an ellipsis and keeps its full
 * words on hover, so every stat's comparisons start at one height.
 */
export const LongLabel: Story = {
	args: {
		stats: [
			{
				value: "1,204",
				label: longLabel,
				period: "Nov",
				deltas: [{ direction: "up", change: "18%", basis: "YoY", was: "1,020", tone: "good" }],
			},
			{
				value: "86",
				label: "Forms",
				deltas: [{ direction: "up", change: "9%", basis: "YoY", was: "79", tone: "good" }],
			},
			{
				value: "3,948",
				label: "Sessions",
				deltas: [{ direction: "up", change: "23%", basis: "YoY", was: "3,210", tone: "good" }],
			},
			{
				value: "2.4%",
				label: "Of sessions that called or wrote",
				deltas: [{ direction: "up", change: "0.3 pts", basis: "YoY", tone: "good" }],
			},
		],
	},
	play: async ({ canvas, step }) => {
		const label = canvas.getByTitle(`${longLabel} Nov`);
		await step("the long label holds one line and keeps its words as its title", async () => {
			await expect(lines(label)).toBe(1);
			await expect(label).toHaveTextContent(longLabel);
		});
		await step("the label sits above its comparison", async () => {
			const [first] = canvas.getAllByRole("img", { name: "Up" });
			await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
				(first?.getBoundingClientRect().top ?? 0) + 1,
			);
		});
		await step("every stat's comparison starts at one height", async () => {
			const tops = canvas
				.getAllByRole("img", { name: "Up" })
				.map((arrow) => Math.round(arrow.getBoundingClientRect().top));
			await expect(tops).toHaveLength(4);
			await expect(new Set(tops).size).toBe(1);
		});
	},
};
