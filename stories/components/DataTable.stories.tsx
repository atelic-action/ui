import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUp, CircleCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import {
	DataTable,
	type DataTableColumn,
	type DataTableRow,
	Delta,
	Rank,
	StarRating,
} from "../../src/components";
import { longURL, queryColumns, queryRows } from "../fixtures/primitives";
import { inWrap } from "../primitives/support";
import {
	brokenWords,
	expectNoSidewaysScroll,
	lines,
	textLeft,
	textRects,
	textTop,
} from "../support/geometry";
import { pin } from "../support/viewports";

/** The body's rows, by role: every row that a row header names (the heading row has none). */
function bodyRows(canvasElement: HTMLElement) {
	return within(canvasElement)
		.getAllByRole("row")
		.filter((row) => within(row).queryByRole("rowheader"));
}

/** The row names down the first column, top to bottom, as a reader sees them. */
function order(canvasElement: HTMLElement) {
	return bodyRows(canvasElement).map((row) => within(row).getByRole("rowheader").textContent);
}

/**
 * Compares rows across several facts, sortable, when a list is too wide for
 * cards. A table whose first column names each row, sortable by a heading on a
 * wide screen and by a dropdown on a phone, where each row stacks and every
 * fact wears its column's label.
 */
const meta = {
	title: "Components/DataTable",
	component: DataTable,
	decorators: [inWrap],
	args: { columns: queryColumns, rows: queryRows },
	globals: pin("desktop"),
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As listed: the sortable headings say they are unsorted, and each row is named by its first cell. */
export const AsListed: Story = {
	play: async ({ canvas, canvasElement }) => {
		const place = canvas.getByRole("columnheader", { name: "Map place" });
		await expect(place).toHaveAttribute("aria-sort", "none");
		await expect(canvas.getByRole("columnheader", { name: "Search" })).not.toHaveAttribute(
			"aria-sort",
		);
		await expect(order(canvasElement)).toEqual([
			"sourdough near me",
			"bakery open sunday",
			"birthday cake fairhaven",
			"rye bread",
			"croissant",
		]);
	},
};

/**
 * A click on a heading sorts by it in the column's first direction, a second
 * click reverses it, and `aria-sort` follows. An empty cell sorts last both
 * ways, and a value cell sorts by its value, not its words.
 */
export const SortsByHeading: Story = {
	play: async ({ canvas, canvasElement, userEvent, step }) => {
		const place = canvas.getByRole("columnheader", { name: "Map place" });
		const searches = canvas.getByRole("columnheader", { name: "Monthly searches" });
		await step("the first click sorts low to high, the column's first direction", async () => {
			await userEvent.click(within(place).getByRole("button", { name: "Map place" }));
			await expect(place).toHaveAttribute("aria-sort", "ascending");
			await expect(order(canvasElement)).toEqual([
				"bakery open sunday",
				"croissant",
				"sourdough near me",
				"birthday cake fairhaven",
				"rye bread",
			]);
		});
		await step("a second click reverses it", async () => {
			await userEvent.click(within(place).getByRole("button", { name: "Map place" }));
			await expect(place).toHaveAttribute("aria-sort", "descending");
			await expect(order(canvasElement)[0]).toBe("rye bread");
		});
		await step("a formatted number sorts as a number, largest first", async () => {
			await userEvent.click(within(searches).getByRole("button", { name: "Monthly searches" }));
			await expect(searches).toHaveAttribute("aria-sort", "descending");
			await expect(place).toHaveAttribute("aria-sort", "none");
			await expect(order(canvasElement)).toEqual([
				"croissant",
				"sourdough near me",
				"bakery open sunday",
				"birthday cake fairhaven",
				"rye bread",
			]);
		});
	},
};

/** The keyboard sorts too: the heading's button takes Enter. */
export const SortsByKeyboard: Story = {
	play: async ({ canvas, canvasElement, userEvent }) => {
		within(canvas.getByRole("columnheader", { name: "Monthly searches" }))
			.getByRole("button")
			.focus();
		await userEvent.keyboard("{Enter}");
		await expect(order(canvasElement)[0]).toBe("croissant");
	},
};

/** Opens sorted by `defaultSort`. */
export const DefaultSort: Story = {
	args: { defaultSort: { column: 2, direction: "asc" } },
	play: async ({ canvas, canvasElement }) => {
		await expect(canvas.getByRole("columnheader", { name: "Monthly searches" })).toHaveAttribute(
			"aria-sort",
			"ascending",
		);
		await expect(order(canvasElement)[0]).toBe("rye bread");
	},
};

/**
 * An empty cell draws a short rule and is heard as the column's empty
 * label; a cell left out of a short row is empty too.
 */
export const EmptyCells: Story = {
	play: async ({ canvasElement }) => {
		const rows = bodyRows(canvasElement);
		const cake = rows.find((row) => row.textContent?.includes("birthday cake")) as HTMLElement;
		const croissant = rows.find((row) => row.textContent?.includes("croissant")) as HTMLElement;
		await expect(within(cake).getAllByRole("cell").at(-1)).toHaveTextContent("Not measured");
		await expect(within(croissant).getAllByRole("cell")).toHaveLength(3);
		await expect(within(croissant).getAllByRole("cell").at(-1)).toHaveTextContent("Not measured");
	},
};

/**
 * A column's hint sits in its heading and the heading is still named by its
 * label; the hint opens on a click.
 */
export const HeadingHint: Story = {
	play: async ({ canvas, userEvent }) => {
		const hint = canvas.getByRole("button", { name: "About Map place" });
		await expect(canvas.getByRole("columnheader", { name: "Map place" })).toContainElement(hint);
		await userEvent.click(hint);
		await expect(hint).toHaveAttribute("aria-expanded", "true");
		await expect(canvas.getByRole("tooltip")).toBeVisible();
	},
};

/** Unstriped, with a column that hugs its content. */
export const Plain: Story = {
	args: {
		striped: false,
		columns: [{ label: "Search" }, { label: "Place", fit: true, align: "center" }],
		rows: queryRows.map((row) => ({ ...row, cells: row.cells.slice(0, 2) })),
	},
	play: async ({ canvas }) => {
		const table = canvas.getByRole("table");
		const fit = canvas.getByRole("columnheader", { name: "Place" });
		await expect(fit.getBoundingClientRect().width).toBeLessThan(
			table.getBoundingClientRect().width / 3,
		);
	},
};

/** No sortable column: no dropdown and no heading buttons. */
export const NotSortable: Story = {
	args: { columns: queryColumns.map(({ label, align }) => ({ label, align })) },
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("button")).toHaveLength(0);
		await expect(canvas.queryByRole("combobox")).toBeNull();
	},
};

