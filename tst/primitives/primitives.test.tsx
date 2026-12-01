import { act, render, screen } from "@testing-library/react";
import {
	Button,
	Chip,
	Eyebrow,
	Lead,
	ProseBlocks,
	SectionHeading,
	StarRow,
} from "../../src/primitives";

describe("Button, the arrow", () => {
	it("keeps the arrow out of the name a screen reader hears", () => {
		render(
			<Button href="/services" arrow>
				See services
			</Button>,
		);
		expect(screen.getByRole("link", { name: "See services" })).toBeInTheDocument();
	});
});

describe("Chip", () => {
	it("is a span by default and an anchor when given an href", () => {
		const { rerender } = render(<Chip>Denver</Chip>);
		expect(screen.getByText("Denver").tagName).toBe("SPAN");
		rerender(<Chip href="#areas">Denver</Chip>);
		expect(screen.getByRole("link", { name: "Denver" })).toHaveAttribute("href", "#areas");
	});

	it("takes a dot and the dark surface form", () => {
		const { container } = render(
			<Chip dot onDark>
				Licensed
			</Chip>,
		);
		expect(container.querySelector(".chip")).toHaveClass("on-dark");
		expect(container.querySelector(".chip .dot")).not.toBeNull();
	});
});

describe("Eyebrow and Lead", () => {
	it("composes the eyebrow's surface and alignment classes", () => {
		render(
			<Eyebrow onDark center>
				Services
			</Eyebrow>,
		);
		expect(screen.getByText("Services")).toHaveClass("eyebrow", "on-dark", "center");
	});

	it("renders the lead as a paragraph with any extra class", () => {
		render(<Lead className="wide">A short introduction.</Lead>);
		const lead = screen.getByText("A short introduction.");
		expect(lead.tagName).toBe("P");
		expect(lead).toHaveClass("lead", "wide");
	});
});

describe("SectionHeading", () => {
	it("opens a section with an eyebrow, a heading at the level asked, and a lead", () => {
		render(<SectionHeading eyebrow="Pricing" title="One number" lead="Flat and posted." as="h3" />);
		expect(screen.getByText("Pricing")).toHaveClass("eyebrow");
		expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("One number");
		expect(screen.getByText("Flat and posted.")).toHaveClass("lead", "section-head-lead");
	});

	it("defaults to an h2 and leaves the eyebrow and lead out when not given", () => {
		const { container } = render(<SectionHeading title="Just a title" />);
		expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
		expect(container.querySelector(".eyebrow")).toBeNull();
		expect(container.querySelector(".lead")).toBeNull();
	});
});

