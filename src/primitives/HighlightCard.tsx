import type { ReactNode } from "react";
import { newTabProps } from "../lib/newTabProps";
import { frameSizes, PICTURE_FRAMES } from "../lib/pictures";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";
import { ImageFrame } from "./ImageFrame";

/**
 * How wide each layout draws its picture, the `sizes` a set takes when it
 * names none: the 112px square, the stacked picture across a card (the
 * column on a phone, at most 460px in a grid), and the wide card's 320px
 * column (the card's width below 560px). The wide picture covers a column as
 * tall as the card, so a landscape picture is drawn wider than 320px there;
 * `pictureSet` with `PICTURE_FRAMES.cardWide` gives a set that drawn width.
 */
const CARD_SIZES = {
	compact: frameSizes(PICTURE_FRAMES.cardCompact),
	stacked: frameSizes(PICTURE_FRAMES.cardStacked),
	wide: frameSizes(PICTURE_FRAMES.cardWide),
} as const;

/** One link inside a card, a row under its text: e.g. a page beneath the one the card names. */
export interface HighlightCardLink {
	label: string;
	/** The row's page. Left out, the row is plain words with no arrow. */
	href?: string;
	/** Opens in a new tab, except on mailto, tel, and sms links, and says so to a screen reader. */
	external?: boolean;
}