/** No rows: the headings over an empty body. */
export const Empty: Story = {
	args: { rows: [] },
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("rowheader")).toHaveLength(0);
	},
};

/**
 * On a phone each row stacks, the headings are out of sight, and a named
 * dropdown sorts. Nothing scrolls sideways.
 */
export const PhoneSortsByDropdown: Story = {
	globals: pin("phone"),
	play: async ({ canvas, canvasElement, userEvent }) => {
		const sort = canvas.getByRole("combobox", { name: "Sort by" });
		await expect(sort).toHaveDisplayValue("As listed");
		await userEvent.selectOptions(sort, "Monthly searches, high to low");
		await expect(order(canvasElement)[0]).toBe("croissant");
		await expect(sort).toHaveDisplayValue("Monthly searches, high to low");
		await expect(canvas.queryByRole("option", { name: "As listed" })).toBeNull();
		const [first, second] = canvas.getAllByRole("rowheader") as HTMLElement[];
		await expect(second?.getBoundingClientRect().top).toBeGreaterThan(
			first?.getBoundingClientRect().bottom ?? 0,
		);
		await expectNoSidewaysScroll();
	},
};

/** The phone's sort control takes the page's own label. */
export const PhoneSortLabel: Story = {
	globals: pin("phone"),
	args: { sortLabel: "Order the searches by" },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("combobox", { name: "Order the searches by" })).toBeVisible();
	},
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const wideColumns: DataTableColumn[] = [
	{ label: "Search" },
	...months.map((month) => ({ label: `${month} place`, align: "right" as const, sortable: true })),
];

const wideRows: DataTableRow[] = queryRows.map((row, r) => ({
	cells: [row.cells[0], ...months.map((_, m) => ((r + m) % 9) + 1)],
}));

/**
 * The widest table a read carries, on a tablet: thirteen columns. It scrolls
 * inside its own box with the page still, and the box, while it scrolls, is
 * a named region a keyboard can reach.
 */
export const WidestOnTablet: Story = {
	globals: pin("tablet"),
	args: { columns: wideColumns, rows: wideRows },
	play: async ({ canvas, userEvent, step }) => {
		const table = canvas.getByRole("table");
		await step("the page stays still, the table's own box scrolls", async () => {
			await expectNoSidewaysScroll();
			const box = table.parentElement as HTMLElement;
			await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
		});
		await step("while it scrolls, the box is a named region a keyboard reaches", async () => {
			const region = canvas.getByRole("region", { name: "Table" });
			await expect(region).toBe(table.parentElement);
			// Reached by Tab; the browser scrolls a focused region by its arrow
			// keys, which a synthetic key press does not do, so focus is the proof.
			await userEvent.tab();
			await expect(region).toHaveFocus();
		});
	},
};

/** The scrolling box takes the page's name for what the table holds. */
export const WidestNamed: Story = {
	globals: pin("tablet"),
	args: { columns: wideColumns, rows: wideRows, ariaLabel: "Map place by month" },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("region", { name: "Map place by month" })).toHaveAttribute(
			"tabindex",
			"0",
		);
	},
};

/** A table that fits takes no tab stop and no region: its box only scrolls when it must. */
export const FitsWithoutABox: Story = {
	play: async ({ canvas }) => {
		const box = canvas.getByRole("table").parentElement as HTMLElement;
		await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
		await expect(canvas.queryByRole("region")).toBeNull();
		await expect(box).not.toHaveAttribute("tabindex");
	},
};

/**
 * The longest cells, a bare address among them, on a phone: the stacked rows
 * wrap inside the screen, the address breaking where it must.
 */
