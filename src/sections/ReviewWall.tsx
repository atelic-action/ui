import { ArrowUpRight } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { newTabProps } from "../lib/newTabProps";
import { SectionHeading } from "../primitives";
import { Button } from "../primitives/Button";
import { StarRow } from "../primitives/StarRow";
import type { Surface } from "./siteConfig";

export interface ReviewItem {
	/** The review text, verbatim. Rendered inside typographic quote marks. */
	quote: string;
	/** Attribution, exactly as the source attributes it (e.g. "Greg T."). */
	by: string;
	/** Optional context line under the name: a source, a service, a city. */
	detail?: string;
	/**
	 * Star count, 1 to 5. Render stars only when the source shows them —
	 * never invent a rating the reviewer didn't give.
	 */
	rating?: number;
	/**
	 * Review date as the source gives it. An ISO date (`2026-04-24`) sorts
	 * correctly and renders as-is; any other string renders but sorts
	 * lexically, so prefer ISO.
	 */
	date?: string;
	/** Permalink to the review at its source; turns the date into a link. */
	sourceURL?: string;
	/** Short labels (service, program, location) that drive the filter. */
	tags?: string[];
}

export interface ReviewWallProps {
	items: ReviewItem[];
	/** Optional header block above the grid. */
	eyebrow?: string;
	title?: ReactNode;
	lead?: ReactNode;
	/**
	 * Tag filter dropdown. Defaults to on whenever the data carries tags —
	 * pass `false` to suppress it; `true` is a no-op without tags.
	 */
	filterable?: boolean;
	/**
	 * Newest / oldest sort dropdown. Defaults to on whenever the data
	 * carries dates.
	 */
	sortable?: boolean;
	/** Label for the "no filter" option, e.g. "All services". */
	allTagsLabel?: string;
	/**
	 * Character budget above which a quote visually clamps behind a
	 * "Read more" toggle. The full text always ships in the static HTML
	 * (the clamp is CSS-only), so crawlers read every word.
	 */
	clampAt?: number;
	/**
	 * Draws the wall's own section band, the way the other sections do: a
	 * `<section class="section">` with the page's `.wrap` inside it. Left
	 * out, the wall draws no band and sits in whatever section the page
	 * wraps it in, as it always has. Defaults to false.
	 */
	band?: boolean;
	/**
	 * The band's background, as on every other section: `surface-alt` on
	 * the band for `"alt"`. It has no effect without `band`, since the wall
	 * then has no band to color. Defaults to `"default"`.
	 */
	surface?: Surface;
	/**
	 * Shows the wall this many rows at a time, behind a Load more button
	 * under the grid (10.12.0). The first view is `rows` full rows at
	 * whatever width the wall is drawn: three cards across on a desktop, two
	 * on a tablet, so `rows={3}` shows nine and six. Each press shows as many
	 * rows again, and once every review is out the button goes. A phone,
	 * one card to a row, counts by `phoneRows` instead. Every card still
	 * ships in the prerendered HTML. Defaults to none, and 0 is the same:
	 * every review shows at once and there is no button.
	 */
	rows?: number;
	/**
	 * The rows a phone shows at a time with `rows` set, where the wall is one
	 * card across. Defaults to three times `rows`, the same number of cards
	 * as a desktop's first view, since `rows` single cards is too few to be
	 * worth a press. It has no effect without `rows`.
	 */
	phoneRows?: number;
	/** The Load more button's words. Defaults to "Load more reviews". */
	moreLabel?: string;
	/**
	 * What a screen reader hears after a press, given how many reviews now
	 * show and how many the wall holds under its filter. Defaults to
	 * "Showing 18 of 42 reviews".
	 */
	shownLabel?: (shown: number, total: number) => string;
	/** The outermost element's id: the band's with `band`, the wall's otherwise. Defaults to none. */
	id?: string;
	/** Added to the outermost element: the band with `band`, the wall otherwise. Defaults to none. */
	className?: string;
}

function initials(by: string): string {
	return by
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word[0] ?? "")
		.join("")
		.toUpperCase();
}

/**
 * The columns the wall's grid draws at each width (sections.css): one card
 * across under 680, two to 1019, three from 1020. The rows of a paged wall
 * are counted against each, so the last row shown is full at every width.
 */
const COLUMNS = [1, 2, 3] as const;
type Columns = (typeof COLUMNS)[number];

/** How many cards the wall shows now: the ones its sheet has not taken out of the page. */
function cardsShown(grid: HTMLElement): number {
	return Array.from(grid.children).filter((card) => getComputedStyle(card).display !== "none")
		.length;
}

