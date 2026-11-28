import { breadcrumbListJSONLD } from "../../src/sections";

describe("breadcrumbListJSONLD", () => {
	it("numbers the steps and names each page by its full address", () => {
		expect(
			breadcrumbListJSONLD(
				[
					{ label: "Home", href: "/" },
					{ label: "Menu", href: "/menu" },
					{ label: "Bread", href: "/menu/bread" },
				],
				"https://example.com",
			),
		).toEqual({
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
				{ "@type": "ListItem", position: 2, name: "Menu", item: "https://example.com/menu" },
				{ "@type": "ListItem", position: 3, name: "Bread", item: "https://example.com/menu/bread" },
			],
		});
	});

	it("reads an origin with a trailing slash or a base the same way", () => {
		const [home, menu] = breadcrumbListJSONLD(
			[
				{ label: "Home", href: "/" },
				{ label: "Menu", href: "menu" },
			],
			"https://example.com/proto/",
		).itemListElement;
		expect(home.item).toBe("https://example.com/proto/");
		expect(menu.item).toBe("https://example.com/proto/menu");
	});

	it("keeps a full URL as given and names a last step with no page without one", () => {
		const steps = breadcrumbListJSONLD(
			[{ label: "Partners", href: "https://partners.example.com/" }, { label: "Bread" }],
			"https://example.com",
		).itemListElement;
		expect(steps[0].item).toBe("https://partners.example.com/");
		expect(steps[1]).toEqual({ "@type": "ListItem", position: 2, name: "Bread" });
	});

	it("keeps a protocol relative address on its own host", () => {
		const [step] = breadcrumbListJSONLD(
			[{ label: "Menu", href: "//cdn.example.com/x" }],
			"https://example.com/proto",
		).itemListElement;
		expect(step.item).toBe("https://cdn.example.com/x");
	});

	it("never gives a path the origin's base twice", () => {
		const steps = breadcrumbListJSONLD(
			[
				{ label: "Home", href: "/proto" },
				{ label: "Menu", href: "/proto/menu" },
				{ label: "Hours", href: "/proto#hours" },
				{ label: "Protocol", href: "/protocol" },
			],
			"https://example.com/proto/",
		).itemListElement;
		expect(steps.map((step) => step.item)).toEqual([
			"https://example.com/proto/",
			"https://example.com/proto/menu",
			"https://example.com/proto/#hours",
			"https://example.com/proto/protocol",
		]);
	});

	it("names the home page one address however it is written", () => {
		const under = breadcrumbListJSONLD(
			[
				{ label: "Home", href: "/" },
				{ label: "Home again", href: "/proto" },
				{ label: "Home once more", href: "/proto/" },
			],
			"https://example.com/proto",
		).itemListElement;
		expect(new Set(under.map((step) => step.item))).toEqual(
			new Set(["https://example.com/proto/"]),
		);
		const [root] = breadcrumbListJSONLD(
			[{ label: "Home", href: "/" }],
			"https://example.com",
		).itemListElement;
		expect(root.item).toBe("https://example.com/");
	});

	it("reads any other href as a path from the site's root", () => {
		const steps = breadcrumbListJSONLD(
			[
				{ label: "Menu", href: "menu" },
				{ label: "Reviews", href: "#reviews" },
			],
			"https://example.com/proto",
		).itemListElement;
		expect(steps.map((step) => step.item)).toEqual([
			"https://example.com/proto/menu",
			"https://example.com/proto/#reviews",
		]);
	});

	it("leaves out a step before the last with no page, numbering the rest from 1", () => {
		expect(
			breadcrumbListJSONLD(
				[
					{ label: "Home", href: "/" },
					{ label: "Menu" },
					{ label: "Bread", href: "/menu/bread" },
					{ label: "Sourdough" },
				],
				"https://example.com",
			).itemListElement,
		).toEqual([
			{ "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
			{ "@type": "ListItem", position: 2, name: "Bread", item: "https://example.com/menu/bread" },
			{ "@type": "ListItem", position: 3, name: "Sourdough" },
		]);
	});

	it("serializes to the JSON a head script holds", () => {
		const data = breadcrumbListJSONLD([{ label: "Home", href: "/" }], "https://example.com");
		expect(JSON.parse(JSON.stringify(data))).toEqual(data);
	});

	it("refuses an origin that is not a full URL, by name", () => {
		for (const origin of ["example.com", "localhost:3000", "/proto", ""]) {
			expect(() => breadcrumbListJSONLD([{ label: "Home", href: "/" }], origin)).toThrow(
				/^breadcrumbListJSONLD: the origin must be the site's full URL with its scheme/,
			);
		}
		expect(() => breadcrumbListJSONLD([], "example.com")).toThrow(/breadcrumbListJSONLD/);
	});
});
