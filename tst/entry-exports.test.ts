import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The names a site imports for the pieces of 9.13.0, values and types alike,
 * each from the entry it belongs to. Types are erased at run time, so the
 * entry's index file is read for the name rather than the module imported.
 */
const EXPECTED: Record<string, string[]> = {
	sections: [
		"Breadcrumbs",
		"BreadcrumbsProps",
		"BreadcrumbItem",
		"BreadcrumbListData",
		"BreadcrumbListElement",
		"breadcrumbListJSONLD",
		"FeatureDetail",
		"FeatureDetailProps",
		"FeatureDetailLink",
		"LinkColumns",
		"LinkColumnsProps",
		"LinkColumn",
		"LinkColumnLink",
		"LinkColumnMore",
		"LinkRow",
		"LinkRowProps",
		"Marquee",
		"MarqueeProps",
		"ReviewCarousel",
		"ReviewCarouselProps",
		"CalloutPanel",
		"CalloutPanelItem",
		"CalloutPanelProps",
	],
	primitives: ["HighlightCard", "HighlightCardProps", "HighlightCardLink"],
};

function namesExportedBy(entry: string): Set<string> {
	const source = readFileSync(join(import.meta.dirname, "..", "src", entry, "index.ts"), "utf8");
	const names = new Set<string>();
	for (const block of source.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
		for (const raw of block[1].split(",")) {
			const item = raw.trim().replace(/^type\s+/, "");
			if (item) names.add(item.split(/\s+as\s+/).pop() ?? item);
		}
	}
	return names;
}

describe("the entries", () => {
	it.each(Object.entries(EXPECTED))(
		"the %s entry exports every name its pieces take",
		(entry, names) => {
			const exported = namesExportedBy(entry);
			expect(names.filter((name) => !exported.has(name))).toEqual([]);
		},
	);
});
