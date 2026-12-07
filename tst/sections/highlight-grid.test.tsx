// @vitest-environment node
import { renderToString } from "react-dom/server";
import { HighlightGrid, type HighlightGridProps } from "../../src/sections";

const items = [
	{ id: "a", title: "First", href: "/first" },
	{ id: "b", title: "Second", href: "/second" },
];

/** The grid element alone: its tag, its classes, and its inline style. */
const gridOf = (props: HighlightGridProps) =>
	renderToString(<HighlightGrid {...props} />).match(/<ul class="grid-layout[^>]*>/)?.[0] ?? "";

describe("HighlightGrid on the server", () => {
	it("draws the same markup as before the by width form when neither of its props is set", () => {
		expect(renderToString(<HighlightGrid items={items} />)).toBe(
			'<section class="section highlight-grid"><div class="wrap"><ul class="grid-layout by-columns" id="grid-layout_R_2_" style="--_grid-cols:3;--_grid-cols-narrow:1"><li><a class="highlight-card is-stacked" href="/first"><div class="highlight-card-text"><div class="highlight-card-title" role="heading" aria-level="2">First</div></div></a></li><li><a class="highlight-card is-stacked" href="/second"><div class="highlight-card-text"><div class="highlight-card-title" role="heading" aria-level="2">Second</div></div></a></li></ul></div></section>',
		);
		expect(gridOf({ items, layout: "wide" })).toContain("--_grid-cols:1;--_grid-cols-narrow:1");
		expect(gridOf({ items, layout: "compact", columns: 2, narrowColumns: 2 })).toContain(
			"--_grid-cols:2;--_grid-cols-narrow:2",
		);
	});

	it("fits as many cards across as the least width allows, counting no columns", () => {
		const grid = gridOf({ items, layout: "compact", minItemWidth: 320 });
		expect(grid).toContain('class="grid-layout by-width"');
		expect(grid).toContain("--_grid-min:320px");
		expect(grid).not.toContain("--_grid-cols");
	});

	it("stretches the cards to fill the row only when asked", () => {
		expect(gridOf({ items, minItemWidth: 280, stretch: true })).toContain(
			'class="grid-layout by-width stretch"',
		);
		expect(gridOf({ items, minItemWidth: 280 })).not.toContain("stretch");
	});

	it("counts columns when a call sets both, as GridLayout does", () => {
		const both = { items, columns: 2, minItemWidth: 320 } as unknown as HighlightGridProps;
		const grid = gridOf(both);
		expect(grid).toContain('class="grid-layout by-columns"');
		expect(grid).toContain("--_grid-cols:2;--_grid-cols-narrow:1");
		expect(grid).not.toContain("--_grid-min");
	});
});