function ReviewCard({
	item,
	clampAt,
	held,
}: {
	item: ReviewItem;
	clampAt: number;
	/** The column counts at which the card waits behind Load more; null when the wall is not paged. */
	held: Columns[] | null;
}) {
	const clampable = item.quote.length > clampAt;
	const [expanded, setExpanded] = useState(false);
	return (
		<figure
			className={["rw-card", ...(held ?? []).map((columns) => `rw-held-${columns}`)].join(" ")}
			// A paged wall moves focus to the first card a press shows.
			tabIndex={held ? -1 : undefined}
		>
			{(item.rating != null || item.date) && (
				<div className="rw-top">
					{item.rating != null && <StarRow rating={item.rating} />}
					{item.date &&
						(item.sourceURL ? (
							<a
								className="rw-date"
								href={item.sourceURL}
								{...newTabProps(item.sourceURL, true)}
								aria-label={`Read the ${item.date} review from ${item.by} at its source`}
							>
								{item.date}
								<ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
							</a>
						) : (
							<span className="rw-date">{item.date}</span>
						))}
				</div>
			)}
			<blockquote
				className={["rw-quote", clampable && !expanded && "clamped"].filter(Boolean).join(" ")}
			>
				“{item.quote}”
			</blockquote>
			{clampable && (
				<button
					type="button"
					className="rw-more"
					aria-expanded={expanded}
					onClick={() => setExpanded((open) => !open)}
				>
					{expanded ? "Show less" : "Read more"}
				</button>
			)}
			{item.tags && item.tags.length > 0 && (
				<div className="rw-tags">
					{item.tags.map((tag) => (
						<span className="rw-tag" key={tag}>
							{tag}
						</span>
					))}
				</div>
			)}
			<figcaption className="rw-who">
				<span className="rw-avatar" aria-hidden="true">
					{initials(item.by)}
				</span>
				<span className="rw-name-block">
					<span className="rw-name">{item.by}</span>
					{item.detail && <span className="rw-detail">{item.detail}</span>}
				</span>
			</figcaption>
		</figure>
	);
}

/**
 * The reviews-page organism: an optional header block, optional tag and
 * sort controls, and a responsive grid of uniform review cards. Each card
 * carries an optional star row, an optional date that links out to the
 * review at its source, a CSS-clamped quote behind a per-card "Read more"
 * toggle, optional tag chips, and an initials-avatar attribution line
 * pinned to the card floor.
 *
 * Everything above the grid is optional, so the bare `<ReviewWall items />`
 * form still renders a plain wall under a page's own SectionHeading. The
 * controls appear only when the data can drive them (tags for the filter,
 * dates for the sort), and the unfiltered state is what prerenders, so
 * every quote ships in the static HTML.
 *
 * By default the wall draws no band of its own, so a page sets it inside
 * its own section. Given `band`, it draws its own section band on its `surface`
 * background, like the other sections, for a page assembled from sections
 * alone.
 *
 * Given `rows`, the wall shows that many full rows and a Load more button
 * under them, each press showing as many rows again (10.12.0). Which cards
 * wait is drawn by the sheet, never by measuring: every card is in the
 * HTML, and each one past the first view at a column count carries a class
 * the sheet hides at the widths drawing that many columns, out of the page,
 * the accessibility tree, and the tab order alike. So the prerendered page
 * already shows the right first view at every width, and nothing moves when
 * the page wakes. The hiding and the button both sit behind the
 * `scripting` media feature, so a reader with JavaScript off, or a browser
 * too old to know the feature, gets the whole wall and no button. A press
 * moves focus to the first card it showed and says in a polite live region
 * how many now show; changing the filter or the sort starts the new result
 * at its first view again, and a result that fits in it gets no button.
 */