export const LongestOnPhone: Story = {
	globals: pin("phone"),
	args: {
		rows: [
			...queryRows,
			{ cells: [longURL, 4, "12,400", "+3"] },
			...Array.from({ length: 10 }, (_, i) => ({
				cells: [`sourdough delivery fairhaven ${i + 1}`, i + 1, `${(i + 1) * 110}`, "0"],
			})),
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** How tall a stacked cell's label is drawn, read from the label itself. */
function labelHeight(cell: Element) {
	return Number.parseFloat(getComputedStyle(cell, "::before").height);
}

/** How wide a stacked cell's label is drawn, read from the label itself. */
function labelWidth(cell: Element) {
	return Number.parseFloat(getComputedStyle(cell, "::before").width);
}

/** Where a stacked cell's value may start beside its label: past the label and the gap. */
function besideLabel(cell: Element) {
	return (
		cell.getBoundingClientRect().left +
		labelWidth(cell) +
		Number.parseFloat(getComputedStyle(cell).columnGap)
	);
}

/** Two boxes share a line when their heights overlap. */
function shareALine(a: DOMRect, b: DOMRect) {
	return a.top < b.bottom && b.top < a.bottom;
}

/**
 * How wide a run of text draws in an element's own type. Measured on a
 * canvas, so a story can size a fixture to the font this machine draws
 * without writing into the DOM React rendered.
 */
function drawnWidth(text: string, like: Element | CSSStyleDeclaration) {
	const style = like instanceof Element ? getComputedStyle(like) : like;
	const context = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;
	context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
	if (style.letterSpacing !== "normal") context.letterSpacing = style.letterSpacing;
	return context.measureText(text).width;
}

/** The width a stacked row gives its cells, inside its own padding. */
function rowRoom(cell: Element) {
	const row = cell.parentElement as HTMLElement;
	const style = getComputedStyle(row);
	return (
		row.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight)
	);
}

/** The bakery's shops, the address each one's page answers at, and its visits. */
const hostColumns: DataTableColumn[] = [
	{ label: "Shop" },
	{ label: "Host" },
	{ label: "Visits", align: "right" },
];

/** The letters a measured address is cut from, with no break in them. */
const hostLetters = "wholesaleorderskestrelhollowbakehousefairhavencounter".repeat(3);

/**
 * An address with no break in it, cut by measuring to draw at `target`
 * pixels in the given cell's type, so the story's lengths come from this
 * machine's font rather than a string chosen near a boundary.
 */
function hostAt(target: number, cell: Element) {
	for (let n = 1; n <= hostLetters.length; n++) {
		const host = `${hostLetters.slice(0, n)}.example.com`;
		if (drawnWidth(host, cell) >= target) return host;
	}
	return `${hostLetters}.example.com`;
}

/** An address longer than a whole line on a phone, with nowhere to break but inside itself. */
const longerThanALine =
	"seasonaltartsloavesandbunsforsaturdaymorningskestrelhollowbakehousefairhaven.example.com";

/**
 * The hosts table, its middle address sized once the fonts are in: halfway
 * between the room beside its label and the room of a whole line, so it is
 * too long to sit beside the label by half a label's width and fits a line
 * of its own by as much. Until then the cell is empty.
 */
function MeasuredHosts() {
	const box = useRef<HTMLDivElement>(null);
	const [alone, setAlone] = useState("");
	useEffect(() => {
		let live = true;
		void document.fonts.ready.then(() => {
			const cell = box.current?.querySelector("tbody td");
			if (!live || !cell) return;
			const room = rowRoom(cell);
			const beside = room - labelWidth(cell) - Number.parseFloat(getComputedStyle(cell).columnGap);
			setAlone(hostAt((beside + room) / 2, cell));
		});
		return () => {
			live = false;
		};
	}, []);
	return (
		<div ref={box}>
			<DataTable
				columns={hostColumns}
				rows={[
					{ cells: ["Alder Street", "alder.example.com", "1,240"] },
					{ cells: ["Wholesale", alone, "190"] },
					{ cells: ["Seasonal", longerThanALine, "86"] },
				]}
			/>
		</div>
	);
}

/** A row's cell under the given column, found by the row's name. */
function cellOf(root: HTMLElement, rowName: string, column: number) {
	const row = within(root)
		.getAllByRole("row")
		.find((each) => within(each).queryByRole("rowheader", { name: rowName })) as HTMLElement;
	return within(row).getAllByRole("cell")[column - 1] as HTMLElement;
}

/**
 * Long addresses on a phone: every label holds one line, whole, beside or
 * over its fact. An address that fits beside its label sits there; one that
 * does not drops under its label whole; and one wider than a line breaks
 * inside its own box, never the page's.
 */
export const StackedLabelsOnPhone: Story = {
	globals: pin("phone"),
	render: () => <MeasuredHosts />,
	play: async ({ canvas, canvasElement, step }) => {
		const ordinary = cellOf(canvasElement, "Alder Street", 1);
		const longest = cellOf(canvasElement, "Seasonal", 1);
		await waitFor(() => expect(cellOf(canvasElement, "Wholesale", 1).textContent).not.toBe(""));
		const alone = cellOf(canvasElement, "Wholesale", 1);
		const oneLine = labelHeight(ordinary);
		await step("every label holds one line, however long the fact beside it", async () => {
			for (const cell of canvas.getAllByRole("cell")) {
				await expect(labelHeight(cell)).toBeCloseTo(oneLine, 1);
			}
		});
		await step("an address that fits beside its label sits there", async () => {
			await expect(textTop(ordinary) - ordinary.getBoundingClientRect().top).toBeLessThan(oneLine);
		});
		await step("an address that does not drops under its label, whole", async () => {
			await expect(textTop(alone) - alone.getBoundingClientRect().top).toBeGreaterThanOrEqual(
				oneLine,
			);
			await expect(lines(alone)).toBe(1);
			await expect(brokenWords(alone)).toEqual([]);
		});
		await step("an address wider than a line breaks inside the table", async () => {
			await expect(lines(longest)).toBeGreaterThan(1);
			const table = canvas.getByRole("table").getBoundingClientRect();
			await expect(longest.getBoundingClientRect().right).toBeLessThanOrEqual(table.right + 0.5);
			await expectNoSidewaysScroll();
		});
	},
};

/** The same addresses on the narrowest phone a site still meets. */
export const StackedLabelsOnSmallPhone: Story = {
	...StackedLabelsOnPhone,
	globals: pin("smallPhone"),
};

/** The bakery's pages, what the month's note says of each, and its visits. */
const noteColumns: DataTableColumn[] = [
	{ label: "Page" },
	{ label: "Note" },
	{ label: "Visits", align: "right" },
];

/** A note of many short words, several lines long beside its label at any phone's width. */
const longNote =
	"Most visits came from the map listing on Saturday mornings, and the order ahead link drew more taps than the phone number did in every week of the month, the last one most of all.";

/**
 * A fact of several words on a phone takes the room beside its label and
 * wraps between its words there, every line starting past the label, never
 * dropping under it and never breaking a word.
 */
export const ValueWrapsBesideLabelOnPhone: Story = {
	globals: pin("phone"),
	args: {
		columns: noteColumns,
		rows: [{ cells: ["Order ahead", longNote, "610"] }, { cells: ["Menu", "Steady", "860"] }],
	},
	play: async ({ canvas, canvasElement }) => {
		const note = cellOf(canvasElement, "Order ahead", 1);
		const rects = textRects(note);
		await expect(lines(note)).toBeGreaterThan(1);
		// Its first line is the label's line, not the one under it.
		await expect(textTop(note) - note.getBoundingClientRect().top).toBeLessThan(labelHeight(note));
		// Every line starts past the label: the words wrap in a column beside it.
		for (const rect of rects)
			await expect(rect.left).toBeGreaterThanOrEqual(besideLabel(note) - 0.5);
		await expect(brokenWords(note)).toEqual([]);
		await expect(note.getBoundingClientRect().right).toBeLessThanOrEqual(
			canvas.getByRole("table").getBoundingClientRect().right + 0.5,
		);
		await expectNoSidewaysScroll();
	},
};

/** The same note on the narrowest phone a site still meets. */
export const ValueWrapsBesideLabelOnSmallPhone: Story = {
	...ValueWrapsBesideLabelOnPhone,
	globals: pin("smallPhone"),
};

/** The bakery's pages, how their visits moved, and a figure with a small unit. */
const trendColumns: DataTableColumn[] = [{ label: "Page" }, { label: "Visits" }];

/**
 * A value cell drawn as several elements: an icon, the figure, and a small
 * unit long enough to wrap, so a cell whose parts were laid out one by one
 * would leave the unit on a line of its own.
 */
const trendRows: DataTableRow[] = [
	{
		cells: [
			"Home",
			{
				display: (
					<>
						<ArrowUp size={14} role="img" aria-label="Up" />
						<strong>1,240</strong>{" "}
						<small>visits, up from 1,180 the month before and the most since the spring menu</small>
					</>
				),
				sort: 1240,
			},
		],
	},
	{ cells: ["Menu", { display: <strong>860</strong>, sort: 860 }] },
];

/**
 * A cell of several parts on a phone (an icon, its figure, and the figure's
 * unit) reads as one run of words beside its label: the three start on one
 * line, in order, and the unit wraps beside the label after them.
 */
export const IconAndFigureTogetherOnPhone: Story = {
	globals: pin("phone"),
	args: { columns: trendColumns, rows: trendRows },
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Home", 1);
		const icon = within(cell).getByRole("img", { name: "Up" }).getBoundingClientRect();
		const figure = textRects(within(cell).getByText("1,240"))[0] as DOMRect;
		const unit = textRects(within(cell).getByText(/^visits, up from/))[0] as DOMRect;
		await expect(shareALine(icon, figure)).toBe(true);
		await expect(shareALine(figure, unit)).toBe(true);
		await expect(icon.right).toBeLessThanOrEqual(figure.left + 0.5);
		await expect(figure.right).toBeLessThanOrEqual(unit.left + 0.5);
		// The run starts on the label's own line, beside it.
		await expect(icon.left).toBeGreaterThanOrEqual(besideLabel(cell) - 0.5);
		await expect(icon.top - cell.getBoundingClientRect().top).toBeLessThan(labelHeight(cell));
		await expectNoSidewaysScroll();
	},
};

/** The same cell on the narrowest phone a site still meets. */
export const IconAndFigureTogetherOnSmallPhone: Story = {
	...IconAndFigureTogetherOnPhone,
	globals: pin("smallPhone"),
};

/**
 * An address with no break in it, wider than a whole line on a phone: it
 * drops under its label and breaks inside itself, staying inside the table
 * and the screen.
 */
export const UnbreakableValueOnPhone: Story = {
	globals: pin("phone"),
	args: {
		columns: hostColumns,
		rows: [
			{ cells: ["Seasonal", longerThanALine, "86"] },
			{ cells: ["Alder Street", "alder.example.com", "1,240"] },
		],
	},
	play: async ({ canvas, canvasElement }) => {
		const cell = cellOf(canvasElement, "Seasonal", 1);
		const table = canvas.getByRole("table");
		await expect(textTop(cell) - cell.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			labelHeight(cell),
		);
		await expect(lines(cell)).toBeGreaterThan(1);
		for (const rect of textRects(cell)) {
			await expect(rect.right).toBeLessThanOrEqual(table.getBoundingClientRect().right + 0.5);
		}
		const box = table.parentElement as HTMLElement;
		await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
		await expectNoSidewaysScroll();
	},
};

/** The same address on the narrowest phone a site still meets. */
export const UnbreakableValueOnSmallPhone: Story = {
	...UnbreakableValueOnPhone,
	globals: pin("smallPhone"),
};

/**
 * The same address as a link a site sets as a flex box of its own, the way
 * a chip or a link with an icon is set: the box narrows to the line and the
 * address breaks inside it, so nothing runs past the table or the screen.
 */
export const UnbreakableLinkBoxOnPhone: Story = {
	globals: pin("phone"),
	args: {
		columns: hostColumns,
		rows: [
			{
				cells: [
					"Seasonal",
					<a key="seasonal" href="/hosts/seasonal" style={{ display: "inline-flex", gap: 4 }}>
						{longerThanALine}
					</a>,
					"86",
				],
			},
			{ cells: ["Alder Street", "alder.example.com", "1,240"] },
		],
	},
	play: async ({ canvas, canvasElement }) => {
		const cell = cellOf(canvasElement, "Seasonal", 1);
		const table = canvas.getByRole("table").getBoundingClientRect();
		const link = within(cell).getByRole("link").getBoundingClientRect();
		await expect(link.right).toBeLessThanOrEqual(table.right + 0.5);
		await expect(lines(cell)).toBeGreaterThan(1);
		for (const rect of textRects(cell)) {
			await expect(rect.right).toBeLessThanOrEqual(table.right + 0.5);
		}
		await expect(table.right).toBeLessThanOrEqual(document.documentElement.clientWidth + 0.5);
		await expectNoSidewaysScroll();
	},
};

/** The same link on the narrowest phone a site still meets. */
export const UnbreakableLinkBoxOnSmallPhone: Story = {
	...UnbreakableLinkBoxOnPhone,
	globals: pin("smallPhone"),
};

/** Where each star of a rating is drawn, measured from the box of the star it sits in. */
function starOffsets(rating: Element) {
	return Array.from(rating.querySelectorAll(".star-rating-star svg"), (svg) => {
		const star = (svg.closest(".star-rating-star") as Element).getBoundingClientRect();
		const drawn = svg.getBoundingClientRect();
		return [drawn.left - star.left, drawn.top - star.top, drawn.width, drawn.height].map(
			(n) => Math.round(n * 10) / 10,
		);
	});
}

/** The star sizes a rating is drawn at in the story below: small, the default, and large. */
const starSizes = [14, 24, 40];

/**
 * A component that sets its own icons, a `StarRating`, in a stacked cell on
 * a phone: at each size its stars are drawn exactly as the same rating draws
 * them outside a table, the table's rule for icons in a value leaving them
 * where the component puts them.
 */
export const StarRatingInCellOnPhone: Story = {
	globals: pin("phone"),
	args: {
		columns: [{ label: "Page" }, { label: "Rating" }],
		rows: starSizes.map((size) => ({
			cells: [
				`${size} px`,
				<StarRating key={size} value={3.5} size={size} label={`Inside at ${size}`} />,
			],
		})),
	},
	render: (args) => (
		<>
			<DataTable {...args} />
			{starSizes.map((size) => (
				<p key={size}>
					<StarRating value={3.5} size={size} label={`Outside at ${size}`} />
				</p>
			))}
		</>
	),
	play: async ({ canvas, canvasElement }) => {
		for (const size of starSizes) {
			const inside = within(cellOf(canvasElement, `${size} px`, 1)).getByRole("img", {
				name: new RegExp(`^Inside at ${size}:`),
			});
			const outside = canvas.getByRole("img", { name: new RegExp(`^Outside at ${size}:`) });
			const drawn = starOffsets(inside);
			await expect(drawn).toHaveLength(10);
			await expect(drawn).toEqual(starOffsets(outside));
			await expect(inside.getBoundingClientRect().height).toBe(
				outside.getBoundingClientRect().height,
			);
		}
	},
};

/** A column label of one word, longer than a whole row on any phone. */
const longLabel =
	"Wholesaleandcafereordersplacedthroughthecounterportalfortheautumnmenuandthewintermenu";

/**
 * How many lines a stacked cell's label of one unbroken word runs to: the
 * word broken letter by letter wherever the next letter would pass the
 * label's width, measured in the label's own type.
 */
function labelLines(cell: Element) {
	const style = getComputedStyle(cell, "::before");
	const width = Number.parseFloat(style.width);
	let count = 1;
	let line = "";
	for (const letter of (cell.getAttribute("data-label") ?? "").toUpperCase()) {
		if (line && drawnWidth(line + letter, style) > width) {
			count += 1;
			line = letter;
		} else {
			line += letter;
		}
	}
	return count;
}

/**
 * A column label of one word wider than the whole row breaks inside the
 * word rather than run past the screen, its lines as close as a label's
 * own type sets them, never a figure's line apart. The labels beside it,
 * which fit, still hold one line whole.
 */
export const LongLabelWordOnPhone: Story = {
	globals: pin("phone"),
	args: {
		columns: [{ label: "Page" }, { label: longLabel }, { label: "Visits", align: "right" }],
		rows: [{ cells: ["Wholesale", "190", "86"] }],
	},
	play: async ({ canvas, canvasElement }) => {
		const long = cellOf(canvasElement, "Wholesale", 1);
		const short = cellOf(canvasElement, "Wholesale", 2);
		const table = canvas.getByRole("table");
		const count = labelLines(long);
		await expect(count).toBeGreaterThan(1);
		// Each line past the first adds one line of the label's own type, a
		// little more than its letters are tall, never the taller line of the
		// figure beside it.
		const pitch = (labelHeight(long) - labelHeight(short)) / (count - 1);
		const letters = Number.parseFloat(getComputedStyle(long, "::before").fontSize);
		await expect(pitch).toBeLessThan(letters * 1.5);
		await expect(labelWidth(long)).toBeLessThanOrEqual(rowRoom(long) + 0.5);
		await expect(long.getBoundingClientRect().right).toBeLessThanOrEqual(
			table.getBoundingClientRect().right + 0.5,
		);
		const box = table.parentElement as HTMLElement;
		await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
		await expectNoSidewaysScroll();
	},
};

/** The same label on the narrowest phone a site still meets. */
export const LongLabelWordOnSmallPhone: Story = {
	...LongLabelWordOnPhone,
	globals: pin("smallPhone"),
};

/** The bakery site's pages over a month, and the visits, forms, and calls each drew. */
const pageColumns: DataTableColumn[] = [
	{ label: "Page" },
	{ label: "Sessions", align: "right", sortable: true, firstSort: "desc", emphasis: true },
	{ label: "Forms", align: "right", sortable: true, firstSort: "desc" },
	{ label: "Calls", align: "right", href: "https://example.com/terms#calls" },
	{ label: "MoM", align: "right", fit: true, title: "month over month" },
];

const pageRows: DataTableRow[] = [
	{ cells: ["Home", "1,240", "18", "9", "+6%"] },
	{ cells: ["Menu", "860", "4", "12", "+2%"] },
	{ cells: ["Order ahead", "610", "31", "2", "+11%"] },
	{ cells: ["Wholesale", "190", "7", "5", "-3%"] },
	{ cells: ["Visit us", "420", "0", "14", "0%"] },
];

const pageTotal: DataTableRow = { cells: ["Every page", "3,320", "60", "42", "+5%"] };

/** The pages ranked by sessions, for a numbered list no reader sorts. */
const rankedColumns = pageColumns.map(({ sortable, firstSort, ...column }) => column);
const rankedRows = [0, 1, 4, 2, 3].map((i) => pageRows[i] as DataTableRow);
const rankedNames = ["Home", "Menu", "Visit us", "Order ahead", "Wholesale", "Every page"];

/**
 * A total under the rows, in the table's foot and set apart by a rule: a
 * sort in either direction leaves it last.
 */
export const TotalRow: Story = {
	args: { columns: pageColumns, rows: pageRows, total: pageTotal },
	play: async ({ canvas, canvasElement, userEvent, step }) => {
		const sessions = within(canvas.getByRole("columnheader", { name: "Sessions" })).getByRole(
			"button",
			{ name: "Sessions" },
		);
		await step("the total closes the table as listed", async () => {
			await expect(order(canvasElement).at(-1)).toBe("Every page");
		});
		await step("sorted high to low, the rows move and the total stays last", async () => {
			await userEvent.click(sessions);
			await expect(order(canvasElement)).toEqual([
				"Home",
				"Menu",
				"Order ahead",
				"Visit us",
				"Wholesale",
				"Every page",
			]);
		});
		await step("sorted low to high, the total is still last", async () => {
			await userEvent.click(sessions);
			await expect(order(canvasElement)[0]).toBe("Wholesale");
			await expect(order(canvasElement).at(-1)).toBe("Every page");
		});
		await step("it sits under the last row", async () => {
			const names = canvas.getAllByRole("rowheader");
			const [last, total] = names.slice(-2) as HTMLElement[];
			await expect(total?.getBoundingClientRect().top).toBeGreaterThanOrEqual(
				(last?.getBoundingClientRect().bottom ?? 0) - 1,
			);
		});
	},
};

/**
 * On a phone the total stacks as a row of its own under the rest, each fact
 * wearing its column's label, and the dropdown's sort leaves it last.
 */
export const TotalRowOnPhone: Story = {
	...TotalRow,
	globals: pin("phone"),
	play: async ({ canvas, canvasElement, userEvent }) => {
		const sort = canvas.getByRole("combobox", { name: "Sort by" });
		await userEvent.selectOptions(sort, "Sessions, high to low");
		await expect(order(canvasElement)[0]).toBe("Home");
		await expect(order(canvasElement).at(-1)).toBe("Every page");
		const names = canvas.getAllByRole("rowheader");
		const [last, total] = names.slice(-2) as HTMLElement[];
		await expect(total?.getBoundingClientRect().top).toBeGreaterThan(
			last?.getBoundingClientRect().bottom ?? 0,
		);
		await expectNoSidewaysScroll();
	},
};

/**
 * A ranked list: each row's name is led by its place, 1 first, and every
 * name, the total's included, starts at one edge.
 */
export const Numbered: Story = {
	args: { columns: rankedColumns, rows: rankedRows, total: pageTotal, numbered: true },
	play: async ({ canvas, step }) => {
		await step("each row leads with its place in the order drawn", async () => {
			const names = canvas.getAllByRole("rowheader");
			await expect(names.slice(0, 5).map((name) => name.textContent)).toEqual([
				"1Home",
				"2Menu",
				"3Visit us",
				"4Order ahead",
				"5Wholesale",
			]);
			await expect(names.at(-1)).toHaveTextContent(/^Every page$/);
		});
		await step("the names start at one edge, past the numbers", async () => {
			const lefts = rankedNames.map((name) => Math.round(textLeft(canvas.getByText(name))));
			await expect(new Set(lefts).size).toBe(1);
			await expect(lefts[0]).toBeGreaterThan(
				Math.round(textLeft(canvas.getAllByRole("rowheader")[0] as HTMLElement)),
			);
		});
	},
};

/**
 * A ranked list with a total, linked headings, and even columns on a phone:
 * the rows stack, the ranked names still line up, the total's name sits
 * inside its tinted row, and nothing scrolls sideways.
 */
export const NumberedOnPhone: Story = {
	args: { ...Numbered.args, evenColumns: true, topAligned: true },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const lefts = rankedNames
			.slice(0, -1)
			.map((name) => Math.round(textLeft(canvas.getByText(name))));
		await expect(new Set(lefts).size).toBe(1);
		const total = canvas.getByText("Every page");
		await expect(textLeft(total)).toBeGreaterThanOrEqual(lefts[0] ?? 0);
		await expect(total.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
		const [first, second] = canvas.getAllByRole("rowheader") as HTMLElement[];
		await expect(second?.getBoundingClientRect().top).toBeGreaterThan(
			first?.getBoundingClientRect().bottom ?? 0,
		);
		await expectNoSidewaysScroll();
	},
};

/**
 * A heading can link to where its measure is defined, opening a new tab a
 * screen reader is told of, and an abbreviated heading spells itself out on
 * hover. Each heading is still named by its label alone.
 */
export const HeadingLinks: Story = {
	args: { columns: pageColumns, rows: pageRows },
	play: async ({ canvas, step }) => {
		await step("the linked heading opens its page in a new tab, and says so", async () => {
			const link = canvas.getByRole("link", { name: "Calls, opens in a new tab" });
			await expect(link).toHaveAttribute("href", "https://example.com/terms#calls");
			await expect(link).toHaveAttribute("target", "_blank");
			await expect(link).toHaveAttribute("rel", "noopener");
			await expect(canvas.getByRole("columnheader", { name: "Calls" })).toContainElement(link);
		});
		await step("the abbreviation spells itself out on hover", async () => {
			const abbreviation = canvas.getByTitle("month over month");
			await expect(abbreviation).toHaveTextContent("MoM");
			await expect(canvas.getByRole("columnheader", { name: "MoM" })).toContainElement(
				abbreviation,
			);
		});
	},
};

/** The column the table is about is set heavier and a size up than its neighbors. */
export const Emphasis: Story = {
	args: { columns: pageColumns, rows: pageRows },
	play: async ({ canvas }) => {
		const style = (text: string) => getComputedStyle(canvas.getByText(text));
		await expect(Number(style("1,240").fontWeight)).toBeGreaterThan(Number(style("18").fontWeight));
		await expect(Number.parseFloat(style("1,240").fontSize)).toBeGreaterThan(
			Number.parseFloat(style("18").fontSize),
		);
	},
};

const evenColumns: DataTableColumn[] = [
	{ label: "Page" },
	{ label: "Sessions", align: "right" },
	{ label: "Forms sent from the site", align: "right" },
	{ label: "Directions asked for from the map listing", align: "right" },
	{ label: "MoM", align: "right", fit: true, title: "month over month" },
];

/**
 * Even columns: every figure column takes one width, a fit column a narrower
 * one, and a heading longer than its column wraps by word, never inside one.
 */
export const EvenColumns: Story = {
	globals: pin("laptop"),
	args: { columns: evenColumns, rows: pageRows, total: pageTotal, evenColumns: true },
	play: async ({ canvas, step }) => {
		const width = (name: string) =>
			canvas.getByRole("columnheader", { name }).getBoundingClientRect().width;
		await step("the figure columns share one width", async () => {
			const widths = ["Sessions", "Forms sent from the site"].map(width);
			const directions = width("Directions asked for from the map listing");
			for (const each of widths) await expect(Math.abs(each - directions)).toBeLessThan(1);
		});
		await step("the fit column is narrower", async () => {
			await expect(width("MoM")).toBeLessThan(width("Sessions") / 2);
		});
		await step("a long heading wraps by word", async () => {
			const long = canvas.getByRole("columnheader", {
				name: "Directions asked for from the map listing",
			});
			await expect(lines(long)).toBeGreaterThan(1);
			await expect(brokenWords(long)).toEqual([]);
		});
	},
};

const longName = "Order ahead for a weekend pickup at the Alder Street counter";

/**
 * Top aligned rows: a figure reads across from the first line of a name that
 * runs to several.
 */
export const TopAligned: Story = {
	args: {
		columns: evenColumns.slice(0, 3),
		rows: [{ cells: [longName, "640", "31"] }, ...pageRows.slice(1)],
		evenColumns: true,
		topAligned: true,
	},
	play: async ({ canvas }) => {
		const name = canvas.getByText(longName);
		await expect(lines(name)).toBeGreaterThan(1);
		await expect(Math.abs(textTop(canvas.getByText("640")) - textTop(name))).toBeLessThan(2);
	},
};

/**
 * A heading's hint at the right edge of a table that scrolls sideways: the
 * bubble slides left to stay inside the table's box rather than running past
 * it, where the box would cut it off.
 */
export const HintInsideScrollingTable: Story = {
	globals: pin("tablet"),
	decorators: [
		(Story) => (
			<div style={{ maxWidth: 420 }}>
				<Story />
			</div>
		),
	],
	args: {
		columns: [
			...wideColumns.slice(0, -1),
			{
				...(wideColumns.at(-1) as DataTableColumn),
				hint: "Where the bakery sat in the map pack for this search, read on the month's last day.",
			},
		],
		rows: wideRows,
	},
	play: async ({ canvas, userEvent }) => {
		const box = canvas.getByRole("table").parentElement as HTMLElement;
		box.scrollTo({ left: box.scrollWidth, behavior: "instant" });
		await waitFor(() => expect(box.scrollLeft).toBeGreaterThan(0));
		await userEvent.click(canvas.getByRole("button", { name: "About Dec place" }));
		const bubble = canvas.getByRole("tooltip");
		await expect(bubble).toBeVisible();
		const edges = box.getBoundingClientRect();
		await waitFor(async () => {
			const rect = bubble.getBoundingClientRect();
			await expect(rect.right).toBeLessThanOrEqual(edges.right + 0.5);
			await expect(rect.left).toBeGreaterThanOrEqual(edges.left - 0.5);
		});
	},
};

/** A selector for one element by its place among its siblings, from the root down. */
function pathTo(element: Element) {
	const steps: string[] = [];
	for (let node: Element | null = element; node && node !== document.documentElement; ) {
		const parent: Element | null = node.parentElement;
		const place = parent ? Array.from(parent.children).indexOf(node) + 1 : 1;
		steps.unshift(`${node.tagName.toLowerCase()}:nth-child(${place})`);
		node = parent;
	}
	return `html > ${steps.join(" > ")}`;
}

/**
 * The box a stacked cell's label is drawn in. The label is the cell's
 * `::before`, which no script can measure, so a sheet of the test's own
 * names it as an anchor and a probe outside the table takes its exact box.
 * Nothing React rendered is written to, and the sheet and the probe are
 * gone before the result is read.
 */
function labelBox(cell: Element) {
	const name = `--data-table-label-probe-${Math.random().toString(36).slice(2)}`;
	const sheet = document.createElement("style");
	sheet.textContent = `${pathTo(cell)}::before { anchor-name: ${name}; }
[data-probe="${name}"] { position: absolute; position-anchor: ${name}; top: anchor(top); left: anchor(left); width: anchor-size(width); height: anchor-size(height); }`;
	document.head.append(sheet);
	const probe = document.createElement("div");
	probe.dataset.probe = name;
	document.body.append(probe);
	const box = probe.getBoundingClientRect();
	probe.remove();
	sheet.remove();
	return box;
}

/** The middle of a stacked cell's label's first line, top to bottom, past any room above it. */
function labelMiddle(cell: Element) {
	const box = labelBox(cell);
	const style = getComputedStyle(cell, "::before");
	const above = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.borderTopWidth);
	const line = Number.parseFloat(style.lineHeight);
	return box.top + above + Math.min(box.height - above, line) / 2;
}

