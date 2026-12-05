import { fireEvent, render, screen, within } from "@testing-library/react";
import { DataTable } from "../../src/components";

const columns = [
	{ label: "Search" },
	{ label: "Times shown", align: "right" as const, sortable: true, firstSort: "desc" as const },
	{ label: "Clicks", align: "right" as const, sortable: true, firstSort: "desc" as const },
	{ label: "Result" },
];
const rows = [
	{ cells: ["velux skylight", "19,986", "9", { display: <em>Fine</em>, sort: 2 }] },
	{ cells: ["skylight repair", "7,706", "2", { display: <em>Poor</em>, sort: 1 }] },
	{ cells: ["velux skylight sizes", "10,694", "26", { display: <em>Good</em>, sort: 3 }] },
];
const names = () =>
	screen
		.getAllByRole("row")
		.slice(1)
		.map((row) => within(row).getByRole("rowheader").textContent);

describe("DataTable", () => {
	it("renders the rows as listed when no sort is given", () => {
		render(<DataTable columns={columns} rows={rows} />);
		expect(names()).toEqual(["velux skylight", "skylight repair", "velux skylight sizes"]);
	});

	it("marks a column that hugs its content", () => {
		const { container } = render(
			<DataTable
				columns={[{ label: "Search" }, { label: "", fit: true }]}
				rows={[{ cells: ["a", "b"] }]}
			/>,
		);
		expect(container.querySelectorAll("[data-fit]")).toHaveLength(2);
		expect(container.querySelector("th[scope=row]")).not.toHaveAttribute("data-fit");
	});

	it("stripes every other row by default, and not when told", () => {
		const { container, rerender } = render(<DataTable columns={columns} rows={rows} />);
		expect(container.querySelector(".data-table")).toHaveClass("is-striped");
		rerender(<DataTable columns={columns} rows={rows} striped={false} />);
		expect(container.querySelector(".data-table")).not.toHaveClass("is-striped");
	});

	it("opens in the default sort, reading formatted numbers as numbers", () => {
		render(
			<DataTable columns={columns} rows={rows} defaultSort={{ column: 1, direction: "desc" }} />,
		);
		expect(names()).toEqual(["velux skylight", "velux skylight sizes", "skylight repair"]);
		expect(screen.getByRole("columnheader", { name: /Times shown/ })).toHaveAttribute(
			"aria-sort",
			"descending",
		);
	});

	it("sorts by a heading on click, first in the column's own direction, then the other way", () => {
		render(<DataTable columns={columns} rows={rows} />);
		const clicks = screen.getByRole("button", { name: /Clicks/ });
		fireEvent.click(clicks);
		expect(names()).toEqual(["velux skylight sizes", "velux skylight", "skylight repair"]);
		fireEvent.click(clicks);
		expect(names()).toEqual(["skylight repair", "velux skylight", "velux skylight sizes"]);
		expect(screen.getByRole("columnheader", { name: /Clicks/ })).toHaveAttribute(
			"aria-sort",
			"ascending",
		);
	});

	it("leaves a column that is not sortable as plain text", () => {
		render(<DataTable columns={columns} rows={rows} />);
		expect(screen.queryByRole("button", { name: /Search/ })).not.toBeInTheDocument();
		expect(screen.getByRole("columnheader", { name: "Search" })).not.toHaveAttribute("aria-sort");
	});

	it("sorts from the dropdown, the phone's control", () => {
		render(<DataTable columns={columns} rows={rows} sortLabel="Sort by" />);
		fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "1:asc" } });
		expect(names()).toEqual(["skylight repair", "velux skylight sizes", "velux skylight"]);
	});

	it("carries each cell's column label for the stacked phone row, and a row's tone", () => {
		render(<DataTable columns={columns} rows={[{ cells: ["a", "1", "2", "x"], tone: "bad" }]} />);
		const row = screen.getAllByRole("row")[1] as HTMLElement;
		expect(row).toHaveAttribute("data-tone", "bad");
		expect(within(row).getByText("1").closest("td")).toHaveAttribute("data-label", "Times shown");
	});

	it("draws an empty cell as a gray rule a screen reader hears as None", () => {
		const { container } = render(
			<DataTable
				columns={[{ label: "Market" }, { label: "Change" }]}
				rows={[{ cells: ["Denver", null] }, { cells: ["Boulder", undefined] }]}
			/>,
		);
		const rules = container.querySelectorAll("td .data-table-empty");
		expect(rules).toHaveLength(2);
		for (const rule of rules) expect(rule).toHaveAttribute("aria-hidden", "true");
		expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["None", "None"]);
	});

	it("reads a typed dash as content, not as an empty cell", () => {
		const { container } = render(
			<DataTable
				columns={[{ label: "Market" }, { label: "Change" }]}
				rows={[{ cells: ["Denver", "\u2013"] }]}
			/>,
		);
		expect(container.querySelector(".data-table-empty")).toBeNull();
		expect(screen.getByRole("cell")).toHaveTextContent("\u2013");
	});

	it("draws a cell left out of a short row as empty", () => {
		const { container } = render(
			<DataTable
				columns={[{ label: "Market" }, { label: "Change" }]}
				rows={[{ cells: ["Denver"] }]}
			/>,
		);
		expect(container.querySelector("td .data-table-empty")).not.toBeNull();
		expect(screen.getByRole("cell")).toHaveAttribute("data-label", "Change");
	});

	it("lets a column say what its empty cell means", () => {
		render(
			<DataTable
				columns={[{ label: "Market" }, { label: "Grade", emptyLabel: "Not read" }]}
				rows={[{ cells: ["Denver", null] }]}
			/>,
		);
		expect(screen.getByRole("cell")).toHaveTextContent("Not read");
	});

	it("never treats the first cell, which names the row, as empty", () => {
		const { container } = render(
			<DataTable
				columns={[{ label: "Market" }, { label: "Grade" }]}
				rows={[{ cells: [null, "B"] }]}
			/>,
		);
		expect(container.querySelector(".data-table-empty")).toBeNull();
	});

	it("sorts empty cells last in both directions", () => {
		render(
			<DataTable
				columns={[{ label: "Search" }, { label: "Clicks", sortable: true }]}
				rows={[
					{ cells: ["none first", null] },
					{ cells: ["low", "2"] },
					{ cells: ["none second", undefined] },
					{ cells: ["high", "9"] },
				]}
			/>,
		);
		const clicks = screen.getByRole("button", { name: /Clicks/ });
		fireEvent.click(clicks);
		expect(names()).toEqual(["low", "high", "none first", "none second"]);
		fireEvent.click(clicks);
		expect(names()).toEqual(["high", "low", "none first", "none second"]);
	});

	it("opens with empty cells last among value cells, and keeps them last from the dropdown", () => {
		render(
			<DataTable
				columns={[{ label: "Search" }, { label: "Rank", sortable: true }]}
				rows={[
					{ cells: ["none", null] },
					{ cells: ["first", { display: <em>1st</em>, sort: 1 }] },
					{ cells: ["third", { display: <em>3rd</em>, sort: 3 }] },
				]}
				defaultSort={{ column: 1, direction: "desc" }}
			/>,
		);
		expect(names()).toEqual(["third", "first", "none"]);
		fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "1:asc" } });
		expect(names()).toEqual(["first", "third", "none"]);
	});

	it("shows no sort control when no column sorts", () => {
		render(<DataTable columns={[{ label: "A" }, { label: "B" }]} rows={[{ cells: ["a", "b"] }]} />);
		expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
	});
});

