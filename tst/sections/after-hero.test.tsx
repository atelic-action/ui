import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { BlogBrowser, FAQBrowser, ResourceBrowser } from "../../src/sections";
import type { BlogIndexItem } from "../../src/sections/BlogIndex";
import type { FAQCategory } from "../../src/sections/FAQBrowser";

/*
 * The slot between a browser's opener and its body: a row of proof set
 * under the opener, drawn whatever is searched, and never counted as a band,
 * so the body's grounds are the ones they would be without it.
 */
const strip = <aside aria-label="Proof">Twelve years on Alder Street</aside>;

const posts: BlogIndexItem[] = [
	{ slug: "rye", title: "Why rye", publishedAt: "2026-01-02", topic: "Bread" },
	{ slug: "buns", title: "Morning buns", publishedAt: "2026-01-03", topic: "Pastry" },
];

const categories: FAQCategory[] = [
	{
		id: "orders",
		title: "Orders",
		items: [
			{
				id: "cake",
				question: "Do you take cake orders?",
				answer: "Yes, with two days' notice.",
				answerText: "Yes, with two days' notice.",
			},
		],
	},
];

/** Whether the strip sits after the opener and before the first heading of the body. */
function stripBetween(container: HTMLElement, bodyHeading: string) {
	const opener = screen.getByRole("heading", { level: 1 }).closest("section") as HTMLElement;
	const proof = screen.getByRole("complementary", { name: "Proof" });
	const body = screen.getByRole("heading", { name: bodyHeading });
	const follows = (a: Node, b: Node) =>
		Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
	expect(container.contains(proof)).toBe(true);
	return follows(opener, proof) && !opener.contains(proof) && follows(proof, body);
}

describe("a browser's afterHero", () => {
	it("sits between ResourceBrowser's opener and its body, and stays through a search", () => {
		const { container } = render(
			<ResourceBrowser
				hero={{ title: "Glossary" }}
				afterHero={strip}
				items={["Proof", "Crumb"]}
				searchText={(term) => [term]}
			>
				{(matches) => (
					<section>
						<h2>Terms</h2>
						{matches.join(", ")}
					</section>
				)}
			</ResourceBrowser>,
		);
		expect(stripBetween(container, "Terms")).toBe(true);
		fireEvent.change(screen.getByRole("searchbox"), { target: { value: "nothing like it" } });
		expect(screen.getByRole("complementary", { name: "Proof" })).toBeInTheDocument();
	});

	it("is passed through by BlogBrowser and FAQBrowser", () => {
		const blog = render(
			<BlogBrowser hero={{ title: "Journal" }} afterHero={strip} items={posts} />,
		);
		expect(stripBetween(blog.container, "Why rye")).toBe(true);
		blog.unmount();
		const faq = render(
			<FAQBrowser hero={{ title: "Help" }} afterHero={strip} categories={categories} />,
		);
		expect(stripBetween(faq.container, "Orders")).toBe(true);
	});

	it("leaves every band's ground as it is without it", () => {
		const grounds = (html: string) =>
			Array.from(html.matchAll(/<section class="([^"]*)"/g), (match) => match[1]);
		for (const surface of [undefined, "default", "primary"] as const) {
			const hero = { title: "Journal", surface };
			const without = renderToString(
				<BlogBrowser hero={hero} items={posts} topics={["Bread", "Pastry"]} />,
			);
			const filled = renderToString(
				<BlogBrowser hero={hero} items={posts} topics={["Bread", "Pastry"]} afterHero={strip} />,
			);
			expect(grounds(filled)).toEqual(grounds(without));
			const faqWithout = renderToString(<FAQBrowser hero={hero} categories={categories} />);
			const faqFilled = renderToString(
				<FAQBrowser hero={hero} categories={categories} afterHero={strip} />,
			);
			expect(grounds(faqFilled)).toEqual(grounds(faqWithout));
			expect(faqFilled.match(/class="faq-cats[^"]*"/)?.[0]).toBe(
				faqWithout.match(/class="faq-cats[^"]*"/)?.[0],
			);
		}
	});

	it("draws exactly the page it drew before when left out", () => {
		const hero = { title: "Journal", surface: "default" as const };
		const page = renderToString(<BlogBrowser hero={hero} items={posts} />);
		expect(page).not.toContain("Proof");
		// The grid's id comes from its place among the page's children, which an empty slot keeps.
		expect(page).toContain('id="grid-layout_R_a_"');
	});
});
