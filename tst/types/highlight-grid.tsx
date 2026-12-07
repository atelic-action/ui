import { HighlightGrid } from "../../src/sections";

/*
 * The grid's two forms exclude each other, as `GridLayout`'s do: cards per
 * row counted outright, or as many as fit at a least width. A site's content
 * object, declared without a type, widens `320` to `number` and `false` to
 * `boolean`, and the by width form has to survive that.
 */
const band = { minItemWidth: 320, stretch: false, items: [] };

export const ByWidth = () => <HighlightGrid {...band} layout="compact" />;

export const ByColumns = () => <HighlightGrid items={[]} columns={3} visibleRows={2} />;

// @ts-expect-error a least width and a column count are two answers to one question
export const Both = () => <HighlightGrid items={[]} columns={3} minItemWidth={320} />;

export const ByWidthWithRows = () => (
	// @ts-expect-error a by width grid has no rows to hold back
	<HighlightGrid items={[]} minItemWidth={320} visibleRows={2} />
);