/** The middle of a box, top to bottom. */
function middle(rect: DOMRect) {
	return rect.top + rect.height / 2;
}

/** The middle of the first line of an element's words. */
function firstLineMiddle(element: Element) {
	return middle(textRects(element)[0] as DOMRect);
}

/** The bakery's pages: the figure the table is about, its change, its map place, and whether the listing was checked. */
const levelColumns: DataTableColumn[] = [
	{ label: "Page" },
	{ label: "Sessions", align: "right", emphasis: true },
	{ label: "Change", align: "right" },
	{ label: "Map place", align: "right" },
	{ label: "Listing", align: "center" },
];

/**
 * An icon in a cell set the way a document's mark cell is: a box of its own
 * holding the icon and its words, the words heard and not seen unless
 * `shown`.
 */
function checkedMark(words: string, shown = false) {
	return (
		<span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
			<CircleCheck size={17} aria-hidden="true" style={{ flex: "none" }} />
			<span className={shown ? undefined : "visually-hidden"}>{words}</span>
		</span>
	);
}

const levelRows: DataTableRow[] = [
	{
		cells: [
			"Home",
			"1,240",
			<Delta
				key="home"
				bare
				delta={{ direction: "down", change: "5%", basis: "YoY", was: "$23,244", tone: "bad" }}
			/>,
			<Rank key="home" figure="3" tone="good" meaning="Top three" />,
			checkedMark("Checked"),
		],
	},
	{
		cells: [
			"Menu",
			"860",
			<Delta
				key="menu"
				bare
				delta={{ direction: "up", change: "2%", basis: "MoM", tone: "good" }}
			/>,
			<Rank key="menu" figure="12" tone="warn" meaning="Past the top ten" />,
			checkedMark("Checked"),
		],
	},
];

