import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ColumnChart, type ColumnChartComparison } from "../../src/components";
import { columnGroups, columnLegend } from "../fixtures/primitives";
import { inWrap } from "../primitives/support";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Compares one figure across periods in labeled groups, when a trend over time
 * matters more than the parts of a whole; see `StackedBar`. A column chart: a
 * bar a period, the periods in groups that each carry a label and a total. The
 * plot is one picture whose name carries every figure. Given a comparison in
 * place of groups, it draws two series side by side, a pair of touching bars
 * a period, with a legend naming the two.
 */
const meta = {
	title: "Components/ColumnChart",
	component: ColumnChart,
	decorators: [inWrap],
	args: { groups: columnGroups, legend: columnLegend },
	globals: pin("desktop"),
} satisfies Meta<typeof ColumnChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const plot = (canvas: { getByRole: (role: string) => HTMLElement }) => canvas.getByRole("img");

/** Two quarters a year apart: the picture's name reads every group, total, and month. */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(plot(canvas)).toHaveAccessibleName(
			"2025 Q3, 3,210: Jul 1,040, Aug 1,120, Sep 1,050; 2026 Q3, 3,948: Jul 1,210, Aug 1,420, Sep 1,318",
		);
		await expect(canvas.getByText("This quarter")).toBeVisible();
	},
};

/** The tallest bar draws at `height`, the rest in proportion. */
export const Height: Story = {
	args: { height: 200 },
	play: async ({ canvasElement }) => {
		const bars = Array.from(canvasElement.querySelectorAll("[style*='height']")) as HTMLElement[];
		const tallest = Math.max(...bars.map((bar) => bar.getBoundingClientRect().height));
		await expect(Math.round(tallest)).toBe(200);
	},
};

/** One group with no label: a plain chart, and a name of months alone. */
export const SingleGroup: Story = {
	args: {
		legend: undefined,
		groups: [{ bars: columnGroups[1]?.bars ?? [] }],
	},
	play: async ({ canvas }) => {
		await expect(plot(canvas)).toHaveAccessibleName("Jul 1,210, Aug 1,420, Sep 1,318");
	},
};

/** A year of months, no legend. */
export const TwelveMonths: Story = {
	args: {
		legend: undefined,
		groups: [
			{
				label: "2026",
				tone: "info",
				bars: [
					"Jan",
					"Feb",
					"Mar",
					"Apr",
					"May",
					"Jun",
					"Jul",
					"Aug",
					"Sep",
					"Oct",
					"Nov",
					"Dec",
				].map((label, i) => ({ label, value: 800 + ((i * 137) % 700) })),
			},
		],
	},
};

/**
 * One bar marked in its own tone, keyed in the legend as the month the order
 * form was down. The legend's words for that tone reach the picture's name
 * beside the bar's figure, so the marked month is never told by color alone.
 */
