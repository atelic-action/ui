import type { ReactNode } from "react";
import { displayDate } from "../lib/displayDate";
import { SectionHeading } from "../primitives";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";
import { HighlightGrid } from "./HighlightGrid";
import type { Surface } from "./siteConfig";

export interface BlogIndexItem {
	slug: string;
	title: string;
	/** A second line of the title, set under it: "Choosing the Right Solution for Your Home". */
	subtitle?: string;
	description?: string;
	publishedAt: string;
	/** Reading time in minutes, when the caller has computed one. */
	readingMinutes?: number;
	/**
	 * The post's picture, shown by the `rows` and `cards` layouts. It may
	 * carry a set of widths (`sources`, `sizes`), which its card draws as
	 * `HighlightCard` does.
	 */
	image?: ImageSet & { src: string; alt: string };
	/** What the post is about, one of a site's few topics; `relatedPosts` reads it. */
	topic?: string;
	/** The post's page, when it is not `basePath` and the slug. */
	href?: string;
}

export interface BlogIndexProps {
	items: BlogIndexItem[];
	/** Base path the slugs hang from. Defaults to "/blog". */
	basePath?: string;
	/**
	 * How the posts are set. `list` (the default) is a plain stack of words;
	 * `rows` is one wide card a post, its picture beside its words; `cards`
	 * is a grid of cards, each picture over its words. Every post on a page
	 * takes the one shape.
	 */
	layout?: "list" | "rows" | "cards";
	/** A small label over the heading. Shown with `title`. */
	eyebrow?: string;
	/** A heading over the posts, for a band of a few posts on another page. An archive page leaves it out. */
	title?: ReactNode;
	/** A line or two under the heading. */
	lead?: ReactNode;
	/** For `cards`: cards per row from 700px up. Defaults to 3. */
	columns?: 2 | 3;
	/** For `rows` and `cards`: rows shown before a button reveals the rest. Left out, every post shows. */
	visibleRows?: number;
	/** The button's words while posts wait. Defaults to "Show all". */
	showAllLabel?: string;
	/** The button's words while every post shows. Defaults to "Show fewer". */
	showFewerLabel?: string;
	/** Whether a post's description shows. Defaults to true. */
	descriptions?: boolean;
	/** The words after a reading time's number. Defaults to "min read". */
	minutesLabel?: string;
	/** The list's accessible name, when there is no heading. */
	ariaLabel?: string;
	/**
	 * For `rows` and `cards`: loads the first post's picture at once and at
	 * high fetch priority, for a list that opens its page (`BlogBrowser` sets
	 * it on its first band). Defaults to false, right for a band of posts
	 * lower on a page.
	 */
	leadPriority?: boolean;
	/**
	 * The heading level of each post's title. Defaults to 3 under the band's
	 * own `title` and 2 without one; a band with no heading that sits under
	 * another band's heading says its level here.
	 */
	headingLevel?: 2 | 3;
	id?: string;
	className?: string;
	/** The band's background, so adjacent sections never wear the same one. Defaults to the page surface. */
	surface?: Surface;
}

/**
 * The posts that go with one post: the others on its topic first, in the
 * order given, then the rest in the order given until there are `count`. A
 * site passes its posts in the order it would recommend them (most read
 * first, say), so a post with no neighbors on its topic still gets that
 * order's first few. `items` is every post, the one named by `slug`
 * included: its topic is read from its own entry, and it is never returned.
 */
export function relatedPosts<T extends Pick<BlogIndexItem, "slug" | "topic">>(
	items: T[],
	slug: string,
	count = 3,
): T[] {
	const self = items.find((item) => item.slug === slug);
	const others = items.filter((item) => item.slug !== slug);
	const same = self?.topic ? others.filter((item) => item.topic === self.topic) : [];
	const rest = others.filter((item) => !same.includes(item));
	return [...same, ...rest].slice(0, Math.max(0, count));
}

/**
 * The blog listing: every post, each a real anchor to a prerendered page,
 * which is what lets the build's link crawler discover the posts without an
 * explicit page list in the vite config.
 *
 * Three shapes. `list` is a plain readable stack of words, which suits a
 * small archive with no pictures. `rows` and `cards` lead with each post's
 * picture, in the package's `HighlightCard`: a wide card a row, or a grid of
 * cards. With a `title` the same section is a band of a few posts on another
 * page, such as the related posts under one.
 */
export function BlogIndex({
	items,
	basePath = "/blog",
	layout = "list",
	eyebrow,
	title,
	lead,
	columns = 3,
	visibleRows,
	showAllLabel,
	showFewerLabel,
	descriptions = true,
	minutesLabel = "min read",
	ariaLabel,
	leadPriority = false,
	headingLevel,
	id,
	className,
	surface = "default",
}: BlogIndexProps) {
	const withBase = useWithBase();
	const pageOf = (item: BlogIndexItem) => item.href ?? `${basePath}/${item.slug}`;
	const classes = ["blog-index", className].filter(Boolean).join(" ");
	const itemLevel = headingLevel ?? (title ? 3 : 2);

	if (layout !== "list") {
		return (
			<HighlightGrid
				className={classes}
				id={id}
				surface={surface}
				eyebrow={eyebrow}
				title={title}
				lead={lead}
				layout={layout === "rows" ? "wide" : "stacked"}
				columns={layout === "rows" ? 1 : columns}
				visibleRows={visibleRows}
				showAllLabel={showAllLabel}
				showFewerLabel={showFewerLabel}
				cardHeadingLevel={headingLevel}
				ariaLabel={ariaLabel}
				leadPriority={leadPriority}
				items={items.map((item) => ({
					id: item.slug,
					title: item.title,
					body: item.subtitle,
					detail: descriptions ? item.description : undefined,
					meta: (
						<>
							<time dateTime={item.publishedAt}>{displayDate(item.publishedAt)}</time>
							{item.readingMinutes ? ` · ${item.readingMinutes} ${minutesLabel}` : null}
						</>
					),
					image: item.image,
					href: pageOf(item),
				}))}
			/>
		);
	}

	return (
		<section
			className={["section", classes, surface === "alt" && "surface-alt"].filter(Boolean).join(" ")}
			id={id}
		>
			<div className="wrap">
				{title ? <SectionHeading eyebrow={eyebrow} title={title} lead={lead} /> : null}
				<ol className="bi-list" aria-label={ariaLabel}>
					{items.map((item) => (
						<li className="bi-item" key={item.slug}>
							<a className="bi-link" href={withBase(pageOf(item))}>
								<span className="bi-meta">
									<time dateTime={item.publishedAt}>{displayDate(item.publishedAt)}</time>
									{item.readingMinutes ? (
										<span>
											{" "}
											· {item.readingMinutes} {minutesLabel}
										</span>
									) : null}
								</span>
								{/* biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rule 21) */}
								<div className="bi-title" role="heading" aria-level={itemLevel}>
									{item.title}
								</div>
								{item.subtitle && <p className="bi-subtitle">{item.subtitle}</p>}
								{descriptions && item.description && (
									<p className="bi-excerpt">{item.description}</p>
								)}
							</a>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