describe("DataTable, its own scrolling box", () => {
	const wide = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
	const room = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
	/** Lays the box out as narrower than its table, by how many pixels it holds. */
	function layOut(scrollWidth: number, clientWidth: number) {
		Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
			configurable: true,
			get(this: HTMLElement) {
				return this.classList.contains("data-table-scroll") ? scrollWidth : 0;
			},
		});
		Object.defineProperty(HTMLElement.prototype, "clientWidth", {
			configurable: true,
			get(this: HTMLElement) {
				return this.classList.contains("data-table-scroll") ? clientWidth : 0;
			},
		});
	}
	afterEach(() => {
		if (wide) Object.defineProperty(HTMLElement.prototype, "scrollWidth", wide);
		if (room) Object.defineProperty(HTMLElement.prototype, "clientWidth", room);
	});

	it("holds the table in a box of its own, the table's parent", () => {
		layOut(600, 600);
		render(<DataTable columns={columns} rows={rows} />);
		expect(screen.getByRole("table").parentElement).toHaveClass("data-table-scroll");
	});

	it("takes no tab stop and no name while the table fits", () => {
		layOut(600, 600);
		render(<DataTable columns={columns} rows={rows} />);
		const box = screen.getByRole("table").parentElement as HTMLElement;
		expect(box).not.toHaveAttribute("tabindex");
		expect(screen.queryByRole("region")).toBeNull();
	});

	it("is a focusable, named region while the table is wider than it", () => {
		layOut(1422, 820);
		render(<DataTable columns={columns} rows={rows} />);
		const region = screen.getByRole("region", { name: "Table" });
		expect(region).toHaveAttribute("tabindex", "0");
		expect(region).toBe(screen.getByRole("table").parentElement);
	});

	it("takes its name from a prop", () => {
		layOut(1422, 820);
		render(<DataTable columns={columns} rows={rows} ariaLabel="Searches by month" />);
		expect(screen.getByRole("region", { name: "Searches by month" })).toBeInTheDocument();
	});
});