const levelTotal: DataTableRow = { cells: ["Every page", "2,100", "+4%", null, null] };

/**
 * A stacked table on a phone whose values are not plain words: a change
 * led by its arrow, a map place led by its swatch, an icon alone, the
 * emphasized figure a size up, and a bold total. Each label sits level with
 * the first line of its value.
 */
const levelArgs = { columns: levelColumns, rows: levelRows, total: levelTotal };

/** A label and the first line of its value, middle to middle, may differ by this many pixels. */
const level = 1;

/** A change led by its arrow: the label sits level with the change, and the arrow with its figure. */
export const DeltaLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: levelArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Home", 2);
		const figure = within(cell).getByText("5%");
		const arrow = within(cell).getByRole("img", { name: "Down" });
		await expect(Math.abs(labelMiddle(cell) - firstLineMiddle(figure))).toBeLessThanOrEqual(level);
		await expect(
			Math.abs(middle(arrow.getBoundingClientRect()) - firstLineMiddle(figure)),
		).toBeLessThanOrEqual(2);
	},
};

/** The same change on the narrowest phone a site still meets. */
export const DeltaLevelWithLabelOnSmallPhone: Story = {
	...DeltaLevelWithLabelOnPhone,
	globals: pin("smallPhone"),
};

/** A map place led by its swatch: the label sits level with the place, and the swatch with its figure. */
export const RankLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: levelArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Home", 3);
		const figure = within(cell).getByText("3");
		const swatch = within(cell).getByRole("img", { name: "Top three" });
		await expect(Math.abs(labelMiddle(cell) - firstLineMiddle(figure))).toBeLessThanOrEqual(level);
		await expect(
			Math.abs(middle(swatch.getBoundingClientRect()) - firstLineMiddle(figure)),
		).toBeLessThanOrEqual(2);
	},
};

