import { fireEvent, render, screen } from "@testing-library/react";
import { ReviewWall } from "../../src/sections/ReviewWall";

const longQuote =
	"I had an upper back and neck issue for almost two months and had tried " +
	"everything short of giving up on massage entirely, but after a single " +
	"hour on the table my neck works again and I have slept well every night " +
	"since, without any of the recurring pain that used to wake me.";

const items = [
	{ quote: "Best hour of my month, every month.", by: "Sam O.", rating: 5 },
	{ quote: longQuote, by: "Greg T." },
];

describe("ReviewWall", () => {
	it("ships every quote in full in the static HTML (clamp is CSS-only)", () => {
		render(<ReviewWall items={items} clampAt={120} />);
		expect(screen.getByText(`“${longQuote}”`)).toBeInTheDocument();
	});

	it("gives only over-budget quotes a Read more toggle", () => {
		render(<ReviewWall items={items} clampAt={120} />);
		const toggles = screen.getAllByRole("button");
		expect(toggles).toHaveLength(1);
		expect(toggles[0]).toHaveTextContent("Read more");
	});

	it("expands and re-clamps on toggle", () => {
		render(<ReviewWall items={items} clampAt={120} />);
		const toggle = screen.getByRole("button");
		expect(toggle).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-expanded", "true");
		expect(toggle).toHaveTextContent("Show less");
		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-expanded", "false");
	});

	it("renders stars only when the source gave a rating", () => {
		render(<ReviewWall items={items} clampAt={120} />);
		expect(screen.getAllByRole("img")).toHaveLength(1);
		expect(screen.getByRole("img")).toHaveAccessibleName("5 out of 5 stars");
	});

	it("renders no header and no controls in the bare form", () => {
		render(<ReviewWall items={items} clampAt={120} />);
		expect(screen.queryByRole("heading")).not.toBeInTheDocument();
		expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
	});

	it("renders the header block when a title is given", () => {
		render(<ReviewWall items={items} eyebrow="In their words" title="What clients say" />);
		expect(screen.getByRole("heading", { name: "What clients say" })).toBeInTheDocument();
		expect(screen.getByText("In their words")).toBeInTheDocument();
	});
});

const tagged = [
	{ quote: "Knee is back.", by: "Jordan M.", date: "2026-05-15", tags: ["Knee rehab"] },
	{
		quote: "Back pain gone.",
		by: "Priya S.",
		date: "2026-01-08",
		tags: ["Back pain"],
		sourceURL: "https://example.com/review",
	},
];

describe("ReviewWall filters", () => {
	it("shows the tag filter and the sort only when the data carries tags and dates", () => {
		render(<ReviewWall items={tagged} allTagsLabel="All services" />);
		expect(screen.getByDisplayValue("All services")).toBeInTheDocument();
		expect(screen.getByDisplayValue("Newest")).toBeInTheDocument();
	});

	it("suppresses the controls when asked", () => {
		render(<ReviewWall items={tagged} filterable={false} sortable={false} />);
		expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
	});

	it("narrows the wall to the selected tag", () => {
		render(<ReviewWall items={tagged} />);
		fireEvent.change(screen.getByLabelText("Filter reviews by tag"), {
			target: { value: "Back pain" },
		});
		expect(screen.queryByText("“Knee is back.”")).not.toBeInTheDocument();
		expect(screen.getByText("“Back pain gone.”")).toBeInTheDocument();
	});

	it("sorts newest first by default and flips to oldest", () => {
		render(<ReviewWall items={tagged} />);
		const quotes = () =>
			screen.getAllByText(/“/).map((node) => node.textContent?.replace(/[“”]/g, ""));
		expect(quotes()[0]).toBe("Knee is back.");
		fireEvent.change(screen.getByLabelText("Sort reviews by date"), {
			target: { value: "oldest" },
		});
		expect(quotes()[0]).toBe("Back pain gone.");
	});

	it("links the date out to the review's source when one is given", () => {
		render(<ReviewWall items={tagged} />);
		const link = screen.getByRole("link", { name: /Priya S\./ });
		expect(link).toHaveAttribute("href", "https://example.com/review");
		expect(link).toHaveAttribute("target", "_blank");
		expect(screen.getByText("2026-05-15").tagName).toBe("SPAN");
	});
});

/**
 * Twenty six made up reviews, newest first, every tenth one Cakes and the
 * rest Bread, each with a source so every card holds a link.
 */
const many = Array.from({ length: 26 }, (_, i) => ({
	quote: `Review number ${i + 1}.`,
	by: `Reader ${i + 1}`,
	date: `2026-${String(12 - Math.floor(i / 3)).padStart(2, "0")}-${String(28 - (i % 3)).padStart(2, "0")}`,
	sourceURL: `https://reviews.example.com/${i + 1}`,
	tags: [i % 10 === 0 ? "Cakes" : "Bread"],
}));

