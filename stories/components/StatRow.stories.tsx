import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { type StatDelta, type StatDirection, type StatItem, StatRow } from "../../src/components";
import { longWord, stats } from "../fixtures/primitives";
import { inWrap } from "../primitives/support";
import { brokenWords, expectNoSidewaysScroll, lines } from "../support/geometry";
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

/** A month's comparisons for a stat: the month before, then the year before. */
const monthly = (
	month: [string, StatDirection, string],
	year: [string, StatDirection, string],
): StatDelta[] => [
	{
		was: month[0],
		direction: month[1],
		change: month[2],
		basis: "MoM",
		basisTitle: "month over month",
		tone: month[1] === "up" ? "good" : "bad",
	},
	{
		was: year[0],
		direction: year[1],
		change: year[2],
		basis: "YoY",
		basisTitle: "year over year",
		tone: year[1] === "up" ? "good" : "bad",
	},
];

const fourMonthly: StatItem[] = [
	{
		value: "6,318",
		label: "Views",
		deltas: monthly(["7,102", "down", "11%"], ["3,904", "up", "62%"]),
	},
	{
		value: "248",
		label: "Directions",
		deltas: monthly(["291", "down", "15%"], ["302", "down", "18%"]),
	},
	{ value: "41", label: "Calls", deltas: monthly(["52", "down", "21%"], ["37", "up", "11%"]) },
	{
		value: "127",
		label: "Website clicks",
		deltas: monthly(["139", "down", "9%"], ["108", "up", "18%"]),
	},
];

const threeMonthly: StatItem[] = [
	{
		value: "132,406",
		label: "Impressions",
		deltas: monthly(["141,870", "down", "7%"], ["109,512", "up", "21%"]),
	},
	{
		value: "912",
		label: "Clicks",
		deltas: monthly(["1,046", "down", "13%"], ["1,170", "down", "22%"]),
	},
	{
		value: "0.69%",
		label: "Click rate",
		deltas: monthly(["0.74%", "down", "7%"], ["1.07%", "down", "36%"]),
	},
];

/**
 * Proves a row on a phone holds every figure, label, and comparison whole:
 * no word broken across two lines, and the page never sideways.
 */
async function expectNothingBroken(row: HTMLElement) {
	await expect(brokenWords(row)).toEqual([]);
	await expectNoSidewaysScroll();
}

/**
 * Four stats, each with both comparisons, on a phone: the quiet row wraps to
 * two columns, so every figure, label, and comparison reads whole, and a stat
 * that opens a line carries no hairline before it.
 */
export const QuietFourOnPhone: Story = {
	globals: pin("phone"),
	args: { variant: "quiet", stats: fourMonthly },
	play: async ({ canvas, canvasElement, step }) => {
		const top = (figure: string) => canvas.getByText(figure).getBoundingClientRect().top;
		const left = (figure: string) => canvas.getByText(figure).getBoundingClientRect().left;
		await step("no figure, label, or comparison breaks inside itself", async () => {
			await expectNothingBroken(canvasElement);
		});
		await step("the four stats sit two to a line", async () => {
			await expect(top("248")).toBe(top("6,318"));
			await expect(top("41")).toBeGreaterThan(top("6,318"));
			await expect(top("127")).toBe(top("41"));
			await expect(left("41")).toBe(left("6,318"));
		});
	},
};

/**
 * Three stats with six figure counts on a phone: three across would break
 * the largest, so the row wraps, and nothing breaks inside itself.
 */
export const QuietThreeOnPhone: Story = {
	globals: pin("phone"),
	args: { variant: "quiet", stats: threeMonthly },
	play: async ({ canvasElement }) => {
		await expectNothingBroken(canvasElement);
	},
};

/** The loud row with the same four stats on a phone holds every word whole too. */
export const LoudFourOnPhone: Story = {
	globals: pin("phone"),
	args: { stats: fourMonthly },
	play: async ({ canvasElement }) => {
		await expectNothingBroken(canvasElement);
	},
};

/** The loud row with six figure counts on a phone holds every word whole too. */
export const LoudThreeOnPhone: Story = {
	globals: pin("phone"),
	args: { stats: threeMonthly },
	play: async ({ canvasElement }) => {
		await expectNothingBroken(canvasElement);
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
