import { render, screen } from "@testing-library/react";
import { ColumnChart, comparisonGroups, StackedBar, ThresholdScale } from "../../src/components";

describe("StackedBar", () => {
	it("keys each part as its label, then its figure", () => {
		const { container } = render(
			<StackedBar segments={[{ label: "< 2.5 s", value: 32, display: "32%", tone: "good" }]} />,
		);
		const key = container.querySelector(".chart-key li");
		expect(key?.textContent).toBe("< 2.5 s32%");
		expect(key?.lastElementChild?.tagName).toBe("B");
	});

	it("draws a part for every figure above zero and keys every part", () => {
		const { container } = render(
			<StackedBar
				segments={[
					{ label: "on Google", value: 1158, tone: "good" },
					{ label: "thin pages", value: 130, tone: "warn" },
					{ label: "none", value: 0, tone: "muted" },
				]}
			/>,
		);
		expect(container.querySelectorAll(".stacked-bar-track span")).toHaveLength(2);
		expect(screen.getByText("1,158")).toBeInTheDocument();
		expect(screen.getByRole("img")).toHaveAccessibleName(
			"on Google: 1,158, thin pages: 130, none: 0",
		);
	});
});

describe("StackedBar colors and key", () => {
	it("gives a part a color of its own, on its bar and its swatch, over any tone", () => {
		const { container } = render(
			<StackedBar
				segments={[
					{ label: "protein", value: 150, color: "#222" },
					{ label: "carbs", value: 200, color: "#888", tone: "good" },
					{ label: "fat", value: 60, tone: "muted" },
				]}
			/>,
		);
		const parts = [...container.querySelectorAll<HTMLElement>(".stacked-bar-track span")];
		expect(parts.map((part) => part.style.getPropertyValue("--tone-fill"))).toEqual([
			"#222",
			"#888",
			"",
		]);
		const keys = [...container.querySelectorAll<HTMLElement>(".chart-key li")];
		expect(keys.map((key) => key.style.getPropertyValue("--tone-fill"))).toEqual([
			"#222",
			"#888",
			"",
		]);
		expect(parts[0]).not.toHaveAttribute("data-tone");
		expect(parts[2]).toHaveAttribute("data-tone", "muted");
	});

	it("draws the bar alone when the key is turned off, and still says what it shows", () => {
		const { container } = render(
			<StackedBar
				showKey={false}
				segments={[
					{ label: "protein", value: 150, display: "150 g", color: "#222" },
					{ label: "fat", value: 60, display: "60 g", color: "#888" },
				]}
			/>,
		);
		expect(container.querySelector(".chart-key")).toBeNull();
		expect(screen.getByRole("img")).toHaveAccessibleName("protein: 150 g, fat: 60 g");
	});
});

