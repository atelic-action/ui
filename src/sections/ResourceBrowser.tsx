import { Search, X } from "lucide-react";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { matchesEveryWord, searchWords } from "../lib/searchWords";
import { PageHero, type PageHeroProps } from "./PageHero";
import type { Surface } from "./siteConfig";

/**
 * The opener a browser takes: what `PageHero` draws over the search, so a
 * browser's page can open the way the site's other interior pages do.
 */
export interface ResourceBrowserHero {
	/** The kicker over the title. Left out, the opener has none. */
	eyebrow?: string;
	/** Draws the eyebrow's trailing rule, as `PageHero`'s `eyebrowRule` does. Defaults to true; false sets the kicker alone. */
	eyebrowRule?: boolean;
	/** The page's one `h1`. */
	title: ReactNode;
	/** A line under the title. */
	lead?: ReactNode;
	/**
	 * The opener's ground, as `PageHero`'s `surface`: `alt`, `default`, or
	 * `primary`, the primary fill with its words in `--on-primary`. Defaults
	 * to `alt`. The bands `BlogBrowser` and `FAQBrowser` set under it start on
	 * the ground `firstBandGround` gives, so the first never wears the
	 * opener's.
	 */
	surface?: PageHeroProps["surface"];
}

/**
 * The ground of the first band under a browser's opener, the one its body's
 * bands alternate from: the page surface, `default`, unless the opener itself
 * wears it, when the first band takes `alt`. An opener on `alt` (the
 * default) or on the primary fill is followed by a band on `default`, as it
 * always was. A band counted from zero wears this ground when its place is
 * even and the other when it is odd, so a closing band after the last of
 * `count` bands takes this ground when `count` is even and the other when it
 * is odd.
 * A strip set between the opener and the bands (`afterHero`) is not counted:
 * it is not a band, so the first band's ground is the same with it or
 * without it, as on any page that sets a row of proof under its opener and
 * alternates its bands below as if the row were not there.
 * Count the bands the page draws: a topic or category with nothing under it
 * is left out, a search leaves out the bands it empties, and a blog adds an
 * Other band for posts whose topic is not listed.
 */
export function firstBandGround(heroSurface: ResourceBrowserHero["surface"] = "alt"): Surface {
	return heroSurface === "default" ? "alt" : "default";
}

export interface ResourceBrowserProps<T> {
	/** The page opener over the search: the page's one `h1`, a line under it, and the ground it sits on. */
	hero: ResourceBrowserHero;
	/**
	 * Anything set between the opener and the page's body, such as a row of
	 * proof (a `Marquee` of `ProofFact`s). It shows whatever is searched,
	 * and it is not a band: the body's first band takes the ground
	 * `firstBandGround` gives whether this is filled or not. A strip here
	 * that should stand apart from the opener and the first band leaves
	 * `Marquee`'s `surface` unset, which keeps its own card ground. Left out, nothing is drawn.
	 */
	afterHero?: ReactNode;
	/** Everything the page holds, in the order it shows with no search. */
	items: T[];
	/**
	 * The words of one item a search reads: a question and its answer, a
	 * post's title and description. An item matches when every word typed is
	 * found in one or another of them, in any order, whatever its case or
	 * accents.
	 */
	searchText: (item: T) => Array<string | undefined>;
	/** The field's hint while it is empty. */
	searchPlaceholder?: string;
	/** The field's accessible name. Defaults to "Search". */
	searchLabel?: string;
	/** The clear button's accessible name. Defaults to "Clear search". */
	clearLabel?: string;
	/** A line under the search field, inside the opener, such as a link down the page. */
	underSearch?: (matches: T[], query: string) => ReactNode;
	/** The page's body, drawn from the items that match; every item when nothing is typed. */
	children: (matches: T[], query: string) => ReactNode;
	/** What shows in the body's place when a search matches nothing. Defaults to a plain line naming what was typed. */
	empty?: (query: string) => ReactNode;
	/**
	 * Leaves a search with no matches to the body, which is then drawn with
	 * none and says so in its own way; `empty` is not used. Defaults to false.
	 */
	bodyDrawsEmpty?: boolean;
	/**
	 * A second prefix for the search block's class names, beside `resource`:
	 * with `faq` the block also carries `faq-find`, `faq-search`, and
	 * `faq-search-clear`, the names a page had before it sat on this one.
	 */
	classPrefix?: string;
}