describe("ProseBlocks", () => {
	it("links a named phrase where it first appears and leaves the rest of the words alone", () => {
		const { container } = render(
			<ProseBlocks
				blocks={[
					{
						type: "p",
						text: "Please call the office or call the office again.",
						links: [
							{ text: "call the office", href: "/contact" },
							{ text: "the office again", href: "/again" },
							{ text: "office or", href: "/overlaps" },
							{ text: "not in the words", href: "/missing" },
						],
					},
				]}
			/>,
		);
		const links = screen.getAllByRole("link");
		expect(links.map((link) => link.getAttribute("href"))).toEqual(["/contact", "/again"]);
		expect(links[0]).toHaveTextContent("call the office");
		expect(container.querySelector(".pb-body")).toHaveTextContent(
			"Please call the office or call the office again.",
		);
	});

	it("links a number and an address through the package's own phone and email links", () => {
		render(
			<ProseBlocks
				blocks={[
					{
						type: "p",
						text: "Call (303) 555-0123 or write to hello@example.com.",
						links: [
							{ text: "(303) 555-0123", href: "tel:(303) 555-0123" },
							{ text: "hello@example.com", href: "mailto:hello@example.com" },
						],
					},
				]}
			/>,
		);
		expect(screen.getByRole("link", { name: "(303) 555-0123" })).toHaveAttribute(
			"href",
			"tel:+13035550123",
		);
		expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute(
			"href",
			"mailto:hello@example.com",
		);
	});

	it("draws a numbered list, and a table with or without its heading row", () => {
		render(
			<ProseBlocks
				tableLabel="Figures"
				blocks={[
					{ type: "ol", items: ["First", "Second"] },
					{ type: "table", rows: [["A", "B"]] },
				]}
			/>,
		);
		expect(screen.getByRole("list").tagName).toBe("OL");
		expect(screen.queryAllByRole("columnheader")).toHaveLength(0);
		expect(screen.getAllByRole("cell")).toHaveLength(2);
		// With nothing to scroll, the table's box is no region and takes no tab stop.
		expect(screen.queryByRole("region")).toBeNull();
		expect(screen.getByRole("table")).toBeInTheDocument();
	});

	it("draws a heading at the component's level unless the block names its own", () => {
		render(
			<ProseBlocks
				blocks={[
					{ type: "h", text: "Hip stabilization" },
					{ type: "h", level: 3, text: "Clamshells" },
					{ type: "p", text: "Keep the pelvis still." },
				]}
			/>,
		);
		expect(
			screen.getByRole("heading", { level: 2, name: "Hip stabilization" }),
		).toBeInTheDocument();
		const sub = screen.getByRole("heading", { level: 3, name: "Clamshells" });
		expect(sub).toHaveClass("pb-heading", "pb-h3");
	});

	it("shows a figure as a lazy image, or as a silent loop when the file is a clip", () => {
		const { container } = render(
			<ProseBlocks
				blocks={[
					{
						type: "figure",
						src: "/images/clamshell.webp",
						alt: "A side lying clamshell",
						caption: "The clamshell",
					},
					{ type: "figure", src: "/images/clamshell.mp4", alt: "A side lying clamshell, looping" },
				]}
			/>,
		);
		const img = screen.getByRole("img", { name: "A side lying clamshell" });
		expect(img).toHaveAttribute("loading", "lazy");
		expect(screen.getByText("The clamshell").tagName).toBe("FIGCAPTION");
		const video = container.querySelector("video");
		expect(video).toHaveAttribute("src", "/images/clamshell.mp4");
		expect(video).toHaveAttribute("aria-label", "A side lying clamshell, looping");
		expect(video?.muted).toBe(true);
		expect(video).toHaveAttribute("loop");
		expect(video).toHaveAttribute("playsinline");
		expect(container.querySelectorAll("figcaption")).toHaveLength(1);
	});

	it("renders a placeholder for a figure with no file yet", () => {
		const { container } = render(
			<ProseBlocks blocks={[{ type: "figure", alt: "A clamshell", caption: "Soon" }]} />,
		);
		expect(container.querySelector("img")).toBeNull();
		expect(container.querySelector(".ph")).toHaveTextContent("A clamshell");
	});

	it("plays a clip only while it is on screen, and fetches nothing before", () => {
		const original = window.IntersectionObserver;
		let report: ((entries: Array<{ isIntersecting: boolean }>) => void) | undefined;
		window.IntersectionObserver = class {
			constructor(callback: (entries: Array<{ isIntersecting: boolean }>) => void) {
				report = callback;
			}
			observe() {}
			disconnect() {}
		} as unknown as typeof IntersectionObserver;
		const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
		const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
		try {
			const { container } = render(
				<ProseBlocks
					blocks={[
						{
							type: "figure",
							src: "/videos/a.mp4",
							poster: "/videos/a.webp",
							alt: "A clip",
							width: 540,
							height: 960,
						},
					]}
				/>,
			);
			const video = container.querySelector("video");
			expect(video).toHaveAttribute("preload", "none");
			expect(video).toHaveAttribute("poster", "/videos/a.webp");
			expect(container.querySelector<HTMLElement>(".pb-figure")?.style.aspectRatio).toBe(
				"540 / 960",
			);
			expect(play).not.toHaveBeenCalled();
			act(() => report?.([{ isIntersecting: true }]));
			expect(play).toHaveBeenCalledTimes(1);
			act(() => report?.([{ isIntersecting: false }]));
			expect(pause).toHaveBeenCalledTimes(1);
		} finally {
			window.IntersectionObserver = original;
			play.mockRestore();
			pause.mockRestore();
		}
	});

	it("gives an image its own dimensions so it holds its shape before it loads", () => {
		render(
			<ProseBlocks
				blocks={[
					{ type: "figure", src: "/images/a.webp", alt: "A still", width: 960, height: 720 },
				]}
			/>,
		);
		const img = screen.getByRole("img", { name: "A still" });
		expect(img).toHaveAttribute("width", "960");
		expect(img).toHaveAttribute("height", "720");
	});

	it("sets a run of figures as one row of tiles, and starts a new row after prose", () => {
		const { container } = render(
			<ProseBlocks
				blocks={[
					{ type: "figure", src: "/images/a.webp", alt: "A", caption: "First" },
					{ type: "figure", src: "/images/b.webp", alt: "B", caption: "Second" },
					{ type: "p", text: "Between the rows." },
					{ type: "figure", src: "/images/c.webp", alt: "C", caption: "Third" },
				]}
			/>,
		);
		const rows = container.querySelectorAll(".pb-figures");
		expect(rows).toHaveLength(2);
		expect(rows[0].querySelectorAll(".pb-figure")).toHaveLength(2);
		expect(rows[1].querySelectorAll(".pb-figure")).toHaveLength(1);
		expect(container.querySelector(".pb-figure")).toHaveStyle({ aspectRatio: "4 / 5" });
	});

	it("opens a tile large in a dialog, mounting the large clip only while open", () => {
		const { container } = render(
			<ProseBlocks
				blocks={[
					{ type: "figure", src: "/videos/a.mp4", alt: "A clamshell", caption: "Clamshell" },
				]}
			/>,
		);
		const dialog = container.querySelector("dialog");
		expect(dialog?.open).toBe(false);
		expect(container.querySelectorAll("video")).toHaveLength(1);

		act(() => screen.getByRole("button", { name: "Open larger: A clamshell" }).click());
		expect(dialog?.open).toBe(true);
		const large = dialog?.querySelector("video");
		expect(large).toHaveAttribute("src", "/videos/a.mp4");
		expect(large).toHaveAttribute("controls");
		expect(dialog).toHaveTextContent("Clamshell");

		act(() => screen.getByRole("button", { name: "Close" }).click());
		expect(dialog?.open).toBe(false);
		expect(dialog?.querySelector("video")).toBeNull();
	});

	it("holds a tile clip still, without nested controls, for a reader who prefers reduced motion", () => {
		const original = window.matchMedia;
		window.matchMedia = ((q: string) => ({
			matches: q.includes("reduce"),
		})) as typeof window.matchMedia;
		const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
		try {
			const { container } = render(
				<ProseBlocks blocks={[{ type: "figure", src: "/images/a.mp4?v=2", alt: "A clip" }]} />,
			);
			expect(play).not.toHaveBeenCalled();
			expect(container.querySelector("video")).not.toHaveAttribute("controls");
		} finally {
			window.matchMedia = original;
			play.mockRestore();
		}
	});

	it("opens the large clip without autoplay for a reader who prefers reduced motion", () => {
		const original = window.matchMedia;
		window.matchMedia = ((q: string) => ({
			matches: q.includes("reduce"),
		})) as typeof window.matchMedia;
		try {
			const { container } = render(
				<ProseBlocks blocks={[{ type: "figure", src: "/videos/a.mp4", caption: "Clamshell" }]} />,
			);
			act(() => screen.getByRole("button", { name: "Open larger: Clamshell" }).click());
			const large = container.querySelector("dialog video") as HTMLVideoElement;
			expect(large.autoplay).toBe(false);
			expect(large).toHaveAttribute("controls");
		} finally {
			window.matchMedia = original;
		}
	});
});

