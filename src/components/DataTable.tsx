import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Fragment, isValidElement, type ReactNode, useId, useMemo, useState } from "react";
import { newTabProps } from "../lib/newTabProps";
import { useScrollsSideways } from "../lib/useScrollsSideways";
import { Hint } from "./Hint";

export type SortDirection = "asc" | "desc";

export interface DataTableColumn {
	label: string;
	align?: "left" | "center" | "right";
	/**
	 * Lets a reader sort by this column. Needs every cell in it to carry a
	 * sort value, or to be a plain string or number.
	 */
	sortable?: boolean;
	/** The direction a first click sorts in; numbers usually read best largest first. */
	firstSort?: SortDirection;
	/** The column hugs its content (a swatch, a mark) instead of sharing the width. */
	fit?: boolean;
	/**
	 * The column holds the figure the table is about: its cells are set heavier
	 * and a size up, so the eye lands there first. Meant for a figure column,
	 * one a table at most; the first column, the row's name, is not drawn
	 * heavier. Off by default.
	 */
	emphasis?: boolean;
	/**
	 * Where the measure is defined, e.g. a glossary page: the heading's label
	 * links there and opens it in a new tab, which a screen reader is told
	 * (`newTabLabel`). A mailto or tel address opens in place. Ignored on a
	 * sortable column, whose label is its sort button. None by default.
	 */
	href?: string;
	/**
	 * The heading spelled out, for an abbreviation such as MoM: the label is
	 * drawn as an abbreviation that shows these words on hover. None by
	 * default.
	 */
	title?: string;
	/** A short explainer behind an info icon beside the heading, for a measure a reader may not know. */
	hint?: ReactNode;
	/** What a screen reader calls the hint's button; defaults to "About" and the label. */
	hintLabel?: string;
	/** What a screen reader hears for an empty cell in this column; defaults to "None". */
	emptyLabel?: string;
}

/** A cell whose display is not what it sorts by, e.g. an icon over a number. */
export interface DataTableValueCell {
	display: ReactNode;
	sort: number | string;
}

/**
 * A cell is a node, or a value cell. `null` or `undefined`, or a cell left
 * out, is an empty cell: it draws a short gray rule and sorts last either way.
 * A string is always content, a typed dash included, since a dash can mean
 * "unchanged".
 */
export type DataTableCell = ReactNode | DataTableValueCell;

export interface DataTableRow {
	/** One cell per column; the first names the row. */
	cells: DataTableCell[];
	/** How the row reads, e.g. "bad"; set as data-tone for the site to color. */
	tone?: string;
}

export interface DataTableProps {
	columns: DataTableColumn[];
	rows: DataTableRow[];
	/**
	 * The row that sums the rest, drawn last in the table's foot and set apart
	 * from the rows above it. A sort never moves it, and a numbered table gives
	 * it no number. None by default.
	 */
	total?: DataTableRow;
	/** The sort the table opens in. As listed by default. */
	defaultSort?: { column: number; direction: SortDirection };
	/** The label on the phone's sort control. Defaults to "Sort by". */
	sortLabel?: string;
	/** Every other row on a tinted ground, so a wide table reads across. On by default. */
	striped?: boolean;
	/**
	 * Numbers the rows, 1 first, in the order they are drawn: for a ranked list
	 * (the top pages, the top searches). The number leads the row's name. Off by
	 * default; a numbered table should not also be sortable, since a sort would
	 * renumber it.
	 */
	numbered?: boolean;
	/**
	 * Gives every figure column the same width, for a table whose columns are
	 * like measures read across (visits, forms, calls, a rate). The first
	 * column, the row's name, takes 22% of the width (`--data-table-name-width`),
	 * and a column marked to fit takes 8% (`--data-table-fit-width`). The table
	 * fills its box and does not scroll sideways, so use it for a few columns.
	 * Off by default.
	 */
	evenColumns?: boolean;
	/**
	 * Sets every row's cells against their top edge rather than their middle,
	 * so cells that run to more than one line read across from their first
	 * line. Off by default.
	 */
	topAligned?: boolean;
	/**
	 * The words a screen reader hears after a heading's label when it links
	 * in a new tab (a column's `href`). Defaults to "opens in a new tab".
	 */
	newTabLabel?: string;
	/**
	 * What a screen reader calls the table's box while the table is wider
	 * than the page and scrolls inside it; defaults to "Table". Name what the
	 * table holds ("Searches by month").
	 */
	ariaLabel?: string;
	className?: string;
}

function isValueCell(cell: DataTableCell): cell is DataTableValueCell {
	return typeof cell === "object" && cell !== null && "sort" in cell && "display" in cell;
}

/**
 * The cell's content is one element and nothing beside it: no words, no
 * second node. A fragment may hold several, so it is never one.
 */
function isOneElement(body: ReactNode): boolean {
	return isValidElement(body) && body.type !== Fragment;
}

