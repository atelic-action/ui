import type { Tone } from "./tone";

export interface ColumnChartBar {
	/** Under the bar, e.g. "Jul". */
	label: string;
	value: number;
	/** Over the bar, e.g. "1.7k"; defaults to the value with separators. */
	display?: string;
	tone?: Tone;
}

export interface ColumnChartGroup {
	/** Under the group, e.g. "2026 Q3". */
	label?: string;
	/** The group's own figure beside its label, e.g. "3,948". */
	total?: string;
	/** Colors every bar in the group that sets no tone of its own. */
	tone?: Tone;
	bars: ColumnChartBar[];
}

/** One period of a comparison: this year's figure and the same period's a year before. */
export interface ColumnChartPoint {
	/** Under the pair, e.g. "Nov". */
	label: string;
	/** The current series' figure for the period. */
	current: number;
	/** The earlier series' figure for the same period; left out when it was never read. */
	prior?: number;
}

/**
 * A side by side comparison: each period draws its earlier bar and its
 * current bar next to each other, so the eye compares the pair and then
 * follows the trend across.
 */
export interface ColumnChartComparison {
	/** One point a period, oldest first. */
	points: ColumnChartPoint[];
	/** The current series' name and tone, e.g. "2026". The tone defaults to "info". */
	current: { label: string; tone?: Tone };
	/** The earlier series' name and tone, e.g. "2025". The tone defaults to "muted". */
	prior: { label: string; tone?: Tone };
	/**
	 * How many periods to draw, counted back from the latest. Defaults to 6,
	 * the trailing six months; 0 draws every point given.
	 */
	last?: number;
}

/**
 * The groups and the legend a comparison draws: one group a period, named by
 * the period, holding the earlier bar then the current one, each bar named by
 * its series. A period with no earlier figure holds the current bar alone.
 * The legend names the earlier series, then the current one.
 */
export function comparisonGroups(compare: ColumnChartComparison): {
	groups: ColumnChartGroup[];
	legend: Array<{ label: string; tone: Tone }>;
} {
	const priorTone = compare.prior.tone ?? "muted";
	const currentTone = compare.current.tone ?? "info";
	const last = Math.floor(compare.last ?? 6);
	const points = last > 0 ? compare.points.slice(-last) : compare.points;
	return {
		groups: points.map((point) => ({
			label: point.label,
			bars: [
				...(point.prior === undefined
					? []
					: [{ label: compare.prior.label, value: point.prior, tone: priorTone }]),
				{ label: compare.current.label, value: point.current, tone: currentTone },
			],
		})),
		legend: [
			{ label: compare.prior.label, tone: priorTone },
			{ label: compare.current.label, tone: currentTone },
		],
	};
}

export interface ColumnChartProps {
	/**
	 * Bars in groups, e.g. months in quarters. One group draws a plain chart.
	 * Ignored when `compare` is set. None by default, which draws the empty
	 * state.
	 */
	groups?: ColumnChartGroup[];
	/**
	 * A side by side comparison of two series over the same periods, drawn in
	 * place of `groups`: the trailing six periods unless `last` says otherwise,
	 * each a pair of touching bars under the period's name, the series named
	 * by the legend rather than under every bar. None by default.
	 */
	compare?: ColumnChartComparison;
	/**
	 * What each tone means, e.g. "The same quarter, a year apart". With
	 * `compare` it defaults to the two series' names; otherwise none.
	 */
	legend?: Array<{ label: string; tone: Tone }>;
	/** The tallest a bar draws, in pixels. Defaults to 120. */
	height?: number;
	/** What the chart says, shown and spoken, when it has no bars; defaults to "No data to show". */
	emptyLabel?: string;
	className?: string;
}

/**
 * A column chart: one bar a period, the periods in groups that each carry
 * their own label and total, so a reader compares a quarter with the one
 * before it and with the same quarter a year earlier in one picture. A bar
 * given its own tone, apart from its group's, is named with the legend's
 * words for that tone, so the mark is never told by color alone.
 *
 * Given `compare` in place of groups, it draws two series side by side: a
 * pair of touching bars a period, the earlier then the current, under the
 * period's name, with a legend naming the two. The picture's name reads each
 * period and both figures with their series.
 */
export function ColumnChart({
	groups: givenGroups,
	compare,
	legend: givenLegend,
	height = 120,
	emptyLabel = "No data to show",
	className,
}: ColumnChartProps) {
	const compared = compare ? comparisonGroups(compare) : undefined;
	const groups = compared?.groups ?? givenGroups ?? [];
	const legend = givenLegend ?? compared?.legend;
	// In a comparison the legend names the two series, so a bar's own label
	// would repeat it under every pair.
	const paired = Boolean(compared);
	const all = groups.flatMap((group) => group.bars);
	const max = Math.max(...all.map((bar) => bar.value), 1);
	const figure = (bar: ColumnChartBar) => bar.display ?? bar.value.toLocaleString("en-US");
	// A bar marked apart from its group is told by its tone; the legend's
	// words for that tone go into the picture's name, so the mark is never
	// carried by color alone. A group's tone is named by the group's label.
	const meaning = (tone: Tone) => legend?.find((entry) => entry.tone === tone)?.label;
	const describe = (bar: ColumnChartBar, group: ColumnChartGroup) => {
		// In a comparison each bar is already named by its series.
		const marked = !paired && bar.tone && bar.tone !== group.tone ? meaning(bar.tone) : undefined;
		return `${bar.label} ${bar.value.toLocaleString("en-US")}${marked ? ` (${marked})` : ""}`;
	};
	const summary = groups
		.map(
			(group) =>
				`${group.label ? `${group.label}${group.total ? `, ${group.total}` : ""}: ` : ""}${group.bars
					.map((bar) => describe(bar, group))
					.join(", ")}`,
		)
		.join("; ");
	if (all.length === 0) {
		return (
			<div className={["column-chart", "is-empty", className].filter(Boolean).join(" ")}>
				<div className="column-chart-plot" role="img" aria-label={emptyLabel}>
					<p className="column-chart-empty">{emptyLabel}</p>
				</div>
			</div>
		);
	}
	return (
		<div className={["column-chart", paired && "is-paired", className].filter(Boolean).join(" ")}>
			<div className="column-chart-plot" role="img" aria-label={summary}>
				{groups.map((group, g) => (
					<div
						className="column-chart-group"
						// biome-ignore lint/suspicious/noArrayIndexKey: groups are static content in time order
						key={g}
						style={{ flexGrow: paired ? 2 : group.bars.length }}
					>
						<div className="column-chart-bars">
							{group.bars.map((bar, b) => (
								<div
									className="column-chart-col"
									// biome-ignore lint/suspicious/noArrayIndexKey: bars are static content in time order
									key={b}
									data-tone={bar.tone ?? group.tone ?? "muted"}
								>
									<span className="column-chart-value">{figure(bar)}</span>
									<span
										className="column-chart-bar"
										style={{ height: `${Math.round((bar.value / max) * height)}px` }}
									/>
									{!paired && <span className="column-chart-label">{bar.label}</span>}
								</div>
							))}
						</div>
						{(group.label || group.total) && (
							<div className="column-chart-group-label">
								{group.label && <span>{group.label}</span>}
								{group.total && <b>{group.total}</b>}
							</div>
						)}
					</div>
				))}
			</div>
			{legend && (
				<ul className="chart-key">
					{legend.map((entry) => (
						<li key={entry.label} data-tone={entry.tone}>
							<span className="chart-swatch" aria-hidden="true" />
							<span>{entry.label}</span>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