describe("StarRow, the real rating", () => {
	// The filled share of the row, in stars: the row is 5 stars of 15px and 4 gaps of 2px.
	const reach = (container: HTMLElement) => {
		const cut = /inset\(0(?:px)? ([\d.]+)px/.exec(
			(container.querySelector(".star-row-fill") as HTMLElement).style.clipPath,
		);
		const filled = 83 - Number(cut?.[1] ?? 0);
		const whole = Math.floor((filled + 0.01) / 17);
		return whole + Math.min(filled - whole * 17, 15) / 15;
	};

	it("says a part rating as it is and fills that part of the next star, never rounding up", () => {
		const { container } = render(<StarRow rating={4.8} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("4.8 out of 5 stars");
		expect(container.querySelectorAll(".star-row-back .lucide-star")).toHaveLength(5);
		expect(container.querySelectorAll(".star-row-fill .lucide-star")).toHaveLength(5);
		expect(reach(container)).toBeGreaterThan(4.7);
		expect(reach(container)).toBeLessThan(4.9);
	});

	it("says a rating to one decimal and draws more for a higher one", () => {
		const { container, unmount } = render(<StarRow rating={4.27} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("4.3 out of 5 stars");
		const higher = reach(container);
		unmount();
		const lower = reach(render(<StarRow rating={4.2} />).container);
		expect(lower).toBeGreaterThan(4);
		expect(lower).toBeLessThan(higher);
	});

	it("fills whole stars for a whole rating, and clamps out of range into 1 to 5", () => {
		const { container, unmount } = render(<StarRow rating={5} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("5 out of 5 stars");
		expect(reach(container)).toBeCloseTo(5, 1);
		unmount();
		const four = render(<StarRow rating={4} />);
		expect(reach(four.container)).toBeCloseTo(4, 1);
		four.unmount();
		render(<StarRow rating={9} />);
		expect(screen.getByRole("img")).toHaveAccessibleName("5 out of 5 stars");
	});
});

describe("SectionHeading on a dark band", () => {
	it("marks the whole heading for the dark band, so the lead lifts with the eyebrow", () => {
		const { container } = render(
			<SectionHeading
				eyebrow="The ovens"
				title="Fired at four"
				lead="Before the street wakes."
				onDark
			/>,
		);
		expect(container.querySelector(".section-head")).toHaveClass("on-dark");
		expect(screen.getByText("The ovens")).toHaveClass("on-dark");
	});

	it("leaves a light band's heading unmarked", () => {
		const { container } = render(
			<SectionHeading title="Fired at four" lead="Before the street wakes." />,
		);
		expect(container.querySelector(".section-head")).not.toHaveClass("on-dark");
	});
});

describe("ProseBlocks, the lightbox reopened at once", () => {
	it("ignores the close event a shut dialog fires late, once the tile has opened it again", () => {
		const { container } = render(
			<ProseBlocks blocks={[{ type: "figure", src: "/images/rye.jpg", alt: "A rye loaf" }]} />,
		);
		const dialog = container.querySelector("dialog") as HTMLDialogElement;
		const tile = screen.getByRole("button", { name: "Open larger: A rye loaf" });
		act(() => tile.click());
		act(() => screen.getByRole("button", { name: "Close" }).click());
		expect(dialog.open).toBe(false);
		act(() => tile.click());
		expect(dialog.open).toBe(true);
		// The close of the first shutting, landing a task late, after the reopen.
		act(() => {
			dialog.dispatchEvent(new Event("close"));
		});
		expect(dialog.open).toBe(true);
		expect(dialog.querySelector("img")).toHaveAttribute("src", "/images/rye.jpg");
	});

	it("still closes on the platform's own close, Escape's, while it is shut", () => {
		const { container } = render(
			<ProseBlocks blocks={[{ type: "figure", src: "/images/rye.jpg", alt: "A rye loaf" }]} />,
		);
		const dialog = container.querySelector("dialog") as HTMLDialogElement;
		act(() => screen.getByRole("button", { name: "Open larger: A rye loaf" }).click());
		// Escape shuts the dialog natively, then fires close.
		act(() => {
			dialog.removeAttribute("open");
			dialog.dispatchEvent(new Event("close"));
		});
		expect(dialog.querySelector("img")).toBeNull();
		act(() => screen.getByRole("button", { name: "Open larger: A rye loaf" }).click());
		expect(dialog.open).toBe(true);
	});
});
