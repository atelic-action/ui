import type { ReactNode } from "react";
import { newTabProps } from "../lib/newTabProps";
import { frameSizes, PICTURE_FRAMES } from "../lib/pictures";
import { Eyebrow, Lead } from "../primitives";
import { PrimaryButton, SecondaryButton } from "../primitives/CallToAction";
import { ImageFrame } from "../primitives/ImageFrame";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";
import type { SiteConfig, Surface } from "./siteConfig";

/** How wide the picture is drawn, the `sizes` a set takes when it names none: a phone's column, half the page (at most 640px) from 900px. */
const PICTURE_SIZES = frameSizes(PICTURE_FRAMES.closing);

/**
 * The picture `CTASection` sets beside its words. It may carry a set of
 * widths (`sources`, `sizes`, the `ImageSet` every picture takes), so a phone
 * fetches a phone's cut; its `sizes` defaults to how wide the band draws it.
 * Without `sources` the band draws `src` alone.
 */
export interface CTASectionImage extends ImageSet {
	src: string;
	/**
	 * What the picture shows, words drawn into it included; with `href` it is
	 * also the link's accessible name.
	 */
	alt: string;
	/**
	 * The file's own width and height in pixels. With both, the frame holds
	 * the file's shape before it arrives (no layout shift); without them it
	 * takes the file's shape once it loads. Either way the picture is never
	 * cropped. Defaults to none.
	 */
	width?: number;
	height?: number;
	/**
	 * Makes the whole picture a link to this address, for artwork a reader
	 * will try to press (a button drawn into it). Defaults to none: a plain
	 * picture.
	 */
	href?: string;
	/**
	 * With `href`, opens an outside address in a new tab with
	 * `rel="noopener"` (a `mailto:`, `tel:`, or `sms:` link never does).
	 * Defaults to false.
	 */
	newTab?: boolean;
}

export interface CTASectionProps {
	/** The site's primary action, `site.cta`; a whole `SiteConfig` passes as it is. */
	site: Pick<SiteConfig, "cta">;
	eyebrow?: string;
	title: ReactNode;
	lead?: ReactNode;
	/**
	 * Overrides the primary action; by default the site's primary CTA
	 * (site.cta) renders so every page closes with the same conversion
	 * action in the same style. `newTab` opens an outside address in a new
	 * tab with `rel="noopener"` (a `mailto:`, `tel:`, or `sms:` link never
	 * does); it defaults to false.
	 */
	primary?: { label: string; href: string; newTab?: boolean };
	/**
	 * Page-contextual secondary action; always a ghost button, always second.
	 * `newTab` works as on `primary`, and defaults to false.
	 */
	secondary?: { label: string; href: string; newTab?: boolean };
	/**
	 * A line of small print under the actions, in the quiet gray: the terms
	 * an offer is good for, say. Left out, nothing is drawn under the
	 * actions. Defaults to none.
	 */
	footnote?: ReactNode;
	/**
	 * The band's background. Defaults to `"alt"`, so the closer stands apart
	 * from a page body on the page surface; two in a row take one of each.
	 */
	surface?: Surface;
	/**
	 * A picture beside the words (10.14.0), such as an offer's promotional
	 * graphic: from 900px, where `FeatureDetail` splits, the words and the
	 * picture sit in two equal columns, the picture centered against the
	 * words; below that they stack, the words first. The picture keeps its
	 * own proportions, never cropped, in the package's image frame, and
	 * loads lazily. Defaults to none: the band as it has always been.
	 */
	image?: CTASectionImage;
	/**
	 * The shot brief drawn as a labeled block where the picture will go,
	 * while there is no `image`; it lays the band out as a picture does, in a
	 * 4 by 3 frame. Defaults to none.
	 */
	placeholder?: string;
	/**
	 * Where the words sit: `"center"` centers the eyebrow, title, lead,
	 * actions, and small print; `"start"` sets all of them against one left
	 * edge, except beside a picture while the band is stacked (below
	 * 900px), where the actions and the small print are centered in the
	 * column and the eyebrow, title, and lead stay at its left edge.
	 * Defaults to `"center"` with no picture, and to `"start"` with one (or
	 * a placeholder).
	 */
	align?: "start" | "center";
	/**
	 * With a picture, sets it on the left on wide screens, as `FeatureDetail`
	 * does; the words still come first when the band stacks. Defaults to
	 * false: the picture on the right.
	 */
	flip?: boolean;
}

/**
 * The standard closing CTA: primary action from the site config, ghost
 * secondary, and an optional line of small print under them. With
 * `primary` and `footnote` it is also the closing block a page sets before
 * the site's own closer (an offer, a referral), on the other surface. With
 * an `image` the words sit left aligned beside a picture, which may be a
 * link; stacked over it on a narrow screen, the actions and small print
 * center while the eyebrow, title, and lead stay left. `align` sets the
 * words' alignment either way.
 */
export function CTASection({
	site,
	eyebrow,
	title,
	lead,
	primary,
	secondary,
	footnote,
	surface = "alt",
	image,
	placeholder,
	align,
	flip = false,
}: CTASectionProps) {
	const withBase = useWithBase();
	const hasMedia = Boolean(image?.src || placeholder);
	const start = (align ?? (hasMedia ? "start" : "center")) === "start";
	const classes = [
		"section",
		"final-cta",
		surface === "alt" && "surface-alt",
		start && "is-start",
		hasMedia && "has-media",
		hasMedia && flip && "flip",
	]
		.filter(Boolean)
		.join(" ");
	const primaryAction = primary ?? {
		label: site.cta.label,
		href: site.cta.href,
		newTab: site.cta.external,
	};
	const copy = (
		<>
			{eyebrow && <Eyebrow center={!start}>{eyebrow}</Eyebrow>}
			<h2>{title}</h2>
			{lead && <Lead className="cta-lead">{lead}</Lead>}
			<div className={start ? "cta-row" : "cta-row center"}>
				<PrimaryButton href={primaryAction.href} newTab={primaryAction.newTab}>
					{primaryAction.label}
				</PrimaryButton>
				{secondary && (
					<SecondaryButton href={secondary.href} newTab={secondary.newTab}>
						{secondary.label}
					</SecondaryButton>
				)}
			</div>
			{footnote != null && typeof footnote !== "boolean" && footnote !== "" && (
				<p className="muted cta-footnote">{footnote}</p>
			)}
		</>
	);
	if (!hasMedia) {
		return (
			<section className={classes}>
				<div className={start ? "wrap" : "wrap center"}>{copy}</div>
			</section>
		);
	}
	const sized = image?.width && image.height ? `${image.width} / ${image.height}` : undefined;
	const frame = (
		<ImageFrame
			src={image?.src || undefined}
			alt={image?.alt}
			sources={image?.sources}
			sizes={image?.sizes || PICTURE_SIZES}
			width={image?.width}
			height={image?.height}
			placeholder={placeholder}
			aspectRatio={image?.src ? sized : (sized ?? "4 / 3")}
		/>
	);
	return (
		<section className={classes}>
			<div className="wrap final-cta-split">
				<div className={start ? "final-cta-copy" : "final-cta-copy center"}>{copy}</div>
				<div className="final-cta-media">
					{image?.src && image.href ? (
						<a
							className="final-cta-media-link"
							href={withBase(image.href)}
							{...newTabProps(image.href, image.newTab)}
						>
							{frame}
						</a>
					) : (
						frame
					)}
				</div>
			</div>
		</section>
	);
}
