import { hasBase } from "../routing/basePath";

/** One step of a breadcrumb trail: its words, and the page it opens when it is not the current one. */
export interface BreadcrumbItem {
	label: string;
	/**
	 * The step's page: a root absolute path (`/menu`, with or without the
	 * site's base, which is never doubled), a full URL, or a protocol
	 * relative one (`//cdn.example.com/x`, which keeps its host). Anything
	 * else (`menu`, `#reviews`) is read as a path from the site's root in
	 * the structured data, while the link on the page stays as written, so
	 * give one of the three forms. `Breadcrumbs` draws the last step as the
	 * current page and never links it, so a site may give the last step its
	 * own path too, which the structured data then names as that step's page.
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

/**
 * A step's page by its full address, the one its link opens: a full URL as
 * given, a protocol relative one on the origin's protocol, and a path under
 * the origin and its base, which a path that already carries the base (by
 * the rule the page's links use, `hasBase`) is not given twice. The home
 * page is one address however it is written: `/` and the bare base both
 * name the origin and base with a trailing slash.
 */
function absolute(site: URL, href: string): string {
	if (/^[a-z][a-z\d+.-]*:/i.test(href)) return href;
	if (href.startsWith("//")) return `${site.protocol}${href}`;
	const base = site.pathname.replace(/\/+$/, "");
	const path = href.startsWith("/") ? href : `/${href}`;
	let rest = base && hasBase(base, path) ? path.slice(base.length) : path;
	if (rest === "" || /^[?#]/.test(rest)) rest = `/${rest}`;
	return `${site.origin}${base}${rest}`;
}

/** The site's URL, read once; anything short of a full URL with its scheme is refused by name. */
function siteURL(origin: string): URL {
	const refuse = () =>
		new Error(
			`breadcrumbListJSONLD: the origin must be the site's full URL with its scheme, such as "https://example.com"; got ${JSON.stringify(origin)}`,
		);
	if (!/^[a-z][a-z\d+.-]*:\/\//i.test(origin)) throw refuse();
	try {
		return new URL(origin);
	} catch {
		throw refuse();
	}
}

/**
 * The trail as schema.org `BreadcrumbList` data, from the same items a page
 * hands `Breadcrumbs`, each step's page by its full address under `origin`
 * (the site's full URL with its scheme, such as `https://example.com`,
 * which for a site served under a base already ends with it; anything
 * else, `example.com` among them, throws an Error naming this function). A step before the last with no `href` has no page to name, so it is
 * left out and the steps kept are numbered from 1; the last step, the
 * current page, is always kept, with no `item` when it has no `href`, which
 * the format allows for the last step alone. Plain data, with no React and no DOM, so a
 * route's head can build it and write it as `JSON.stringify(...)` in a
 * `application/ld+json` script. A page with no trail writes no script:
 * given no items, the list comes back empty, and an empty
 * `BreadcrumbList` is never put in a head.
 */
export function breadcrumbListJSONLD(items: BreadcrumbItem[], origin: string): BreadcrumbListData {
	const site = siteURL(origin);
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items
			.filter((step, at) => step.href || at === items.length - 1)
			.map((step, at) => ({
				"@type": "ListItem",
				position: at + 1,
				name: step.label,
				...(step.href ? { item: absolute(site, step.href) } : {}),
			})),
	};
}
