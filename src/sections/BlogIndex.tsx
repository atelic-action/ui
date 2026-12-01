import { displayDate } from "../lib/displayDate";
import { useWithBase } from "../routing/BasePathProvider";
import type { Surface } from "./siteConfig";

export interface BlogIndexItem {
	slug: string;
	title: string;
	description?: string;
	publishedAt: string;
	/** Reading time in minutes, when the caller has computed one. */
	readingMinutes?: number;
}

export interface BlogIndexProps {
	items: BlogIndexItem[];
	/** Base path the slugs hang from. Defaults to "/blog". */
	basePath?: string;
	/** The words after a reading time's number. Defaults to "min read". */
	minutesLabel?: string;
	id?: string;
	className?: string;
	/** The band's background, so adjacent sections never wear the same one. Defaults to the page surface. */
	surface?: Surface;
}

/**
 * The blog listing: every post, newest first, as a plain readable stack
 * rather than a card grid. These are articles, not products, and a list
 * that reads top to bottom suits a small archive better than a grid
 * that pads it out.
 *
 * Every entry is a real anchor to a prerendered page, which is what lets
 * the build's link crawler discover the posts without an explicit page
 * list in the vite config.
 */
export function BlogIndex({
	items,
	basePath = "/blog",
	minutesLabel = "min read",
	id,
	className,
	surface = "default",
}: BlogIndexProps) {
	const withBase = useWithBase();
	return (
		<section
			className={["section", "blog-index", surface === "alt" && "surface-alt", className]
				.filter(Boolean)
				.join(" ")}
			id={id}
		>
			<div className="wrap">
				<ol className="bi-list">
					{items.map((item) => (
						<li className="bi-item" key={item.slug}>
							<a className="bi-link" href={withBase(`${basePath}/${item.slug}`)}>
								<span className="bi-meta">
									<time dateTime={item.publishedAt}>{displayDate(item.publishedAt)}</time>
									{item.readingMinutes ? (
										<span>
											{" "}
											· {item.readingMinutes} {minutesLabel}
										</span>
									) : null}
								</span>
								<h2 className="bi-title">{item.title}</h2>
								{item.description && <p className="bi-excerpt">{item.description}</p>}
							</a>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