/** No value to show. The first cell names the row, so it is never empty. */
function isEmpty(cell: DataTableCell, column: number): boolean {
	return column !== 0 && (cell === null || cell === undefined);
}

function sortValue(cell: DataTableCell): number | string {
	if (isValueCell(cell)) return cell.sort;
	if (typeof cell === "number") return cell;
	if (typeof cell === "string") {
		const number = Number(cell.replace(/[$,%\s]/g, ""));
		return cell.trim() !== "" && Number.isFinite(number) ? number : cell.toLowerCase();
	}
	return "";
}

function compare(a: number | string, b: number | string): number {
	if (typeof a === "number" && typeof b === "number") return a - b;
	return String(a).localeCompare(String(b), "en", { numeric: true });
}

/**
 * A table whose first column names each row. A reader sorts it by any
 * sortable column: a click on the heading on a wide screen, a dropdown on a
 * phone, where each row stacks and every fact wears its column's label so
 * nothing scrolls sideways. Stacked, a label keeps its words whole, breaking
 * inside one only when the label alone is wider than the row. A fact takes
 * the rest of its label's line and wraps between its own words beside it,
 * its parts (an icon and a figure, a figure and its unit) held together as
 * one run of words; it drops under its label only when its longest word
 * cannot fit beside it, and breaks inside a word only when that word is
 * wider than a line. It renders sorted by `defaultSort` on the server and
 * sorts in place once the page is live.
 *
 * Stacked, a label sits level with the first line of its value, whatever
 * the value is. A value that is one element (a `Delta`, a `Rank`, an icon
 * with words only a screen reader hears) is set as a box of its own, at
 * least a line tall and centered on that line, so an icon that leads it sits
 * level with the label rather than on the line's baseline; its box wears
 * `is-single`.
 *
 * Each figure cell holds its content in one `.data-table-value` box inside
 * the `td`. On a wide screen and in print the box is a plain block filling
 * its cell, so a cell lays out as if its content sat in the `td` directly;
 * a site rule written against the `td`'s own children meets the box
 * instead. The first column's `th`, the row's name, has no box.
 *
 * A formatted number in a string (`"$12,047"`, `"0.24%"`) sorts as a number.
 * A column's hint sits after its label, or before it when the column is
 * right aligned; on a phone the heading row is hidden, so the hint is too.
 * An empty cell's rule is the `.data-table-empty` class, which a document may
 * wear for its own neutral mark, so every empty cell reads the same.
 *
 * A `total` row sits in the table's foot, under every row whatever the sort,
 * on a phone as a stacked row of its own set apart by a rule and a tint. A
 * numbered table leads each row's name with its place in the order drawn,
 * and on a wide screen the total's name lines up with theirs; stacked, the
 * total's name sits inside its tinted row.
 */
