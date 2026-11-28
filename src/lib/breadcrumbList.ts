/** One step of a breadcrumb trail: its words, and the page it opens when it is not the current one. */
export interface BreadcrumbItem {
	label: string;
	/**
	 * The step's page, a root absolute path or a full URL. `Breadcrumbs`
	 * draws the last step as the current page and never links it, so a site
	 * may give the last step its own path too, which the structured data
	 * then names as that step's page.
	 */
	href?: string;
}

/** One step of the schema.org trail. */
export interface BreadcrumbListElement {
	"@type": "ListItem";
	position: number;
	name: string;
	item?: string;
}

/** The schema.org `BreadcrumbList` a site puts in its head as JSON-LD. */
export interface BreadcrumbListData {
	"@context": "https://schema.org";
	"@type": "BreadcrumbList";
	itemListElement: BreadcrumbListElement[];
}

/** A step's page by its full address: a full URL as given, a path under the origin, the root with its slash. */
function absolute(origin: string, href: string): string {
	if (/^[a-z][a-z\d+.-]*:/i.test(href)) return href;
	const base = origin.replace(/\/+$/, "");
	const path = href.startsWith("/") ? href : `/${href}`;
	return path === "/" ? `${base}/` : `${base}${path}`;
}

/**
 * The trail as schema.org `BreadcrumbList` data, from the same items a page
 * hands `Breadcrumbs`, each step's page by its full address under `origin`
 * (the site's URL, which for a site served under a base already ends with
 * it). A step with no `href` is named with no `item`, which the format
 * allows for the current page. Plain data, with no React and no DOM, so a
 * route's head can build it and write it as `JSON.stringify(...)` in a
 * `application/ld+json` script.
 */
export function breadcrumbListJSONLD(items: BreadcrumbItem[], origin: string): BreadcrumbListData {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((step, at) => ({
			"@type": "ListItem",
			position: at + 1,
			name: step.label,
			...(step.href ? { item: absolute(origin, step.href) } : {}),
		})),
	};
}