/** The same place on the narrowest phone a site still meets. */
export const RankLevelWithLabelOnSmallPhone: Story = {
	...RankLevelWithLabelOnPhone,
	globals: pin("smallPhone"),
};

/**
 * An icon alone, its words heard and not seen: the label sits level with
 * the icon, which has no line of words to match.
 */
export const IconAloneLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: levelArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Home", 4);
		await expect(cell).toHaveTextContent("Checked");
		const icon = cell.querySelector("svg") as SVGElement;
		await expect(
			Math.abs(labelMiddle(cell) - middle(icon.getBoundingClientRect())),
		).toBeLessThanOrEqual(2);
	},
};

/** The same icon on the narrowest phone a site still meets. */
export const IconAloneLevelWithLabelOnSmallPhone: Story = {
	...IconAloneLevelWithLabelOnPhone,
	globals: pin("smallPhone"),
};

/** The emphasized figure, a size up: its label, a size down, sits level with it. */
export const EmphasisLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: levelArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Home", 1);
		await expect(Math.abs(labelMiddle(cell) - firstLineMiddle(cell))).toBeLessThanOrEqual(level);
	},
};

/** The same figure on the narrowest phone a site still meets. */
export const EmphasisLevelWithLabelOnSmallPhone: Story = {
	...EmphasisLevelWithLabelOnPhone,
	globals: pin("smallPhone"),
};

