/**
 * Sitemap cleanup, run after the build writes sitemap.xml.
 *
 * The prerender crawler adds every internal link it follows to the page list,
 * so an in page link like `/services#dry-needling` lands in the sitemap as its
 * own URL, and an index route like `/blog/` lands beside the `/blog` the nav
 * links to. Google ignores fragments, and every page declares its canonical
 * without the trailing slash, so each one is a duplicate of a page already
 * listed. This strips the fragment and the trailing slash from every `<loc>`
 * and keeps the first entry per resulting URL, so a page reached only through
 * a section link or its slashed form still stays listed. The root keeps its
 * slash.
 *
 * A link to a file a site ships from `public/` (a scan, a brochure) lands
 * there the same way. A file is not a page, so any `<loc>` whose last segment
 * ends in an extension is dropped and counted apart.
 */

const URL_BLOCK = /[ \t]*<url>[\s\S]*?<\/url>\s*/g;
const LOC = /<loc>([^<]*)<\/loc>/;
const FILE = /\/[^/]*\.[a-z0-9]+$/i;
const TRAILING_SLASH = /^(\w+:\/\/[^/]+\/.*?[^/])\/+$/;

/** The path of a loc, empty when it is not an absolute URL, so an odd loc passes through. */
function pathOf(loc: string): string {
	try {
		return new URL(loc).pathname;
	} catch {
		return "";
	}
}

export function dedupeSitemap(xml: string): { xml: string; removed: number; files: number } {
	const seen = new Set<string>();
	let removed = 0;
	let files = 0;
	const cleaned = xml.replace(URL_BLOCK, (block) => {
		const match = block.match(LOC);
		if (!match) return block;
		const raw = match[1].split("#")[0];
		const loc = raw.replace(TRAILING_SLASH, "$1");
		if (FILE.test(pathOf(raw))) {
			files++;
			return "";
		}
		if (seen.has(loc)) {
			removed++;
			return "";
		}
		seen.add(loc);
		return block.replace(LOC, () => `<loc>${loc}</loc>`);
	});
	return { xml: cleaned, removed, files };
}