/**
 * A page of things to look through, with a search over them: the opener, a
 * search field under it, and the page's body drawn from whatever matches. The
 * page says what its items are, which of their words a search reads, and how
 * the matches are drawn, so a help page of questions and a blog of posts are
 * the same page with different contents. The opener is `PageHero`, on the
 * ground and with the kicker `hero` names, so the page can open the way the
 * site's other interior pages do.
 *
 * The search is live and local: every item is in the page from the start, a
 * search only hides the ones that do not match, and nothing is fetched. A
 * search reads words, not a phrase: "oven loaf" keeps every item holding
 * both words anywhere in what `searchText` gives, side by side or not, and
 * spaces around or between them change nothing. What the page hands
 * `children`, `underSearch`, and `empty` is the search as typed, trimmed,
 * with each run of spaces made one.
 */
export function ResourceBrowser<T>({
	hero,
	afterHero,
	items,
	searchText,
	searchPlaceholder,
	searchLabel = "Search",
	clearLabel = "Clear search",
	underSearch,
	children,
	empty,
	bodyDrawsEmpty = false,
	classPrefix,
}: ResourceBrowserProps<T>) {
	const classes = (part: string) =>
		classPrefix ? `resource-${part} ${classPrefix}-${part}` : `resource-${part}`;
	const [query, setQuery] = useState("");
	// What was typed as the page shows it back: trimmed, any run of spaces one space.
	const typed = query.trim().replace(/\s+/g, " ");
	const matches = useMemo(() => {
		const words = searchWords(typed);
		if (words.length === 0) return items;
		return items.filter((item) => matchesEveryWord(searchText(item), words));
	}, [items, typed, searchText]);

	// Clearing the search removes the clear button, and the focus it held
	// would fall to the page; it goes back to the field it cleared instead.
	const searchRef = useRef<HTMLInputElement>(null);
	function clearSearch() {
		setQuery("");
		searchRef.current?.focus();
	}

	const opener = (
		<PageHero
			eyebrow={hero.eyebrow}
			eyebrowRule={hero.eyebrowRule}
			title={hero.title}
			lead={hero.lead}
			surface={hero.surface}
		>
			{/* The find block centers on its own reading width under the
			    left-aligned page header: the search field, and a line beneath it. */}
			<div className={classes("find")}>
				<div className={classes("search")}>
					<Search size={18} strokeWidth={1.6} aria-hidden="true" />
					<input
						ref={searchRef}
						type="search"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder={searchPlaceholder}
						aria-label={searchLabel}
					/>
					{query && (
						<button
							type="button"
							className={classes("search-clear")}
							aria-label={clearLabel}
							onClick={clearSearch}
						>
							<X size={16} strokeWidth={2} aria-hidden="true" />
						</button>
					)}
				</div>
				{underSearch?.(matches, typed)}
			</div>
		</PageHero>
	);

	return (
		<>
			{/* Left out, the page keeps the two children it always had, so the ids
			    React derives from their places (a grid's, a band's) are unchanged. */}
			{afterHero == null ? (
				opener
			) : (
				<>
					{opener}
					{afterHero}
				</>
			)}

			{typed && matches.length === 0 && !bodyDrawsEmpty ? (
				<div className="wrap resource-empty">
					{empty ? empty(typed) : <p>No matches for "{typed}".</p>}
				</div>
			) : (
				children(matches, typed)
			)}
		</>
	);
}