describe("ColumnChart", () => {
	const groups = [
		{
			label: "2026 Q2",
			total: "4,864",
			bars: [
				{ label: "Apr", value: 1686 },
				{ label: "May", value: 1656 },
			],
		},
		{
			label: "2026 Q3",
			total: "3,948",
			tone: "info" as const,
			bars: [{ label: "Jul", value: 843, display: "0.8k" }],
		},
	];

	it("scales every bar to the tallest and labels each group with its total", () => {
		const { container } = render(<ColumnChart groups={groups} height={100} />);
		const bars = [...container.querySelectorAll<HTMLElement>(".column-chart-bar")];
		expect(bars.map((bar) => bar.style.height)).toEqual(["100px", "98px", "50px"]);
		expect(screen.getByText("3,948")).toBeInTheDocument();
		expect(screen.getByText("0.8k")).toBeInTheDocument();
	});

	it("gives a bar its group's tone unless it sets its own", () => {
		const { container } = render(<ColumnChart groups={groups} />);
		const cols = [...container.querySelectorAll(".column-chart-col")];
		expect(cols.map((col) => col.getAttribute("data-tone"))).toEqual(["muted", "muted", "info"]);
	});

	it("names a bar marked apart from its group by the legend's words for its tone", () => {
		render(
			<ColumnChart
				legend={[
					{ label: "A month the form worked", tone: "good" },
					{ label: "The month the form was down", tone: "bad" },
				]}
				groups={[
					{
						label: "2026 Q3",
						tone: "good",
						bars: [
							{ label: "Jul", value: 1210 },
							{ label: "Aug", value: 640, tone: "bad" },
							// Its own tone, but the group's: told by the group's label already.
							{ label: "Sep", value: 1318, tone: "good" },
						],
					},
				]}
			/>,
		);
		expect(screen.getByRole("img")).toHaveAccessibleName(
			"2026 Q3: Jul 1,210, Aug 640 (The month the form was down), Sep 1,318",
		);
	});

	it("leaves a marked bar's name alone when the legend has no words for its tone", () => {
		render(<ColumnChart groups={[{ bars: [{ label: "Aug", value: 640, tone: "bad" }] }]} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("Aug 640");
	});

	it("says it has nothing to show when it has no bars, shown and spoken", () => {
		const { rerender } = render(<ColumnChart groups={[]} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("No data to show");
		expect(screen.getByText("No data to show")).toBeInTheDocument();
		rerender(
			<ColumnChart groups={[{ label: "2026 Q3", bars: [] }]} emptyLabel="No searches yet" />,
		);
		expect(screen.getByRole("img")).toHaveAccessibleName("No searches yet");
	});
});

describe("ThresholdScale", () => {
	it("sizes the zones to the scale and pins each reading where it falls", () => {
		const { container } = render(
			<ThresholdScale
				max={8}
				zones={[
					{ label: "Good", upTo: 2, tone: "good" },
					{ label: "Poor", tone: "bad" },
				]}
				readings={[{ label: "Phone", value: 6, display: "6 s", tone: "bad" }]}
			/>,
		);
		const zones = [...container.querySelectorAll<HTMLElement>(".threshold-scale-zone")];
		expect(zones.map((zone) => zone.style.width)).toEqual(["25%", "75%"]);
		expect(container.querySelector<HTMLElement>(".threshold-scale-pin")?.style.left).toBe("75%");
		expect(screen.getByRole("img")).toHaveAccessibleName("Phone: 6 s, Poor");
	});

	it("speaks the zone each reading falls in, a line closing its zone and the far end the last", () => {
		render(
			<ThresholdScale
				max={8}
				zones={[
					{ label: "Good", upTo: 2.5, tone: "good" },
					{ label: "Slow", upTo: 4, tone: "warn" },
					{ label: "Poor", tone: "bad" },
				]}
				readings={[
					{ label: "Menu", value: 1.2, display: "1.2 s", tone: "good" },
					{ label: "On the line", value: 2.5, display: "2.5 s", tone: "good" },
					{ label: "Home", value: 3.1, display: "3.1 s", tone: "warn" },
					{ label: "Photos", value: 11.2, display: "11.2 s", tone: "bad" },
				]}
			/>,
		);
		expect(screen.getAllByRole("img").map((track) => track.getAttribute("aria-label"))).toEqual([
			"Menu: 1.2 s, Good",
			"On the line: 2.5 s, Good",
			"Home: 3.1 s, Slow",
			"Photos: 11.2 s, Poor",
		]);
	});
});

describe("comparisonGroups", () => {
	const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	const points = months.map((label, i) => ({ label, current: 100 + i, prior: 50 + i }));
	const series = { current: { label: "2026" }, prior: { label: "2025" } };

	it("draws the trailing six periods by default, oldest first", () => {
		const { groups } = comparisonGroups({ points, ...series });
		expect(groups.map((group) => group.label)).toEqual(["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
	});

	it("draws as many periods as `last` asks, and every one for 0", () => {
		expect(comparisonGroups({ points, ...series, last: 2 }).groups.map((g) => g.label)).toEqual([
			"Nov",
			"Dec",
		]);
		expect(comparisonGroups({ points, ...series, last: 0 }).groups).toHaveLength(8);
		expect(comparisonGroups({ points, ...series, last: 20 }).groups).toHaveLength(8);
	});

	it("pairs the earlier figure then the current one, each named by its series", () => {
		const [first] = comparisonGroups({ points, ...series, last: 1 }).groups;
		expect(first?.bars).toEqual([
			{ label: "2025", value: 57, tone: "muted" },
			{ label: "2026", value: 107, tone: "info" },
		]);
	});

	it("draws the current bar alone for a period never read the year before", () => {
		const { groups } = comparisonGroups({
			points: [{ label: "Dec", current: 40 }],
			...series,
		});
		expect(groups[0]?.bars).toEqual([{ label: "2026", value: 40, tone: "info" }]);
	});

	it("keys the earlier series then the current one, in the tones given", () => {
		const { legend } = comparisonGroups({
			points,
			current: { label: "This year", tone: "good" },
			prior: { label: "Last year", tone: "warn" },
		});
		expect(legend).toEqual([
			{ label: "Last year", tone: "warn" },
			{ label: "This year", tone: "good" },
		]);
	});
});

describe("ColumnChart, comparing two series", () => {
	const compare = {
		points: [
			{ label: "Nov", current: 1210, prior: 980 },
			{ label: "Dec", current: 1420 },
		],
		current: { label: "2026" },
		prior: { label: "2025" },
	};

	it("names each period with both figures and their series", () => {
		render(<ColumnChart compare={compare} />);
		expect(screen.getByRole("img")).toHaveAccessibleName(
			"Nov: 2025 980, 2026 1,210; Dec: 2026 1,420",
		);
	});

	it("names the series once, in the legend, not under every bar", () => {
		render(<ColumnChart compare={compare} />);
		expect(screen.getAllByText("2025")).toHaveLength(1);
		expect(screen.getByText("Nov")).toBeInTheDocument();
	});

	it("takes a legend of the page's own words over the series' names", () => {
		render(
			<ColumnChart
				compare={compare}
				legend={[
					{ label: "A year before", tone: "muted" },
					{ label: "This year", tone: "info" },
				]}
			/>,
		);
		expect(screen.getByText("A year before")).toBeInTheDocument();
		expect(screen.queryByText("2025")).toBeNull();
	});

	it("draws the groups it is given when there is nothing to compare", () => {
		render(<ColumnChart groups={[{ bars: [{ label: "Jul", value: 4 }] }]} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("Jul 4");
		expect(screen.getByText("Jul")).toBeInTheDocument();
	});
});
