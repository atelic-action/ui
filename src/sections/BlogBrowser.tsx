import type { ReactNode } from "react";
import { BlogIndex, type BlogIndexItem, type BlogIndexProps } from "./BlogIndex";
import { ResourceBrowser } from "./ResourceBrowser";

export interface BlogBrowserProps
	extends Pick<
		BlogIndexProps,
		| "basePath"
		| "layout"
		| "columns"
		| "visibleRows"
		| "showAllLabel"
		| "showFewerLabel"
		| "descriptions"
		| "minutesLabel"
		| "surface"
	> {
	/** The page opener over the search: the page's one `h1` and a line under it. */
	hero: { eyebrow?: string; title: ReactNode; lead?: ReactNode };
	/** Every post, in the order the page shows them with no search. */
	items: BlogIndexItem[];
	/** The field's hint while it is empty. */
	searchPlaceholder?: string;
	/** The field's accessible name, which also names the list of posts. Defaults to "Search posts". */
	searchLabel?: string;
	/** The clear button's accessible name. Defaults to "Clear search". */
	clearLabel?: string;
	/** The list's accessible name. Defaults to "Posts". */
	listLabel?: string;
	/** What shows when a search matches no post. Defaults to a plain line naming what was typed. */
	empty?: (query: string) => ReactNode;
}

/** A search reads a post's title, subtitle, description, and topic. */
const searchText = (item: BlogIndexItem) => [
	item.title,
	item.subtitle,
	item.description,
	item.topic,
];

/**
 * A blog's own page: the opener, a search over the posts, and the posts in
 * one shape. It is `ResourceBrowser` holding a `BlogIndex`, so it is the same
 * page a help page of questions sits on, with posts in place of questions.
 * While a search is typed every match shows, none held behind the Show All
 * button.
 */
export function BlogBrowser({
	hero,
	items,
	layout = "cards",
	visibleRows,
	searchPlaceholder,
	searchLabel = "Search posts",
	clearLabel,
	listLabel = "Posts",
	empty,
	...index
}: BlogBrowserProps) {
	return (
		<ResourceBrowser
			hero={hero}
			items={items}
			searchText={searchText}
			searchPlaceholder={searchPlaceholder}
			searchLabel={searchLabel}
			clearLabel={clearLabel}
			empty={empty}
		>
			{(matches, query) => (
				<BlogIndex
					{...index}
					items={matches}
					layout={layout}
					visibleRows={query ? undefined : visibleRows}
					ariaLabel={listLabel}
				/>
			)}
		</ResourceBrowser>
	);
}
