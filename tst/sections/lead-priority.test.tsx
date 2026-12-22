// @vitest-environment node
import { renderToString } from "react-dom/server";
import { HighlightCard } from "../../src/primitives";
import { FullBleedVideo, HighlightGrid } from "../../src/sections";
import { BlogBrowser } from "../../src/sections/BlogBrowser";
import { BlogIndex, type BlogIndexItem } from "../../src/sections/BlogIndex";

/*
 * The one picture a page paints largest first on a phone is fetched at once
 * and at high priority, and nothing else is (ATE-890): a list of cards that
 * opens its page raises its first card's picture alone, and a band lower on a
 * page raises none. The server's markup is read, since that is what the
 * browser fetches from before any script runs.
 */

/** Every `<img>` the markup draws, in order, as the tags themselves. */
const images = (html: string) => html.match(/<img [^>]*>/g) ?? [];
const eager = (tag: string) => !tag.includes('loading="lazy"');
const high = (tag: string) => tag.includes('fetchPriority="high"');
/** How each picture loads: `high` (eager, high priority) or `lazy`, in order. */
const loads = (html: string) =>
	images(html).map((tag) => {
		if (high(tag) && eager(tag)) return "high";
		if (!high(tag) && !eager(tag)) return "lazy";
		return `mixed: ${tag}`;
	});

const picture = (name: string) => ({ src: `/images/${name}.webp`, alt: `A ${name}` });
const posts: BlogIndexItem[] = ["rye", "cake", "line", "oven"].map((name, at) => ({
	slug: name,
	title: `Post ${name}`,
	publishedAt: `2026-10-0${at + 1}`,
	image: picture(name),
	topic: at < 2 ? "Bread" : "Pastry",
}));
const cards = posts.map((post) => ({ id: post.slug, title: post.title, image: post.image }));

describe("HighlightCard's priority", () => {
	it("loads its picture at once and at high priority when asked", () => {
		expect(
			loads(renderToString(<HighlightCard title="Rye" image={picture("rye")} priority />)),
		).toEqual(["high"]);
	});

	it("waits for the screen by default", () => {
		expect(loads(renderToString(<HighlightCard title="Rye" image={picture("rye")} />))).toEqual([
			"lazy",
		]);
	});
});

describe("HighlightGrid's leadPriority", () => {
	it("raises the first card's picture alone, never the rest of its row or the list", () => {
		for (const layout of ["stacked", "wide", "compact"] as const) {
			const html = renderToString(
				<HighlightGrid items={cards} layout={layout} columns={3} leadPriority />,
			);
			expect(loads(html)).toEqual(["high", "lazy", "lazy", "lazy"]);
		}
	});

	it("raises none by default, for a band lower on a page", () => {
		expect(loads(renderToString(<HighlightGrid items={cards} />))).toEqual([
			"lazy",
			"lazy",
			"lazy",
			"lazy",
		]);
	});

	it("keeps a card's own priority over the grid's", () => {
		const [first, second, ...rest] = cards;
		const html = renderToString(
			<HighlightGrid
				items={[{ ...first, priority: false }, { ...second, priority: true }, ...rest]}
			/>,
		);
		expect(loads(html)).toEqual(["lazy", "high", "lazy", "lazy"]);
	});
});

describe("BlogIndex's leadPriority", () => {
	it("raises the first post's picture alone in rows and in cards", () => {
		for (const layout of ["rows", "cards"] as const) {
			const html = renderToString(<BlogIndex items={posts} layout={layout} leadPriority />);
			expect(loads(html)).toEqual(["high", "lazy", "lazy", "lazy"]);
		}
	});

	it("raises none by default: a band of posts under a post (Keep Reading) stays lazy", () => {
		const html = renderToString(<BlogIndex items={posts} layout="cards" title="Keep reading" />);
		expect(loads(html)).toEqual(["lazy", "lazy", "lazy", "lazy"]);
	});
});

describe("BlogBrowser raises its first post's picture by default", () => {
	const hero = { title: "Journal" };

	it("in one list", () => {
		const html = renderToString(<BlogBrowser hero={hero} items={posts} />);
		expect(loads(html)).toEqual(["high", "lazy", "lazy", "lazy"]);
	});

	it("in the first topic's band alone when the posts are grouped", () => {
		const html = renderToString(
			<BlogBrowser hero={hero} items={posts} topics={["Bread", "Pastry"]} layout="rows" />,
		);
		expect(loads(html)).toEqual(["high", "lazy", "lazy", "lazy"]);
	});

	it("and none when the page turns it off", () => {
		const html = renderToString(<BlogBrowser hero={hero} items={posts} leadPriority={false} />);
		expect(loads(html)).toEqual(["lazy", "lazy", "lazy", "lazy"]);
	});
});

describe("FullBleedVideo's priority", () => {
	const band = (priority?: boolean) =>
		images(
			renderToString(
				<FullBleedVideo
					src="/video/ovens.mp4"
					poster="/images/ovens.webp"
					label="The ovens warming"
					priority={priority}
				/>,
			),
		);

	it("fetches the poster at high priority for a band that opens its page", () => {
		const [poster] = band(true);
		expect(high(poster)).toBe(true);
		expect(eager(poster)).toBe(true);
	});

	it("leaves the poster at the browser's own priority by default, still loading at once", () => {
		const [poster] = band();
		expect(high(poster)).toBe(false);
		expect(eager(poster)).toBe(true);
	});
});