describe("DataTable, a total row", () => {
	const sums = { cells: ["Every search", "38,386", "37", null] };

	it("draws the total in the table's foot, after every row", () => {
		render(<DataTable columns={columns} rows={rows} total={sums} />);
		const all = screen.getAllByRole("row");
		expect(within(all.at(-1) as HTMLElement).getByRole("rowheader")).toHaveTextContent(
			"Every search",
		);
		expect(all.at(-1)?.closest("tfoot")).not.toBeNull();
	});

	it("never moves the total when the rows sort, either way", () => {
		render(<DataTable columns={columns} rows={rows} total={sums} />);
		const last = () =>
			within(screen.getAllByRole("row").at(-1) as HTMLElement).getByRole("rowheader").textContent;
		const clicks = screen.getByRole("button", { name: "Clicks" });
		fireEvent.click(clicks);
		expect(names().at(-1)).toBe("Every search");
		expect(last()).toBe("Every search");
		fireEvent.click(clicks);
		expect(last()).toBe("Every search");
		expect(screen.getAllByRole("row").filter((row) => row.closest("tbody"))).toHaveLength(3);
	});

	it("draws an empty cell of the total as the table draws any empty cell", () => {
		render(<DataTable columns={columns} rows={rows} total={sums} />);
		const cells = within(screen.getAllByRole("row").at(-1) as HTMLElement).getAllByRole("cell");
		expect(cells.at(-1)).toHaveTextContent("None");
	});
});

describe("DataTable, numbered", () => {
	const ranks = () =>
		screen
			.getAllByRole("rowheader")
			.map((cell) => cell.querySelector(".data-table-num")?.textContent ?? null);

	it("numbers no row unless asked", () => {
		render(<DataTable columns={columns} rows={rows} />);
		expect(ranks()).toEqual([null, null, null]);
	});

	it("numbers the rows in the order drawn, 1 first, and gives the total none", () => {
		render(
			<DataTable
				columns={columns}
				rows={rows}
				numbered
				defaultSort={{ column: 2, direction: "desc" }}
				total={{ cells: ["Every search", "38,386", "37"] }}
			/>,
		);
		expect(names()).toEqual([
			"1velux skylight sizes",
			"2velux skylight",
			"3skylight repair",
			"Every search",
		]);
		expect(ranks()).toEqual(["1", "2", "3", ""]);
	});
});