/** What `HighlightCard` takes: its words, its picture, its page, and its shape. */
export interface HighlightCardProps {
	/** The card's name, a heading by role at `headingLevel`. */
	title: ReactNode;
	/** A small line above the title, e.g. a topic. */
	eyebrow?: ReactNode;
	/** A small pill beside the title, e.g. "New" or "Most asked for"; it is not part of the heading's name. */
	badge?: ReactNode;
	/** The first line of the body, in the page's ink (the softer ink in the wide layout). */
	body?: ReactNode;
	/** A second, quieter line of the body. */
	detail?: ReactNode;
	/** A small line last, e.g. a date or a reading time. */
	meta?: ReactNode;
	/**
	 * Links set as rows under the text, each with an arrow at its end. With
	 * links the card is never one link (links may not nest): the title is
	 * the link to `href` instead.
	 */
	links?: HighlightCardLink[];
	/**
	 * The card's shape. Defaults to `compact`: a small square picture beside
	 * the text. `wide` gives the picture a column of its own, filled edge to
	 * edge, beside a larger title, and sets the picture over the text on a
	 * narrow screen. A wide card is never one link: its title is the link to
	 * `href`, and its picture a second way to it for the pointer only, out of
	 * the tab order and silent to a screen reader. `stacked` sets the picture
	 * across the top of the card at every width, the text under it, for a row
	 * of cards that lead with their pictures; like a compact card it is the
	 * link as a whole when it has no `links`.
	 */
	layout?: "compact" | "wide" | "stacked";
	/**
	 * The picture: a small square beside the text, the wide layout's column,
	 * or the stacked layout's top. It may carry a set of widths (`sources`,
	 * `sizes`, the `ImageSet` every picture takes), so a phone fetches a
	 * phone's cut; its `sizes` defaults to how wide the layout draws it (112px
	 * compact, at most 460px stacked, 320px wide, a phone's column below).
	 * Without `sources` the card draws `src` alone.
	 */
	image?: ImageSet & { src: string; alt: string };
	/** The shot brief drawn in the picture's place while there is no `image`; with neither, the card has no picture. */
	placeholder?: string;
	/**
	 * Loads the picture at once and at high fetch priority, for the one card
	 * whose picture can be the largest thing a phone paints first: the first
	 * card of a list that opens its page. Defaults to false, so the picture
	 * waits until it nears the screen.
	 */
	priority?: boolean;
	/**
	 * The card's page. A compact card with no `links` becomes the link as a
	 * whole; a wide card, or one with `links`, links its title. Without it
	 * the card is plain.
	 */
	href?: string;
	/** Opens `href` in a new tab, except on mailto, tel, and sms links, and says so to a screen reader. */
	external?: boolean;
	/** The words a screen reader hears after a link that opens in a new tab. Defaults to "opens in a new tab". */
	newTabLabel?: string;
	/** The title's heading level. Defaults to 3, under a section's own title. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	className?: string;
}

/**
 * A card that lifts out one thing: an eyebrow, a title, a line or two of
 * body, and a meta line, with a small square picture beside them or none at
 * all, or, in the `wide` layout, a picture column of its own beside a
 * larger title, a badge, and rows of links. Given `href` a compact card
 * with no links is the link as a whole; otherwise its title is the link,
 * since links may not nest. The picture goes through `ImageFrame` (base
 * path aware, lazy unless `priority`, the shot brief while there is none),
 * and a brief is silent to a screen reader, so it never joins a linked
 * card's name.
 */
export function HighlightCard({
	title,
	eyebrow,
	badge,
	body,
	detail,
	meta,
	links,
	layout = "compact",
	image,
	placeholder,
	priority = false,
	href,
	external,
	newTabLabel = "opens in a new tab",
	headingLevel = 3,
	className,
}: HighlightCardProps) {
	const withBase = useWithBase();
	const wide = layout === "wide";
	const picture = Boolean(image || placeholder);
	const hasLinks = Boolean(links && links.length > 0);
	const wholeLink = Boolean(href) && !wide && !hasLinks;
	const stacked = layout === "stacked";
	const classes = [
		"highlight-card",
		picture && "has-picture",
		wide && "is-wide",
		stacked && "is-stacked",
		className,
	]
		.filter(Boolean)
		.join(" ");
	const tab = newTabProps(href ?? "", external);
	const told = (opens: boolean) =>
		opens ? <span className="visually-hidden">, {newTabLabel}</span> : null;

	const frame = (
		<ImageFrame
			src={image?.src}
			alt={image?.alt}
			sources={image?.sources}
			sizes={image?.sizes || CARD_SIZES[layout]}
			placeholder={placeholder}
			aspectRatio={wide || stacked ? undefined : "1/1"}
			priority={priority}
		/>
	);
	// In a wide card with a page the picture is a second way to it, for the
	// pointer only: out of the tab order and silent, so the title is the one
	// link a keyboard and a screen reader meet.
	let media: ReactNode = null;
	if (picture && wide && href) {
		// biome-ignore-start lint/a11y/useAnchorContent: the title is this link's named twin; this one is hidden from assistive technology on purpose
		media = (
			<a
				className="highlight-card-media"
				href={withBase(href)}
				{...tab}
				tabIndex={-1}
				aria-hidden="true"
			>
				{frame}
			</a>
		);
		// biome-ignore-end lint/a11y/useAnchorContent: the hidden twin ends here
	} else if (picture) {
		media = (
			<div className="highlight-card-media" aria-hidden={image ? undefined : true}>
				{frame}
			</div>
		);
	}

	const heading = (
		// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
		<div className="highlight-card-title" role="heading" aria-level={headingLevel}>
			{href && !wholeLink ? (
				<a className="highlight-card-title-link" href={withBase(href)} {...tab}>
					{title}
					{told(Boolean(tab.target))}
				</a>
			) : (
				title
			)}
		</div>
	);

	const inner = (
		<>
			{media}
			<div className="highlight-card-text">
				{eyebrow && <span className="highlight-card-eyebrow">{eyebrow}</span>}
				{badge ? (
					<div className="highlight-card-head">
						{heading}
						<span className="highlight-card-badge">{badge}</span>
					</div>
				) : (
					heading
				)}
				{body && <span className="highlight-card-body">{body}</span>}
				{detail && <span className="highlight-card-detail">{detail}</span>}
				{meta && <span className="highlight-card-meta">{meta}</span>}
				{hasLinks && (
					<ul className="highlight-card-links">
						{links?.map((link, at) => {
							if (!link.href) {
								return (
									// biome-ignore lint/suspicious/noArrayIndexKey: two rows may share words; rows never reorder
									<li key={at}>
										<span className="highlight-card-link">{link.label}</span>
									</li>
								);
							}
							const opens = newTabProps(link.href, link.external);
							return (
								// biome-ignore lint/suspicious/noArrayIndexKey: two rows may share words; rows never reorder
								<li key={at}>
									<a className="highlight-card-link" href={withBase(link.href)} {...opens}>
										<span>
											{link.label}
											{told(Boolean(opens.target))}
										</span>
										<span className="highlight-card-arrow" aria-hidden="true">
											→
										</span>
									</a>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</>
	);
	if (wholeLink && href) {
		return (
			<a className={classes} href={withBase(href)} {...tab}>
				{inner}
				{told(Boolean(tab.target))}
			</a>
		);
	}
	return <div className={classes}>{inner}</div>;
}