/** The total, set bold in the table's foot: each label sits level with its figure. */
export const TotalLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: levelArgs,
	play: async ({ canvasElement }) => {
		for (const column of [1, 2]) {
			const cell = cellOf(canvasElement, "Every page", column);
			await expect(Math.abs(labelMiddle(cell) - firstLineMiddle(cell))).toBeLessThanOrEqual(level);
		}
	},
};

/** The same total on the narrowest phone a site still meets. */
export const TotalLevelWithLabelOnSmallPhone: Story = {
	...TotalLevelWithLabelOnPhone,
	globals: pin("smallPhone"),
};

/** A figure and its unit, drawn by a component of a site's own: two elements and the space between them. */
function VisitsFigure() {
	return (
		<>
			<strong>1,240</strong> <small>visits</small>
		</>
	);
}

/** A component of a site's own that draws nothing for its row. */
function NotYetCounted() {
	return null;
}

/**
 * Cells a site fills as it likes, none of them setting how its icons are
 * drawn: an icon before a figure, a component of its own drawing a figure
 * and its unit, one drawing nothing, an icon alone, and a plain figure.
 */
const partsRows: DataTableRow[] = [
	{
		cells: [
			"Home",
			{
				display: (
					<>
						<ArrowUp size={14} role="img" aria-label="Up" /> <strong>1,240</strong>
					</>
				),
				sort: 1240,
			},
		],
	},
	{ cells: ["Menu", { display: <VisitsFigure />, sort: 1240 }] },
	{ cells: ["Order ahead", { display: <NotYetCounted />, sort: 0 }] },
	{
		cells: ["Wholesale", <CircleCheck key="wholesale" size={17} role="img" aria-label="Checked" />],
	},
	{ cells: ["Visit us", "420"] },
	{ cells: ["Gift cards", checkedMark("Since 11-04", true)] },
];

