import { render, screen } from "@testing-library/react";
import { BlogBrowser, type BlogBrowserProps } from "../../src/sections/BlogBrowser";
import type { BlogIndexItem } from "../../src/sections/BlogIndex";
import type { ResourceBrowserHero } from "../../src/sections/ResourceBrowser";

// jsdom has no IntersectionObserver; the topic row's scroll spy just needs a stub.
beforeAll(() => {
	vi.stubGlobal(
		"IntersectionObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
});

afterAll(() => {
	vi.unstubAllGlobals();
});

const posts: BlogIndexItem[] = [
	{ slug: "rye", title: "Why the rye rests", publishedAt: "2026-10-14", topic: "Bread" },
	{ slug: "cake", title: "A cake takes two days", publishedAt: "2026-10-01", topic: "Pastry" },
	{ slug: "line", title: "The Saturday line", publishedAt: "2026-09-20", topic: "The shop" },
];
const topics = ["Bread", "Pastry", "The shop"];

/** The ground a band wears: `primary`, `default`, or `alt`, read off the classes the sheet keys on. */
function groundOf(band: HTMLElement): "primary" | "default" | "alt" {
	if (band.getAttribute("data-ground") === "primary") return "primary";
	if (band.classList.contains("page-hero")) {
		return band.classList.contains("surface-default") ? "default" : "alt";
	}
	return band.classList.contains("surface-alt") ? "alt" : "default";
}

/** Renders the page and answers the ground of the opener and of each topic's band, in order. */
function grounds(hero: ResourceBrowserHero, props: Partial<BlogBrowserProps> = {}) {
	render(<BlogBrowser hero={hero} items={posts} topics={topics} {...props} />);
	const bandOf = (heading: HTMLElement) => heading.closest("section") as HTMLElement;
	return {
		hero: groundOf(bandOf(screen.getByRole("heading", { level: 1 }))),
		bands: screen.getAllByRole("heading", { level: 2 }).map((heading) => groundOf(bandOf(heading))),
	};
}

describe("BlogBrowser grounds", () => {
	it("keeps today's page when the hero names no ground: the opener on alt, the topics from the page surface", () => {
		expect(grounds({ title: "Journal" })).toEqual({
			hero: "alt",
			bands: ["default", "alt", "default"],
		});
	});

	it("opens on the primary fill with the kicker alone, the topics still from the page surface", () => {
		const page = grounds({
			eyebrow: "The journal",
			eyebrowRule: false,
			title: "Journal",
			surface: "primary",
		});
		expect(page).toEqual({ hero: "primary", bands: ["default", "alt", "default"] });
		expect(screen.getByText("The journal")).toHaveClass("no-rule");
	});

	it("starts the topics on alt under an opener on the page surface", () => {
		expect(grounds({ title: "Journal", surface: "default" })).toEqual({
			hero: "default",
			bands: ["alt", "default", "alt"],
		});
	});

	it.each(["alt", "default", "primary", undefined] as const)(
		"never sets the first topic on the opener's ground (hero surface %s)",
		(surface) => {
			const page = grounds({ title: "Journal", surface });
			expect(page.bands[0]).not.toBe(page.hero);
			for (let at = 1; at < page.bands.length; at++) {
				expect(page.bands[at]).not.toBe(page.bands[at - 1]);
			}
		},
	);

	it("sets one list of posts off the opener's ground too", () => {
		const { container } = render(
			<BlogBrowser hero={{ title: "Journal", surface: "default" }} items={posts} />,
		);
		const list = container.querySelector(".page-hero + section") as HTMLElement;
		expect(groundOf(list)).toBe("alt");
	});

	it("uses a ground the page sets as given", () => {
		expect(grounds({ title: "Journal", surface: "primary" }, { surface: "alt" }).bands).toEqual([
			"alt",
			"default",
			"alt",
		]);
	});
});
