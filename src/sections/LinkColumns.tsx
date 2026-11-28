import type { CSSProperties, ReactNode } from "react";
import { newTabProps } from "../lib/newTabProps";
import { useWithBase } from "../routing/BasePathProvider";

/** One link in a column, with a figure set right aligned on its line when it has one. */
export interface LinkColumnLink {
	label: string;
	/**
	 * The row's page. Left out, the row is plain words (its name and its
	 * count) with no link, for a page that does not exist yet.
	 */
	href?: string;
	/**
	 * A figure the row carries, e.g. a city's count of finished jobs. It sits
	 * right aligned on the label's line in tabular numerals, so a column of
	 * counts lines up digit under digit.
	 */
	count?: ReactNode;
	/** Opens in a new tab, except on mailto, tel, and sms links. */
	external?: boolean;
	/** Sets a linked row bold in the primary's words, for the rows that lead somewhere among plain ones. Defaults to false. */
	strong?: boolean;
}

/** `LinkColumns`' row, on its own: every field a column's link takes. */
export type LinkRowProps = LinkColumnLink;

/**
 * One row: its label, and a figure set right aligned on the same line in
 * tabular numerals, so a column of rows lines up digit under digit. A link
 * when it has an `href`; plain words, the label and the figure, when it does
 * not. `LinkColumns` draws its links as these rows, and a `GridLayout` holds
 * them as one aligned grid. It sets no space around itself; the column or
 * the grid it sits in does.
 */
export function LinkRow({ label, href, count, external, strong = false }: LinkRowProps) {
	const withBase = useWithBase();
	const words = (
		<>
			<span className="lc-label">{label}</span>
			{count != null && <span className="lc-count">{count}</span>}
		</>
	);
	if (!href) return <span className="lc-link">{words}</span>;
	return (
		<a
			className={["lc-link", strong && "is-strong"].filter(Boolean).join(" ")}
			href={withBase(href)}
			{...newTabProps(href, external)}
		>
			{words}
		</a>
	);
}

/** The last link under a column's rows, e.g. to every place the column leaves out. */
export interface LinkColumnMore {
	label: string;
	href: string;
	/** Opens in a new tab, except on mailto, tel, and sms links. */
	external?: boolean;
}

/** A column's last link, telling a screen reader when it opens a new tab. */
function MoreLink({ more, newTabLabel }: { more: LinkColumnMore; newTabLabel: string }) {
	const withBase = useWithBase();
	const tab = newTabProps(more.href, more.external);
	return (
		<a className="lc-more" href={withBase(more.href)} {...tab}>
			<span>
				{more.label}
				{tab.target && <span className="visually-hidden">, {newTabLabel}</span>}
			</span>
			<span aria-hidden="true">→</span>
		</a>
	);
}

/** A column: a heading, itself a link when it has an `href`, over its links. */
export interface LinkColumn {
	heading: string;
	href?: string;
	links: LinkColumnLink[];
	/** A last link under the rows, its arrow at the column's right edge. */
	more?: LinkColumnMore;
}

/** What `LinkColumns` takes: the columns and how they are set. */
export interface LinkColumnsProps {
	columns: LinkColumn[];
	/** A hairline under every row, the rows a little taller, for columns read as lists of places. Defaults to false. */
	rules?: boolean;
	/**
	 * The least a column narrows to, in pixels, for this set of columns in
	 * place of `--link-columns-min`: a larger one sets fewer across, and one
	 * to a row on a phone. Left out, the token holds.
	 */
	minColumnWidth?: number;
	/** The words a screen reader hears after a column's `more` link that opens in a new tab. Defaults to "opens in a new tab". */
	newTabLabel?: string;
	className?: string;
}

/**
 * Columns of links under a section's heading, each column a heading over
 * its links, as many across as fit: a site's service areas by region, or a
 * hub page's children. A link can carry a figure on its own line, right
 * aligned, so a list of cities reads with their counts in one column. A
 * row with no `href` is words alone, and a column may close on a last
 * link (`more`) with its arrow at the right edge. `rules` draws a hairline
 * under every row. The least a column narrows to is `--link-columns-min`
 * (170px), so a theme can fit two across a phone, or `minColumnWidth` for
 * one set of columns. A column's heading is a heading by role at level 3
 * (Component Rules 21), so a site's bare heading rules leave it alone.
 */
export function LinkColumns({
	newTabLabel = "opens in a new tab",
	columns,
	rules = false,
	minColumnWidth,
	className,
}: LinkColumnsProps) {
	const withBase = useWithBase();
	const style =
		minColumnWidth != null
			? ({ "--_link-columns-min": `${minColumnWidth}px` } as CSSProperties)
			: undefined;
	return (
		<div
			className={["link-columns", rules && "has-rules", className].filter(Boolean).join(" ")}
			style={style}
		>
			{columns.map((column, place) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: two columns may share a heading, so the place keeps the key unique; columns never reorder
				<div className="lc-col" key={`${place} ${column.heading}`}>
					{/* biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21) */}
					<div className="lc-head" role="heading" aria-level={3}>
						{column.href ? <a href={withBase(column.href)}>{column.heading}</a> : column.heading}
					</div>
					<ul>
						{column.links.map((link, at) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: a column may link one page twice, so the place keeps the key unique; links never reorder
							<li key={`${at} ${link.href ?? ""}`}>
								<LinkRow {...link} />
							</li>
						))}
					</ul>
					{column.more && <MoreLink more={column.more} newTabLabel={newTabLabel} />}
				</div>
			))}
		</div>
	);
}
