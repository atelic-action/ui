import { relatedPosts } from "../../src/sections";

/** A journal in the order a site would recommend it, most read first. */
const posts = [
	{ slug: "rye", topic: "Bread" },
	{ slug: "cardamom", topic: "Pastry" },
	{ slug: "starter", topic: "Bread" },
	{ slug: "saturday", topic: "The shop" },
	{ slug: "cake-notice", topic: "Pastry" },
	{ slug: "spelt", topic: "Bread" },
	{ slug: "hello" },
];

const slugs = (items: { slug: string }[]) => items.map((item) => item.slug);

describe("relatedPosts", () => {
	it("puts the others on the post's topic first, in the order given", () => {
		expect(slugs(relatedPosts(posts, "starter"))).toEqual(["rye", "spelt", "cardamom"]);
	});

	it("fills from the rest, in the order given, when the topic runs out", () => {
		expect(slugs(relatedPosts(posts, "cardamom", 4))).toEqual([
			"cake-notice",
			"rye",
			"starter",
			"saturday",
		]);
	});

	it("never returns the post itself", () => {
		for (const { slug } of posts) {
			expect(slugs(relatedPosts(posts, slug, posts.length))).not.toContain(slug);
		}
	});

	it("gives a post with no topic the first others in the order given", () => {
		expect(slugs(relatedPosts(posts, "hello"))).toEqual(["rye", "cardamom", "starter"]);
	});

	it("gives a slug it does not know the first posts in the order given", () => {
		expect(slugs(relatedPosts(posts, "missing", 2))).toEqual(["rye", "cardamom"]);
	});

	it("honors the count, and returns fewer only when there are no more", () => {
		expect(relatedPosts(posts, "rye", 1)).toHaveLength(1);
		expect(slugs(relatedPosts(posts, "rye", 1))).toEqual(["starter"]);
		expect(relatedPosts(posts, "rye", 0)).toEqual([]);
		expect(relatedPosts(posts, "rye", 20)).toHaveLength(posts.length - 1);
	});

	it("defaults to three", () => {
		expect(relatedPosts(posts, "saturday")).toHaveLength(3);
	});
});
