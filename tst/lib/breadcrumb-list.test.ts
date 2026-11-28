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

	it("keeps a full URL as given and names a step with no page without one", () => {
		const steps = breadcrumbListJSONLD(
			[{ label: "Partners", href: "https://partners.example.com/" }, { label: "Bread" }],
			"https://example.com",
		).itemListElement;
		expect(steps[0].item).toBe("https://partners.example.com/");
		expect(steps[1]).toEqual({ "@type": "ListItem", position: 2, name: "Bread" });
	});

	it("serializes to the JSON a head script holds", () => {
		const data = breadcrumbListJSONLD([{ label: "Home", href: "/" }], "https://example.com");
		expect(JSON.parse(JSON.stringify(data))).toEqual(data);
	});
});