describe("DataTable, its headings", () => {
	it("links a heading to where its measure is defined, in a new tab a screen reader is told of", () => {
		render(
			<DataTable
				columns={[
					{ label: "Search" },
					{ label: "Sessions", href: "https://example.com/terms#sessions" },
				]}
				rows={[{ cells: ["sourdough", "12"] }]}
			/>,
		);
		const link = screen.getByRole("link", { name: "Sessions, opens in a new tab" });
		expect(link).toHaveAttribute("href", "https://example.com/terms#sessions");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveAttribute("rel", "noopener");
		expect(screen.getByRole("columnheader", { name: "Sessions" })).toContainElement(link);
	});

	it("says a new tab in the page's own words", () => {
		render(
			<DataTable
				columns={[{ label: "Search" }, { label: "Sessions", href: "https://example.com/terms" }]}
				rows={[]}
				newTabLabel="in a new window"
			/>,
		);
		expect(screen.getByRole("link", { name: "Sessions, in a new window" })).toBeInTheDocument();
	});

	it("opens a mail link in place, with no new tab words", () => {
		render(
			<DataTable
				columns={[{ label: "Search" }, { label: "Ask", href: "mailto:hello@example.com" }]}
				rows={[]}
			/>,
		);
		const link = screen.getByRole("link", { name: "Ask" });
		expect(link).not.toHaveAttribute("target");
	});

	it("leaves a sortable heading its sort button, with no link inside it", () => {
		render(
			<DataTable
				columns={[
					{ label: "Search" },
					{ label: "Sessions", sortable: true, href: "https://example.com/terms" },
				]}
				rows={[{ cells: ["sourdough", "12"] }]}
			/>,
		);
		expect(screen.queryByRole("link")).toBeNull();
		expect(screen.getByRole("button", { name: "Sessions" })).toBeInTheDocument();
	});

	it("spells out an abbreviated heading on hover, and the heading is still named by its label", () => {
		render(
			<DataTable
				columns={[
					{ label: "Search" },
					{ label: "MoM", title: "month over month" },
					{ label: "YoY", title: "year over year", sortable: true },
				]}
				rows={[{ cells: ["sourdough", "+4%", "+9%"] }]}
			/>,
		);
		expect(screen.getByTitle("month over month")).toHaveTextContent("MoM");
		expect(screen.getByRole("columnheader", { name: "MoM" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "YoY" })).toContainElement(
			screen.getByTitle("year over year"),
		);
	});

	it("marks the emphasized column's heading and cells, and no other", () => {
		const { container } = render(
			<DataTable
				columns={[{ label: "Search" }, { label: "Sessions", emphasis: true }, { label: "Calls" }]}
				rows={[{ cells: ["sourdough", "12", "3"] }]}
			/>,
		);
		expect(
			[...container.querySelectorAll("[data-emphasis]")].map((cell) => cell.textContent),
		).toEqual(["Sessions", "12"]);
	});
});

describe("DataTable, its layout options", () => {
	it("is neither even nor top aligned unless asked", () => {
		const { container } = render(<DataTable columns={columns} rows={rows} />);
		const root = container.querySelector(".data-table");
		expect(root).not.toHaveClass("is-even");
		expect(root).not.toHaveClass("is-top");
	});

	it("evens its columns and aligns its rows to the top when asked", () => {
		const { container } = render(
			<DataTable columns={columns} rows={rows} evenColumns topAligned className="mine" />,
		);
		const root = container.querySelector(".data-table");
		expect(root).toHaveClass("is-even");
		expect(root).toHaveClass("is-top");
		expect(root).toHaveClass("mine");
	});
});