export function ReviewWall({
	items,
	eyebrow,
	title,
	lead,
	filterable,
	sortable,
	allTagsLabel = "All tags",
	clampAt = 220,
	band = false,
	surface = "default",
	rows,
	phoneRows,
	moreLabel = "Load more reviews",
	shownLabel = (shown, total) => `Showing ${shown} of ${total} reviews`,
	id,
	className,
}: ReviewWallProps) {
	const tags = useMemo(() => {
		const seen = new Set<string>();
		for (const item of items) for (const tag of item.tags ?? []) seen.add(tag);
		return [...seen].sort((a, b) => a.localeCompare(b));
	}, [items]);
	const hasDates = useMemo(() => items.some((item) => item.date), [items]);

	const showFilter = (filterable ?? true) && tags.length > 0;
	const showSort = (sortable ?? true) && hasDates;

	const [tag, setTag] = useState("");
	const [order, setOrder] = useState<"newest" | "oldest">("newest");
	// How many first views a paged wall shows: one, and one more per press.
	const [views, setViews] = useState(1);
	const [announcement, setAnnouncement] = useState("");
	const gridRef = useRef<HTMLDivElement>(null);
	// The cards shown before a press, until the effect after it moves focus.
	const shownBefore = useRef<number | null>(null);

	const shown = useMemo(() => {
		const kept = tag ? items.filter((item) => item.tags?.includes(tag)) : [...items];
		if (!showSort) return kept;
		return kept.sort((a, b) => {
			const left = a.date ?? "";
			const right = b.date ?? "";
			if (left === right) return 0;
			return order === "newest" ? right.localeCompare(left) : left.localeCompare(right);
		});
	}, [items, tag, order, showSort]);

	// The cards one view shows at each column count, or null for a wall that
	// shows everything. A row is `rows` cards wide only at its own columns.
	const paged = rows != null && rows > 0;
	const perView: Record<Columns, number> | null = paged
		? { 1: phoneRows != null && phoneRows > 0 ? phoneRows : rows * 3, 2: rows * 2, 3: rows * 3 }
		: null;
	const limit = (columns: Columns) =>
		perView ? perView[columns] * views : Number.POSITIVE_INFINITY;
	// The column counts at which everything already shows, so the button hides there.
	const done = COLUMNS.filter((columns) => shown.length <= limit(columns));

	/** Starts the wall over at its first view, as a new filter or sort does. */
	function restart() {
		setViews(1);
		setAnnouncement("");
	}

	function loadMore() {
		shownBefore.current = gridRef.current ? cardsShown(gridRef.current) : null;
		setViews((was) => was + 1);
	}

	// After a press: focus the first card it showed, and say how many show now.
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs after each press, which changes `views`.
	useEffect(() => {
		const before = shownBefore.current;
		const grid = gridRef.current;
		if (before == null || !grid) return;
		shownBefore.current = null;
		setAnnouncement(shownLabel(cardsShown(grid), grid.children.length));
		(grid.children[before] as HTMLElement | undefined)?.focus();
	}, [views]);

	const wall = (
		<div
			className={["review-wall-block", !band && className].filter(Boolean).join(" ")}
			id={band ? undefined : id}
		>
			{(eyebrow || title) && <SectionHeading eyebrow={eyebrow} title={title ?? ""} lead={lead} />}

			{(showFilter || showSort) && (
				<div className="rw-controls">
					{showFilter && (
						<label className="rw-select">
							<span className="rw-select-label visually-hidden">Filter reviews by tag</span>
							<select
								value={tag}
								onChange={(event) => {
									setTag(event.target.value);
									restart();
								}}
							>
								<option value="">{allTagsLabel}</option>
								{tags.map((option) => (
									<option key={option} value={option}>
										{option}
									</option>
								))}
							</select>
						</label>
					)}
					{showSort && (
						<label className="rw-select rw-select-end">
							<span className="rw-select-label visually-hidden">Sort reviews by date</span>
							<select
								value={order}
								onChange={(event) => {
									setOrder(event.target.value as "newest" | "oldest");
									restart();
								}}
							>
								<option value="newest">Newest</option>
								<option value="oldest">Oldest</option>
							</select>
						</label>
					)}
				</div>
			)}

			<div className="review-wall" ref={gridRef}>
				{shown.map((item, index) => (
					<ReviewCard
						key={item.by + item.quote.slice(0, 24)}
						item={item}
						clampAt={clampAt}
						held={paged ? COLUMNS.filter((columns) => index >= limit(columns)) : null}
					/>
				))}
			</div>

			{paged && done.length < COLUMNS.length && (
				<div className={["rw-load", ...done.map((columns) => `rw-done-${columns}`)].join(" ")}>
					<Button variant="ghost" onClick={loadMore}>
						{moreLabel}
					</Button>
				</div>
			)}
			{paged && (
				<div className="visually-hidden" aria-live="polite">
					{announcement}
				</div>
			)}
		</div>
	);

	if (!band) return wall;
	return (
		<section
			className={["section", surface === "alt" && "surface-alt", className]
				.filter(Boolean)
				.join(" ")}
			id={id}
		>
			<div className="wrap">{wall}</div>
		</section>
	);
}