const partsArgs = { columns: trendColumns, rows: partsRows };

/**
 * An icon before a figure, the icon drawn as the base sheet draws every
 * icon: on a phone the two sit on one line, the icon first and level with
 * the figure, and the label level with both.
 */
export const IconBesideFigureOnPhone: Story = {
	globals: pin("phone"),
	args: partsArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Home", 1);
		const icon = within(cell).getByRole("img", { name: "Up" }).getBoundingClientRect();
		const figure = textRects(within(cell).getByText("1,240"))[0] as DOMRect;
		await expect(shareALine(icon, figure)).toBe(true);
		await expect(icon.right).toBeLessThanOrEqual(figure.left + 0.5);
		await expect(Math.abs(middle(icon) - middle(figure))).toBeLessThanOrEqual(2);
		await expect(Math.abs(labelMiddle(cell) - middle(figure))).toBeLessThanOrEqual(level);
		await expectNoSidewaysScroll();
	},
};

/** The same cell on the narrowest phone a site still meets. */
export const IconBesideFigureOnSmallPhone: Story = {
	...IconBesideFigureOnPhone,
	globals: pin("smallPhone"),
};

/**
 * A component of a site's own that draws a figure and its unit: on a phone
 * the two keep the space between them and read as one line, level with the
 * label.
 */
export const ComponentPartsTogetherOnPhone: Story = {
	globals: pin("phone"),
	args: partsArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Menu", 1);
		await expect(cell).toHaveTextContent("1,240 visits");
		const figure = textRects(within(cell).getByText("1,240"))[0] as DOMRect;
		const unit = textRects(within(cell).getByText("visits"))[0] as DOMRect;
		await expect(shareALine(figure, unit)).toBe(true);
		// A space apart, as the words are written, not run together.
		await expect(unit.left - figure.right).toBeGreaterThanOrEqual(2);
		await expect(Math.abs(labelMiddle(cell) - middle(figure))).toBeLessThanOrEqual(level);
	},
};

/**
 * A component of a site's own that draws nothing: on a phone the cell is
 * its label alone, with no blank box beside it, and the row is no taller
 * than a row with a figure. It draws no dash, since the table cannot know
 * ahead of the page that the component will draw nothing.
 */
export const ComponentDrawingNothingOnPhone: Story = {
	globals: pin("phone"),
	args: partsArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Order ahead", 1);
		const figure = cellOf(canvasElement, "Visit us", 1);
		await expect(cell).toHaveTextContent("");
		const value = cell.querySelector(".data-table-value") as HTMLElement;
		await expect(value.getBoundingClientRect().height).toBe(0);
		await expect(cell.getBoundingClientRect().height).toBeLessThanOrEqual(
			figure.getBoundingClientRect().height,
		);
	},
};

/** An icon alone, drawn as the base sheet draws every icon: the label sits level with it. */
export const BareIconLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: partsArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Wholesale", 1);
		const icon = within(cell).getByRole("img", { name: "Checked" }).getBoundingClientRect();
		await expect(Math.abs(labelMiddle(cell) - middle(icon))).toBeLessThanOrEqual(2);
		await expect(icon.left).toBeGreaterThanOrEqual(besideLabel(cell) - 0.5);
	},
};

/** The same icon on the narrowest phone a site still meets. */
export const BareIconLevelWithLabelOnSmallPhone: Story = {
	...BareIconLevelWithLabelOnPhone,
	globals: pin("smallPhone"),
};

/**
 * A mark with its words shown, set the way a document's mark cell is: the
 * label sits level with the words, and the icon with them.
 */
export const ShownMarkLevelWithLabelOnPhone: Story = {
	globals: pin("phone"),
	args: partsArgs,
	play: async ({ canvasElement }) => {
		const cell = cellOf(canvasElement, "Gift cards", 1);
		const words = within(cell).getByText("Since 11-04");
		const icon = (cell.querySelector("svg") as SVGElement).getBoundingClientRect();
		await expect(Math.abs(labelMiddle(cell) - firstLineMiddle(words))).toBeLessThanOrEqual(level);
		await expect(Math.abs(middle(icon) - firstLineMiddle(words))).toBeLessThanOrEqual(2);
	},
};
