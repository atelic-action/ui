import type { ReactNode } from "react";
import { newTabProps } from "../lib/newTabProps";
import { frameSizes, PICTURE_FRAMES } from "../lib/pictures";
import { Eyebrow, Lead } from "../primitives";
import { Chip } from "../primitives/Chip";
import { ImageFrame } from "../primitives/ImageFrame";
import { type Mark, MarkRow } from "../primitives/MarkRow";
import { TickList } from "../primitives/TickList";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";

/**
 * How wide the photo is drawn, the `sizes` a set takes when it names none:
 * a phone's column, and beside the copy from 900px half the page (at most
 * 640px); with the heading above, beside the points once two 440px tracks
 * fit (at most 660px), or the whole column when nothing sits beside it.
 */
const PHOTO_SIZES = {
	beside: frameSizes(PICTURE_FRAMES.feature),
	above: frameSizes(PICTURE_FRAMES.featureAbove),
	alone: frameSizes(PICTURE_FRAMES.featureAboveAlone),
} as const;

/** A link under a feature row's copy, e.g. to the service's own page. */
export interface FeatureDetailLink {
	label: string;
	href: string;
	/** Opens in a new tab, except on mailto, tel, and sms links. */
	external?: boolean;
}

/** What `FeatureDetail` takes: one feature's copy, its photo, and where its heading sits. */
export interface FeatureDetailProps {
	/** Anchor id for jump links, e.g. "dry-needling". */
	id?: string;
	/** Optional mono index label, e.g. "01". Rendered above the eyebrow; omit for no number. */
	num?: string;
	eyebrow?: string;
	title: ReactNode;
	tags?: string[];
	lead?: ReactNode;
	ticks?: ReactNode[];
	/**
	 * Marks the business is licensed to show (a certification, an
	 * accreditation), each drawn whole and unaltered. `marksOn` says where.
	 * Left out, none.
	 */
	marks?: Mark[];
	/**
	 * Where the marks sit: `points` sets them under the points, `media` pins
	 * them on a card of their own over the photo's lower corner. Defaults to
	 * `points`.
	 */
	marksOn?: "points" | "media";
	/**
	 * The photo. It may carry a set of widths (`sources`, `sizes`, the
	 * `ImageSet` every picture takes), so a phone fetches a phone's cut; its
	 * `sizes` defaults to how wide the row draws it. Without `sources` the row
	 * draws `src` alone.
	 */
	image?: ImageSet & { src: string; alt: string };
	/** Placeholder label rendered in the media frame until a real image exists. */
	placeholder?: string;
	/** Media on the left on wide screens (alternating rows); with the heading above, the photo comes first in the reading order too. Defaults to false. */
	flip?: boolean;
	/**
	 * A link set last in the copy column, with an arrow after its words, so
	 * it sits under the copy whether the row is flipped or not.
	 */
	link?: FeatureDetailLink;
	/**
	 * Where the heading sits. Defaults to `beside`: the copy in one column
	 * beside the photo. `above` sets the index, eyebrow, title, tags, and
	 * lead across the whole measure, the title filling each line before it
	 * breaks, then the ticks with the link under them in one column and a
	 * wider photo in the other, side by side where both fit and stacked
	 * where they do not, as tall as each other; `flip` puts the photo first.
	 */
	heading?: "beside" | "above";
	/**
	 * With the heading above, sets the points at the middle of the photo
	 * beside them. Defaults to false (10.10.0): the first point starts level
	 * with the photo's top edge. It does nothing with the heading beside,
	 * whose copy is always centered against the photo.
	 */
	centered?: boolean;
}

/**
 * Alternating copy and media feature row (the services page pattern), or,
 * with `heading="above"`, a heading across the measure over the points
 * beside the photo.
 */
export function FeatureDetail({
	id,
	num,
	eyebrow,
	title,
	tags,
	lead,
	ticks,
	marks,
	marksOn = "points",
	image,
	placeholder,
	flip = false,
	link,
	heading = "beside",
	centered = false,
}: FeatureDetailProps) {
	const withBase = useWithBase();
	const head = (
		<>
			{num && <span className="feature-num">{num}</span>}
			{eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
			<h2 className="feature-detail-title">{title}</h2>
			{tags && tags.length > 0 && (
				<div className="chip-row tag-row">
					{tags.map((tag) => (
						<Chip key={tag} dot>
							{tag}
						</Chip>
					))}
				</div>
			)}
			{lead && <Lead>{lead}</Lead>}
		</>
	);
	const shownMarks = marks ?? [];
	const hasMarks = shownMarks.length > 0;
	const marksUnderPoints = hasMarks && marksOn === "points";
	const marksOnMedia = hasMarks && marksOn === "media";
	const points = (
		<>
			{ticks && ticks.length > 0 && <TickList items={ticks} className="detail-ticks" />}
			{marksUnderPoints && <MarkRow marks={shownMarks} className="feature-detail-marks" />}
			{link && (
				<a
					className="feature-detail-link"
					href={withBase(link.href)}
					{...newTabProps(link.href, link.external)}
				>
					{link.label} <span aria-hidden="true">→</span>
				</a>
			)}
		</>
	);
	const aspectRatio = heading === "above" ? "16/10" : "4/3";
	// With the heading above and no ticks and no link there is nothing to put
	// beside the photo, so no empty column is rendered and the photo takes the row.
	const hasPoints = Boolean((ticks && ticks.length > 0) || marksUnderPoints || link);
	const photoSizes =
		heading !== "above" ? PHOTO_SIZES.beside : hasPoints ? PHOTO_SIZES.above : PHOTO_SIZES.alone;
	const frame = (
		<ImageFrame
			src={image?.src}
			alt={image?.alt}
			sources={image?.sources}
			sizes={image?.sizes || photoSizes}
			placeholder={placeholder}
			aspectRatio={aspectRatio}
		/>
	);
	// The marks card is pinned to the photo itself, so the photo gets a frame of
	// its own to measure from: the media wrapper can be stretched taller than it.
	const media = (
		<div className="feature-detail-media">
			{marksOnMedia ? (
				<div className="feature-detail-media-frame">
					{frame}
					<MarkRow marks={shownMarks} className="feature-detail-media-marks" />
				</div>
			) : (
				frame
			)}
		</div>
	);
	if (heading === "above") {
		// The photo comes first in the reading order when flipped, so the stacked
		// row reads as it looks.
		const copy = hasPoints ? <div className="feature-detail-points">{points}</div> : null;
		return (
			<article
				className={[
					"feature-detail",
					"heading-above",
					flip && "flip",
					centered && "feature-detail-centered",
				]
					.filter(Boolean)
					.join(" ")}
				id={id}
			>
				<div className="feature-detail-head">{head}</div>
				<div className="feature-detail-body">
					{flip ? media : copy}
					{flip ? copy : media}
				</div>
			</article>
		);
	}
	return (
		<article className={["feature-detail", flip && "flip"].filter(Boolean).join(" ")} id={id}>
			<div>
				{head}
				{points}
			</div>
			{media}
		</article>
	);
}
