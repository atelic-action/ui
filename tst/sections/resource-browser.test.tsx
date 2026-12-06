import { fireEvent, render, screen } from "@testing-library/react";
import {
	firstBandGround,
	ResourceBrowser,
	type ResourceBrowserHero,
} from "../../src/sections/ResourceBrowser";

/** One term of a glossary, with its name and its meaning as two fields a search reads. */
interface Term {
	name: string;
	meaning: string;
}

const terms: Term[] = [
	{ name: "Proof", meaning: "The last rise before the oven, once the loaf is shaped." },
	{ name: "Scoring", meaning: "The cut across a loaf's top." },
	{ name: "Oven spring", meaning: "How far a loaf rises in its first minutes of heat." },
	{ name: "Crumb", meaning: "The inside of a bake." },
	{ name: "Crème fraîche", meaning: "Cultured cream for the tart." },
];

function renderBrowser() {
	return render(
		<ResourceBrowser
			hero={{ title: "Glossary" }}
			items={terms}
			searchText={(term) => [term.name, term.meaning]}
		>
			{(matches) => (
				<ul aria-label="Terms">
					{matches.map((term) => (
						<li key={term.name}>{term.name}</li>
					))}
				</ul>
			)}
		</ResourceBrowser>,
	);
}

/** Types into the search and answers with the names of the terms left showing. */
function searchFor(typed: string) {
	fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), {
		target: { value: typed },
	});
	const list = screen.queryByRole("list", { name: "Terms" });
	return list ? Array.from(list.querySelectorAll("li"), (item) => item.textContent) : [];
}

describe("ResourceBrowser search", () => {
	it("keeps an item holding two words apart in one field", () => {
		renderBrowser();
		expect(searchFor("rise shaped")).toEqual(["Proof"]);
	});

	it("keeps an item holding one word in one field and the other in another", () => {
		renderBrowser();
		expect(searchFor("spring heat")).toEqual(["Oven spring"]);
	});

	it("hides an item that lacks any one of the words", () => {
		renderBrowser();
		// Scoring holds "loaf" but not "oven", so it goes.
		expect(searchFor("oven loaf")).toEqual(["Proof", "Oven spring"]);
		expect(searchFor("loaf zebra")).toEqual([]);
		expect(document.querySelector(".resource-empty")?.textContent).toBe(
			'No matches for "loaf zebra".',
		);
	});

	it("matches the words in any order", () => {
		renderBrowser();
		expect(searchFor("loaf oven")).toEqual(["Proof", "Oven spring"]);
		expect(searchFor("heat spring")).toEqual(["Oven spring"]);
	});

	it("reads leading, trailing, and repeated spaces as nothing, and shows the search back with one space", () => {
		renderBrowser();
		expect(searchFor("  oven    loaf  ")).toEqual(["Proof", "Oven spring"]);
		expect(searchFor("   ")).toHaveLength(terms.length);
		searchFor("  loaf    zebra ");
		expect(document.querySelector(".resource-empty")?.textContent).toBe(
			'No matches for "loaf zebra".',
		);
	});

	it("matches a single word as before, inside a longer word and whatever its case", () => {
		renderBrowser();
		expect(searchFor("LOAF")).toEqual(["Proof", "Scoring", "Oven spring"]);
		expect(searchFor("crum")).toEqual(["Crumb"]);
		expect(searchFor("")).toHaveLength(terms.length);
	});

	it("matches whatever the accents, typed or written", () => {
		renderBrowser();
		expect(searchFor("creme fraiche")).toEqual(["Crème fraîche"]);
		expect(searchFor("CRÈME")).toEqual(["Crème fraîche"]);
	});
});

/** Renders a browser under the given opener and answers its band and its kicker. */
function renderOpener(hero: ResourceBrowserHero) {
	render(
		<ResourceBrowser hero={hero} items={terms} searchText={(term) => [term.name]}>
			{() => null}
		</ResourceBrowser>,
	);
	const band = screen.getByRole("heading", { level: 1 }).closest("section") as HTMLElement;
	const kicker = hero.eyebrow ? screen.getByText(hero.eyebrow) : null;
	return { band, kicker };
}

describe("ResourceBrowser opener", () => {
	it("opens on the alternate ground with the kicker's rule when the hero names neither", () => {
		const { band, kicker } = renderOpener({ eyebrow: "Words", title: "Glossary" });
		expect(band).toHaveClass("page-hero");
		expect(band).not.toHaveClass("surface-default");
		expect(band).not.toHaveClass("on-primary");
		expect(band).not.toHaveAttribute("data-ground");
		expect(kicker).not.toHaveClass("no-rule");
	});

	it("passes a primary ground and a kicker with no rule through to the page hero", () => {
		const { band, kicker } = renderOpener({
			eyebrow: "Words",
			eyebrowRule: false,
			title: "Glossary",
			surface: "primary",
		});
		expect(band).toHaveAttribute("data-ground", "primary");
		expect(band).toHaveClass("on-primary");
		expect(kicker).toHaveClass("no-rule");
	});

	it("passes the page surface through to the page hero", () => {
		const { band } = renderOpener({ title: "Glossary", surface: "default" });
		expect(band).toHaveClass("surface-default");
		expect(band).not.toHaveAttribute("data-ground");
	});
});

describe("firstBandGround", () => {
	it("starts the bands on the page surface under an alternate, primary, or unset opener", () => {
		expect(firstBandGround()).toBe("default");
		expect(firstBandGround("alt")).toBe("default");
		expect(firstBandGround("primary")).toBe("default");
	});

	it("starts the bands on the alternate ground under an opener on the page surface", () => {
		expect(firstBandGround("default")).toBe("alt");
	});
});