export const MarkedBar: Story = {
	args: {
		legend: [
			{ label: "A month the form worked", tone: "good" },
			{ label: "The month the order form was down", tone: "bad" },
		],
		groups: [
			{
				label: "2026 Q3",
				tone: "good",
				bars: [
					{ label: "Jul", value: 1210 },
					{ label: "Aug", value: 640, tone: "bad" },
					{ label: "Sep", value: 1318 },
				],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(plot(canvas)).toHaveAccessibleName(/order form was down/);
	},
};

/**
 * No bars at all: nothing is thrown, and the chart says so, shown and
 * spoken, by `emptyLabel` ("No data to show").
 */
export const Empty: Story = {
	args: { legend: undefined, groups: [] },
	play: async ({ canvas }) => {
		await expect(plot(canvas)).toHaveAccessibleName("No data to show");
		await expect(canvas.getByText("No data to show")).toBeVisible();
	},
};

/** The empty state in the page's own words. */
export const EmptyLabel: Story = {
	args: { legend: undefined, groups: [], emptyLabel: "No visits recorded yet" },
	play: async ({ canvas }) => {
		await expect(plot(canvas)).toHaveAccessibleName("No visits recorded yet");
		await expect(canvas.getByText("No visits recorded yet")).toBeVisible();
	},
};

/** Two quarters of months on a phone stay inside the screen. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** The widest a chart gets, two years of months, on a phone. */
export const WidestOnPhone: Story = {
	globals: pin("phone"),
	args: {
		legend: undefined,
		groups: ["2025", "2026"].map((year) => ({
			label: year,
			total: "14,200",
			bars: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((label, i) => ({
				label,
				value: 1000 + i * 31,
				display: `${(1 + i * 0.031).toFixed(1)}k`,
			})),
		})),
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** Visits a month, this year and last, June to December. */
const visits: ColumnChartComparison = {
	points: [
		{ label: "Jun", current: 1180, prior: 990 },
		{ label: "Jul", current: 1210, prior: 1040 },
		{ label: "Aug", current: 1420, prior: 1120 },
		{ label: "Sep", current: 1318, prior: 1050 },
		{ label: "Oct", current: 1260, prior: 1110 },
		{ label: "Nov", current: 1105, prior: 1180 },
		{ label: "Dec", current: 1390, prior: 1240 },
	],
	current: { label: "2026" },
	prior: { label: "2025" },
};

/** The bars the plot draws, in order: they have no role, so they are found by their drawn height. */
const bars = (canvasElement: HTMLElement) =>
	Array.from(canvasElement.querySelectorAll<HTMLElement>("[style*='height']")).map((bar) =>
		bar.getBoundingClientRect(),
	);

/** Each pair's two bars touch, and the pairs stand apart. */
async function expectPairsTouch(canvasElement: HTMLElement) {
	const drawn = bars(canvasElement);
	for (let i = 0; i + 1 < drawn.length; i += 2) {
		const [before, after, next] = [drawn[i], drawn[i + 1], drawn[i + 2]];
		await expect(Math.abs((after?.left ?? 0) - (before?.right ?? 0))).toBeLessThan(1);
		if (next) await expect(next.left - (after?.right ?? 0)).toBeGreaterThan(8);
	}
}

/**
 * Two series side by side: the trailing six months, each a pair of touching
 * bars, last year's then this year's, under the month's name. The legend
 * names the two years, and the picture's name reads both figures a month.
 */
export const Compared: Story = {
	args: { groups: undefined, legend: undefined, compare: visits },
	play: async ({ canvas, canvasElement, step }) => {
		await step("the picture's name reads each of the last six months and both years", async () => {
			await expect(plot(canvas)).toHaveAccessibleName(
				"Jul: 2025 1,040, 2026 1,210; Aug: 2025 1,120, 2026 1,420; Sep: 2025 1,050, 2026 1,318; Oct: 2025 1,110, 2026 1,260; Nov: 2025 1,180, 2026 1,105; Dec: 2025 1,240, 2026 1,390",
			);
			await expect(canvas.queryByText("Jun")).toBeNull();
		});
		await step("the legend names the two years, once each", async () => {
			await expect(canvas.getAllByText("2025")).toHaveLength(1);
			await expect(canvas.getAllByText("2026")).toHaveLength(1);
		});
		await step("each pair's bars touch, and the pairs stand apart", async () => {
			await expect(bars(canvasElement)).toHaveLength(12);
			await expectPairsTouch(canvasElement);
		});
	},
};

/** A month never read the year before draws this year's bar alone. */
export const ComparedMissingAYear: Story = {
	args: {
		groups: undefined,
		legend: undefined,
		compare: {
			...visits,
			points: [{ label: "Jul", current: 1210 }, ...visits.points.slice(2)],
		},
	},
	play: async ({ canvas, canvasElement }) => {
		await expect(plot(canvas)).toHaveAccessibleName(
			/^Jul: 2026 1,210; Aug: 2025 1,120, 2026 1,420/,
		);
		await expect(bars(canvasElement)).toHaveLength(11);
	},
};

/** A whole year, by `last`. */
export const ComparedTwelveMonths: Story = {
	args: {
		groups: undefined,
		legend: undefined,
		compare: {
			...visits,
			last: 12,
			points: [
				"Jan",
				"Feb",
				"Mar",
				"Apr",
				"May",
				"Jun",
				"Jul",
				"Aug",
				"Sep",
				"Oct",
				"Nov",
				"Dec",
			].map((label, i) => ({
				label,
				current: 900 + ((i * 137) % 600),
				prior: 800 + ((i * 89) % 500),
			})),
		},
	},
	play: async ({ canvas, canvasElement }) => {
		await expect(canvas.getByText("Jan")).toBeVisible();
		await expect(bars(canvasElement)).toHaveLength(24);
	},
};

/** The comparison on a phone: the pairs still touch, and the page stays still. */
export const ComparedOnPhone: Story = {
	...Compared,
	globals: pin("phone"),
	play: async ({ canvasElement }) => {
		await expectPairsTouch(canvasElement);
		await expectNoSidewaysScroll();
	},
};