/** How many cards wait behind Load more at a column count. */
const held = (container: HTMLElement, columns: 1 | 2 | 3) =>
	container.querySelectorAll(`.rw-held-${columns}`).length;

const loadMore = () => screen.queryByRole("button", { name: "Load more reviews" });

describe("ReviewWall rows", () => {
	it("with no rows, holds nothing back: no waiting card, no button, no live region", () => {
		const { container } = render(<ReviewWall items={many} />);
		expect(container.querySelectorAll("figure")).toHaveLength(26);
		for (const card of container.querySelectorAll("figure")) {
			expect(card.className).toBe("rw-card");
			expect(card).not.toHaveAttribute("tabindex");
		}
		expect(container.querySelector(".rw-load")).toBeNull();
		expect(container.querySelector("[aria-live]")).toBeNull();
		expect(loadMore()).toBeNull();
	});

	it("treats rows of 0 as no rows", () => {
		const { container } = render(<ReviewWall items={many} rows={0} />);
		expect(container.querySelector("[class*='rw-held']")).toBeNull();
		expect(loadMore()).toBeNull();
	});

	it("ships every card in the HTML, marking the ones past the first view at each column count", () => {
		const { container } = render(<ReviewWall items={many} rows={3} />);
		expect(container.querySelectorAll("figure")).toHaveLength(26);
		// Three rows of three on a desktop, of two on a tablet, and five single cards on a phone.
		expect(held(container, 3)).toBe(26 - 9);
		expect(held(container, 2)).toBe(26 - 6);
		expect(held(container, 1)).toBe(26 - 5);
		const cards = container.querySelectorAll("figure");
		expect(cards[4]).not.toHaveClass("rw-held-1");
		expect(cards[5]).toHaveClass("rw-held-1");
		expect(cards[5]).not.toHaveClass("rw-held-2");
		expect(cards[6]).toHaveClass("rw-held-2");
		expect(cards[8]).not.toHaveClass("rw-held-3");
		expect(cards[9]).toHaveClass("rw-held-1", "rw-held-2", "rw-held-3");
	});

	it("shows a phone five cards whatever rows is, and phoneRows when it is given", () => {
		const { container, rerender } = render(<ReviewWall items={many} rows={1} />);
		expect(held(container, 1)).toBe(26 - 5);
		expect(held(container, 3)).toBe(26 - 3);
		rerender(<ReviewWall items={many} rows={3} phoneRows={4} />);
		expect(held(container, 1)).toBe(26 - 4);
		expect(held(container, 3)).toBe(26 - 9);
	});

	it("labels the button from moreLabel", () => {
		render(<ReviewWall items={many} rows={2} moreLabel="Show more of what people say" />);
		expect(
			screen.getByRole("button", { name: "Show more of what people say" }),
		).toBeInTheDocument();
	});

	it("shows as many rows again on each press", () => {
		const { container } = render(<ReviewWall items={many} rows={3} />);
		fireEvent.click(loadMore() as HTMLElement);
		expect(held(container, 3)).toBe(26 - 18);
		expect(held(container, 2)).toBe(26 - 12);
		expect(held(container, 1)).toBe(26 - 10);
	});

	it("hides the button at each width once everything shows there, and drops it when everything shows everywhere", () => {
		const { container } = render(<ReviewWall items={many} rows={3} />);
		const row = () => container.querySelector(".rw-load");
		fireEvent.click(loadMore() as HTMLElement);
		fireEvent.click(loadMore() as HTMLElement);
		// Three views: twenty seven places on a desktop, eighteen on a tablet, fifteen on a phone.
		expect(row()).toHaveClass("rw-done-3");
		expect(row()).not.toHaveClass("rw-done-2");
		expect(row()).not.toHaveClass("rw-done-1");
		fireEvent.click(loadMore() as HTMLElement);
		fireEvent.click(loadMore() as HTMLElement);
		// Five views: thirty on a tablet, twenty five on a phone, one still waiting there.
		expect(held(container, 2)).toBe(0);
		expect(held(container, 1)).toBe(1);
		expect(row()).toHaveClass("rw-done-2", "rw-done-3");
		expect(row()).not.toHaveClass("rw-done-1");
		fireEvent.click(loadMore() as HTMLElement);
		expect(held(container, 1)).toBe(0);
		expect(row()).toBeNull();
		expect(loadMore()).toBeNull();
	});

	it("draws no button when the result fits in the first view", () => {
		render(<ReviewWall items={many.slice(0, 5)} rows={3} />);
		expect(loadMore()).toBeNull();
	});

	it("hides the button only where something waits: seven reviews fill a desktop's view but not a phone's or a tablet's", () => {
		const { container } = render(<ReviewWall items={many.slice(0, 7)} rows={3} />);
		expect(held(container, 3)).toBe(0);
		expect(held(container, 2)).toBe(1);
		expect(held(container, 1)).toBe(2);
		const row = container.querySelector(".rw-load");
		expect(row).toHaveClass("rw-done-3");
		expect(row).not.toHaveClass("rw-done-2");
		expect(row).not.toHaveClass("rw-done-1");
		expect(loadMore()).toBeInTheDocument();
	});

	it("starts a new filter at its first view", () => {
		const { container } = render(<ReviewWall items={many} rows={2} />);
		fireEvent.click(loadMore() as HTMLElement);
		expect(held(container, 3)).toBe(26 - 12);
		fireEvent.change(screen.getByLabelText("Filter reviews by tag"), {
			target: { value: "Bread" },
		});
		expect(container.querySelectorAll("figure")).toHaveLength(23);
		expect(held(container, 3)).toBe(23 - 6);
		// The three Cakes reviews fit in the first view: no button.
		fireEvent.change(screen.getByLabelText("Filter reviews by tag"), {
			target: { value: "Cakes" },
		});
		expect(loadMore()).toBeNull();
	});

	it("starts a new sort at its first view", () => {
		const { container } = render(<ReviewWall items={many} rows={2} />);
		fireEvent.click(loadMore() as HTMLElement);
		fireEvent.change(screen.getByLabelText("Sort reviews by date"), {
			target: { value: "oldest" },
		});
		expect(held(container, 3)).toBe(26 - 6);
		expect(container.querySelectorAll("figure")[0]).toHaveTextContent("Reader 26");
	});

	describe("under the desktop's rule", () => {
		// jsdom matches no media query, so the desktop's rule is set plain.
		let sheet: HTMLStyleElement;
		beforeEach(() => {
			sheet = document.createElement("style");
			sheet.textContent = ".rw-held-3 { display: none; }";
			document.head.append(sheet);
		});
		afterEach(() => sheet.remove());

		it("focuses the first card a press shows and says how many show now", () => {
			const { container } = render(<ReviewWall items={many} rows={3} />);
			fireEvent.click(loadMore() as HTMLElement);
			expect(container.querySelectorAll("figure")[9]).toHaveFocus();
			expect(screen.getByText("Showing 18 of 26 reviews")).toBeInTheDocument();
		});

		it("says it in the site's words from shownLabel", () => {
			render(
				<ReviewWall items={many} rows={3} shownLabel={(shown, total) => `${shown} / ${total}`} />,
			);
			fireEvent.click(loadMore() as HTMLElement);
			expect(screen.getByText("18 / 26")).toBeInTheDocument();
		});

		it("takes the waiting cards, and their links, out of the page", () => {
			render(<ReviewWall items={many} rows={3} />);
			expect(screen.getAllByRole("figure")).toHaveLength(9);
			expect(screen.getAllByRole("link")).toHaveLength(9);
		});
	});
});

