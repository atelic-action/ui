import type { ReactNode } from "react";
import { GridLayout, HighlightCard, type HighlightCardProps, SectionHeading } from "../primitives";
import type { Surface } from "./siteConfig";

/** One card of a `HighlightGrid`: everything `HighlightCard` takes but its shape, which the grid sets. */
export type HighlightGridItem = Omit<HighlightCardProps, "layout" | "headingLevel"> & {
	/** What tells this card from its neighbors when two share a title. Defaults to its `href`, then its position. */
	id?: string;
};

export interface HighlightGridProps {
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
	/**
	 * The heading level of each card's title. Defaults to 3 under the band's
	 * own heading and 2 without one; a band with no heading that sits under
	 * another band's heading says its level here.
	 */
	cardHeadingLevel?: 2 | 3 | 4;
	/** The list's accessible name, when the band has no heading to name it. */
	ariaLabel?: string;
	/** The band's background, so adjacent sections never wear the same one. Defaults to the page surface. */
	surface?: Surface;
	id?: string;
	className?: string;
}

/**
 * A band of highlight cards under an optional heading: a few things lifted
 * out side by side, such as related pages, recent posts, or the services
 * under one. Every card takes one shape, the grid's `layout`, so a row never
 * mixes shapes. A long grid can hold itself to a few rows behind a button.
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
	cardHeadingLevel,
	ariaLabel,
	surface = "default",
	id,
	className,
}: HighlightGridProps) {
	const classes = ["section", "highlight-grid", surface === "alt" && "surface-alt", className]
		.filter(Boolean)
		.join(" ");
	return (
		<section className={classes} id={id}>
			<div className="wrap">
				{title ? <SectionHeading eyebrow={eyebrow} title={title} lead={lead} /> : null}
				<GridLayout
					columns={columns ?? (layout === "wide" ? 1 : 3)}
					narrowColumns={narrowColumns}
					visibleRows={visibleRows}
					showAllLabel={showAllLabel}
					showFewerLabel={showFewerLabel}
					ariaLabel={ariaLabel}
				>
					{items.map(({ id: itemId, ...card }, at) => (
						<HighlightCard
							key={itemId ?? card.href ?? at}
							{...card}
							layout={layout}
							headingLevel={cardHeadingLevel ?? (title ? 3 : 2)}
						/>
					))}
				</GridLayout>
			</div>
		</section>
	);
}
