import type { ReactNode } from "react";
import { GridLayout, HighlightCard, type HighlightCardProps, SectionHeading } from "../primitives";
import type { Surface } from "./siteConfig";

/** One card of a `HighlightGrid`: everything `HighlightCard` takes but its shape, which the grid sets. */
export type HighlightGridItem = Omit<HighlightCardProps, "layout" | "headingLevel"> & {
	/** What tells this card from its neighbors. Defaults to its position and its `href` together. */
	id?: string;
};

interface HighlightGridBase {
	eyebrow?: string;
	/** The band's heading. Left out, the band is the cards alone and each card's title steps up a level. */
	title?: ReactNode;
	/** A line or two under the heading, before the cards. */
	lead?: ReactNode;
	items: HighlightGridItem[];
	/**
	 * The shape every card takes: `stacked` (the default) a picture over its
	 * text, `wide` a picture beside its text, `compact` a small square beside it.
	 */
	layout?: "stacked" | "wide" | "compact";
	/**
	 * The heading level of each card's title. Defaults to 3 under the band's
	 * own heading and 2 without one; a band with no heading that sits under
	 * another band's heading says its level here.
	 */
	cardHeadingLevel?: 2 | 3 | 4;
	/** The list's accessible name, when the band has no heading to name it. */
	ariaLabel?: string;
	/**
	 * Loads the first card's picture at once and at high fetch priority, for
	 * a grid that opens its page, where that picture is the largest thing a
	 * phone paints first. Only the first card: the rest of the row and the
	 * list wait until they near the screen. Defaults to false, right for a
	 * band lower on a page.
	 */
	leadPriority?: boolean;
	/** The band's background, so adjacent sections never wear the same one. Defaults to the page surface. */
	surface?: Surface;
	id?: string;
	className?: string;
}

/** Cards per row counted outright, the grid's form when `minItemWidth` is left out. */
export interface HighlightGridByColumns extends HighlightGridBase {
	/** Cards per row from 700px up. Defaults to 3, or 1 for wide cards. */
	columns?: 1 | 2 | 3 | 4;
	/** Cards per row below 700px. Defaults to 1. */
	narrowColumns?: 1 | 2;
	/** Rows a closed grid shows; the rest wait behind a button. Left out, every card shows. */
	visibleRows?: number;
	/** The button's words while cards wait. Defaults to "Show all". */
	showAllLabel?: string;
	/** The button's words while every card shows. Defaults to "Show fewer". */
	showFewerLabel?: string;
	minItemWidth?: never;
	stretch?: never;
}

/**
 * Cards per row by width: as many as fit at a least width, one to a row
 * when the row is narrower than that. The two forms exclude each other as
 * they do in `GridLayout`: the types refuse `minItemWidth` beside any of the
 * counted props, and a call that sets `columns` anyway (from an untyped
 * content object) gets counted columns, since `GridLayout` decides by
 * `columns` first.
 */
export interface HighlightGridByWidth extends HighlightGridBase {
	/** The least width of a card in pixels; the row holds as many as fit, and a phone one. */
	minItemWidth: number;
	/** Cards stretch to fill the row when fewer than fit; by default the empty places stay. Defaults to false. */
	stretch?: boolean;
	columns?: never;
	narrowColumns?: never;
	visibleRows?: never;
	showAllLabel?: never;
	showFewerLabel?: never;
}

/** What `HighlightGrid` takes: the band, and its cards per row counted outright or by width. */
export type HighlightGridProps = HighlightGridByColumns | HighlightGridByWidth;

/**
 * A band of highlight cards under an optional heading: a few things lifted
 * out side by side, such as related pages, recent posts, or the services
 * under one. Every card takes one shape, the grid's `layout`, so a row never
 * mixes shapes. Cards per row are counted (`columns`), or as many as fit at
 * a least width (`minItemWidth`), which keeps a compact card's words from
 * narrowing to a sliver. A counted grid can hold itself to a few rows behind
 * a button.
 */
export function HighlightGrid({
	eyebrow,
	title,
	lead,
	items,
	layout = "stacked",
	columns,
	narrowColumns = 1,
	visibleRows,
	showAllLabel,
	showFewerLabel,
	minItemWidth,
	stretch,
	cardHeadingLevel,
	ariaLabel,
	leadPriority = false,
	surface = "default",
	id,
	className,
}: HighlightGridProps) {
	const classes = ["section", "highlight-grid", surface === "alt" && "surface-alt", className]
		.filter(Boolean)
		.join(" ");
	const cards = items.map(({ id: itemId, ...card }, at) => (
		<HighlightCard
			key={itemId ?? `${at}-${card.href ?? ""}`}
			{...card}
			priority={card.priority ?? (leadPriority && at === 0)}
			layout={layout}
			headingLevel={cardHeadingLevel ?? (title ? 3 : 2)}
		/>
	));
	return (
		<section className={classes} id={id}>
			<div className="wrap">
				{title ? <SectionHeading eyebrow={eyebrow} title={title} lead={lead} /> : null}
				{columns == null && minItemWidth != null ? (
					<GridLayout minItemWidth={minItemWidth} stretch={stretch} ariaLabel={ariaLabel}>
						{cards}
					</GridLayout>
				) : (
					<GridLayout
						columns={columns ?? (layout === "wide" ? 1 : 3)}
						narrowColumns={narrowColumns}
						visibleRows={visibleRows}
						showAllLabel={showAllLabel}
						showFewerLabel={showFewerLabel}
						ariaLabel={ariaLabel}
					>
						{cards}
					</GridLayout>
				)}
			</div>
		</section>
	);
}
