import { ArrowLeft } from "lucide-react";
import { displayDate } from "../lib/displayDate";
import { ImageFrame } from "../primitives/ImageFrame";
import { type ProseBlock, ProseBlocks } from "../primitives/ProseBlocks";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";
import type { Surface } from "./siteConfig";

export interface BlogPostDoc {
	title: string;
	/** A second line of the title, set under the headline. */
	subtitle?: string;
	description?: string;
	publishedAt: string;
	updatedAt?: string | null;
	author?: string;
	/** Reading time in minutes, when the caller has computed one. */
	readingMinutes?: number;
	/**
	 * The picture the post leads with, under the dateline and above the body,
	 * loaded at once at high priority. It may carry a set of widths
	 * (`sources`, `sizes`, the `ImageSet` every lead picture takes); drawn at
	 * the page's width, its `sizes` defaults to `100vw`.
	 */
	image?: ImageSet & { src: string; alt: string };
	blocks: ProseBlock[];
}

export interface BlogPostProps {
	doc: BlogPostDoc;
	/** Where the "all posts" link goes. Defaults to "/blog". */
	basePath?: string;
	backLabel?: string;
	/** Whether the way back shows. A page with a breadcrumb trail over the post turns it off. Defaults to true. */
	back?: boolean;
	/** The word before the revision date. Defaults to "Updated". */
	updatedLabel?: string;
	/** The words after the reading time's number. Defaults to "min read". */
	minutesLabel?: string;
	/** What a table with no caption is called, for a reader who cannot see it. Defaults to "Table". */
	tableLabel?: string;
	/** Whether the post's description runs as a lead under its headline. Off by default. */
	showDescription?: boolean;
	id?: string;
	className?: string;
	/** The band's background, so adjacent sections never wear the same one. Defaults to the page surface. */
	surface?: Surface;
}

/**
 * A single post: byline, dateline, an optional lead picture, body, and a way
 * back to the archive.
 *
 * The article's own `h1` lives here rather than in a PageHero, because a post
 * title is the content rather than a page banner, and a hero would push 800
 * words of the thing someone came to read below the fold.
 *
 * `dateModified` renders only when the source carries one. A "last updated"
 * line invented at port time would be a freshness claim about writing nobody
 * has touched.
 */
export function BlogPost({
	surface = "default",
	doc,
	basePath = "/blog",
	backLabel = "All posts",
	back = true,
	updatedLabel = "Updated",
	minutesLabel = "min read",
	tableLabel,
	showDescription = false,
	id,
	className,
}: BlogPostProps) {
	const withBase = useWithBase();
	return (
		<article
			className={["section", "blog-post", surface === "alt" && "surface-alt", className]
				.filter(Boolean)
				.join(" ")}
			id={id}
		>
			<div className="wrap bp-wrap">
				{back ? (
					<a className="bp-back" href={withBase(basePath)}>
						<ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
						{backLabel}
					</a>
				) : null}

				<h1 className="bp-title">{doc.title}</h1>
				{doc.subtitle ? (
					<p className="bp-subtitle" role="doc-subtitle">
						{doc.subtitle}
					</p>
				) : null}

				{showDescription && doc.description ? (
					<p className="bp-description">{doc.description}</p>
				) : null}

				<p className="bp-meta">
					{doc.author && <span className="bp-author">{doc.author}</span>}
					<time dateTime={doc.publishedAt}>{displayDate(doc.publishedAt)}</time>
					{doc.updatedAt && doc.updatedAt !== doc.publishedAt && (
						<span className="bp-updated">
							{updatedLabel} {displayDate(doc.updatedAt)}
						</span>
					)}
					{doc.readingMinutes ? (
						<span className="bp-reading">
							{doc.readingMinutes} {minutesLabel}
						</span>
					) : null}
				</p>

				{doc.image ? (
					<ImageFrame
						className="bp-image"
						src={doc.image.src}
						alt={doc.image.alt}
						sources={doc.image.sources}
						sizes={doc.image.sizes}
						priority
					/>
				) : null}

				<ProseBlocks blocks={doc.blocks} className="bp-body" tableLabel={tableLabel} />
			</div>
		</article>
	);
}