describe("ReviewWall band", () => {
	it("draws no band of its own without a surface, keeping id and class on the wall", () => {
		const { container } = render(<ReviewWall items={items} id="reviews" className="extra" />);
		expect(container.querySelector("section")).toBeNull();
		const wall = container.firstElementChild;
		expect(wall).toHaveClass("review-wall-block", "extra");
		expect(wall).toHaveAttribute("id", "reviews");
	});

	it("draws no band for a surface alone, since surface only colors a band", () => {
		const { container } = render(<ReviewWall items={items} surface="alt" />);
		expect(container.querySelector("section")).toBeNull();
		expect(container.firstElementChild).toHaveClass("review-wall-block");
	});

	it("draws one section band on the page surface when asked", () => {
		const { container } = render(<ReviewWall items={items} band />);
		const bands = container.querySelectorAll("section");
		expect(bands).toHaveLength(1);
		expect(bands[0]).toHaveClass("section");
		expect(bands[0]).not.toHaveClass("surface-alt");
		expect(bands[0]?.querySelector(".wrap > .review-wall-block")).not.toBeNull();
	});

	it("puts the alternate surface, the id, and the class on the band", () => {
		const { container } = render(
			<ReviewWall items={items} band surface="alt" id="reviews" className="extra" />,
		);
		const band = container.querySelector("section");
		expect(band).toHaveClass("section", "surface-alt", "extra");
		expect(band).toHaveAttribute("id", "reviews");
		const wall = container.querySelector(".review-wall-block");
		expect(wall).not.toHaveAttribute("id");
		expect(wall).not.toHaveClass("extra");
	});
});