export function DataTable({
	columns,
	rows,
	total,
	defaultSort,
	sortLabel = "Sort by",
	striped = true,
	numbered = false,
	evenColumns = false,
	topAligned = false,
	newTabLabel = "opens in a new tab",
	ariaLabel = "Table",
	className,
}: DataTableProps) {
	const [sort, setSort] = useState(defaultSort ?? null);
	const scrolls = useScrollsSideways();
	const selectId = useId();
	const anySortable = columns.some((column) => column.sortable);

	const sorted = useMemo(() => {
		// Each row keeps its place in the source, which is its key: a sort moves
		// a row's elements rather than rewriting every row in place.
		const indexed = rows.map((row, index) => ({ row, index }));
		if (!sort) return indexed;
		const direction = sort.direction === "asc" ? 1 : -1;
		return indexed.sort((a, b) => {
			const cellA = a.row.cells[sort.column];
			const cellB = b.row.cells[sort.column];
			// An empty cell sorts last whichever way the column runs.
			const emptyA = isEmpty(cellA, sort.column);
			const emptyB = isEmpty(cellB, sort.column);
			if (emptyA || emptyB) return emptyA === emptyB ? a.index - b.index : emptyA ? 1 : -1;
			const order = compare(sortValue(cellA), sortValue(cellB));
			return order === 0 ? a.index - b.index : order * direction;
		});
	}, [rows, sort]);

	const sortBy = (column: number) => {
		setSort((current) => {
			if (current && current.column === column) {
				return { column, direction: current.direction === "asc" ? "desc" : "asc" };
			}
			return { column, direction: columns[column]?.firstSort ?? "asc" };
		});
	};

	// One cell per column at least, so a cell left out draws as empty. A rank
	// of "" keeps a numbered table's name column lined up with no number shown.
	const renderCells = (row: DataTableRow, rank: number | "" | null) =>
		Array.from({ length: Math.max(columns.length, row.cells.length) }, (_, c) => {
			const cell = row.cells[c];
			const body = isEmpty(cell, c) ? (
				<>
					<span className="data-table-empty" aria-hidden="true" />
					<span className="data-table-empty-label visually-hidden">
						{columns[c]?.emptyLabel ?? "None"}
					</span>
				</>
			) : isValueCell(cell) ? (
				cell.display
			) : (
				cell
			);
			const shape = {
				"data-align": columns[c]?.align ?? "left",
				"data-fit": columns[c]?.fit || undefined,
				"data-emphasis": columns[c]?.emphasis || undefined,
			};
			return c === 0 ? (
				// biome-ignore lint/suspicious/noArrayIndexKey: cells sit in column order
				<th scope="row" key={c} {...shape}>
					{rank !== null ? (
						<span className="data-table-ranked">
							<span className="data-table-num">{rank}</span>
							<span className="data-table-ranked-body">{body}</span>
						</span>
					) : (
						body
					)}
				</th>
			) : (
				// biome-ignore lint/suspicious/noArrayIndexKey: cells sit in column order
				<td key={c} {...shape} data-label={columns[c]?.label}>
					{/* One box for the cell's content, so a stacked cell is two pieces,
					    its label and its value, however many nodes the value holds. A
					    value that is one element is marked, so the stacked cell can
					    set that element as a box of its own (components.css). */}
					<div className={isOneElement(body) ? "data-table-value is-single" : "data-table-value"}>
						{body}
					</div>
				</td>
			);
		});

	return (
		<div
			className={[
				"data-table",
				striped && "is-striped",
				evenColumns && "is-even",
				topAligned && "is-top",
				className,
			]
				.filter(Boolean)
				.join(" ")}
		>
			{anySortable && (
				<div className="data-table-sort">
					<label htmlFor={selectId}>{sortLabel}</label>
					<select
						id={selectId}
						value={sort ? `${sort.column}:${sort.direction}` : ""}
						onChange={(event) => {
							const [column, direction] = event.target.value.split(":");
							if (column === undefined || column === "") return;
							setSort({ column: Number(column), direction: direction as SortDirection });
						}}
					>
						{!sort && <option value="">As listed</option>}
						{columns.flatMap((column, index) =>
							column.sortable
								? (["desc", "asc"] as const).map((direction) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: columns are fixed, and the index is the option's value
										<option key={`${index}:${direction}`} value={`${index}:${direction}`}>
											{`${column.label}, ${direction === "desc" ? "high to low" : "low to high"}`}
										</option>
									))
								: [],
						)}
					</select>
				</div>
			)}
			<div
				ref={scrolls.ref}
				className="data-table-scroll"
				{...(scrolls.active ? { tabIndex: 0, role: "region", "aria-label": ariaLabel } : {})}
			>
				<table>
					<thead>
						<tr>
							{columns.map((column, index) => {
								const active = sort?.column === index;
								const Icon = !active
									? ArrowUpDown
									: sort?.direction === "asc"
										? ArrowUp
										: ArrowDown;
								// The explainer's icon sits after the label, or before it when the
								// column is right aligned, so the icon stays on the inside edge.
								const before = column.align === "right";
								const hint = column.hint ? (
									<Hint
										label={column.hintLabel ?? `About ${column.label}`}
										side={before ? "before" : "after"}
									>
										{column.hint}
									</Hint>
								) : null;
								// A link opens in a new tab only through newTabProps (Component Rule 12).
								const link =
									column.href && !column.sortable ? newTabProps(column.href, true) : null;
								const label = column.title ? (
									<abbr title={column.title}>{column.label}</abbr>
								) : (
									column.label
								);
								const head = {
									"data-align": column.align ?? "left",
									"data-fit": column.fit || undefined,
									"data-emphasis": column.emphasis || undefined,
									// A hint's button or a link's new tab words sit in the heading; the
									// heading is still named by its label alone.
									"aria-label":
										(column.hint || link?.target) && column.label ? column.label : undefined,
									"aria-sort": column.sortable
										? active
											? sort?.direction === "asc"
												? ("ascending" as const)
												: ("descending" as const)
											: ("none" as const)
										: undefined,
								};
								return (
									// biome-ignore lint/suspicious/noArrayIndexKey: columns sit in order, and two may share a blank label
									<th scope="col" key={index} {...head}>
										{before && hint}
										{column.sortable ? (
											<button
												type="button"
												onClick={() => sortBy(index)}
												data-active={active || undefined}
											>
												{label}
												<Icon size={12} aria-hidden="true" />
											</button>
										) : column.href ? (
											<a
												href={column.href}
												{...(link ?? {})}
												aria-label={link?.target ? `${column.label}, ${newTabLabel}` : undefined}
											>
												{label}
											</a>
										) : (
											label
										)}
										{!before && hint}
									</th>
								);
							})}
						</tr>
					</thead>
					<tbody>
						{sorted.map(({ row, index }, position) => (
							<tr key={index} data-tone={row.tone}>
								{renderCells(row, numbered ? position + 1 : null)}
							</tr>
						))}
					</tbody>
					{total && (
						<tfoot>
							<tr className="data-table-total" data-tone={total.tone}>
								{renderCells(total, numbered ? "" : null)}
							</tr>
						</tfoot>
					)}
				</table>
			</div>
		</div>
	);
}
