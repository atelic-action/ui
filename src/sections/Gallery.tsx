import type { ReactNode } from "react";
import { imageSetAttributes } from "../lib/imageSet";
import { frameSizes, PICTURE_FRAMES } from "../lib/pictures";
import { Eyebrow, Lead } from "../primitives";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";
import type { Surface } from "./siteConfig";

/**
 * How wide each tile size draws its photo, the `sizes` a set takes when it
 * names none: a phone's column, half the page from 620px, and a third
 * (at most 420px) from 960px, or at most 640px in two columns; a small
 * tile never more than 200px.
 */
const TILE_SIZES = {
	three: frameSizes(PICTURE_FRAMES.gallery),
	two: frameSizes(PICTURE_FRAMES.galleryTwo),
	small: frameSizes(PICTURE_FRAMES.gallerySmall),
} as const;

/**
 * One tile's photo. It may carry a set of widths (`sources`, `sizes`, the
 * `ImageSet` every picture takes), so a phone fetches a phone's cut; its
 * `sizes` defaults to how wide the tile is drawn. Without `sources` the tile
 * draws `src` alone.
 */
export interface GalleryPhoto extends ImageSet {
	src?: string;
	/** Alt text: describe the work in the frame, never the brand. */
	alt?: string;
	/** Placeholder shot brief rendered when no src exists yet. */
	placeholder?: string;
	/** Short caption rendered under the photo. Keep it to one honest line. */
	caption?: string;
}

export interface GalleryProps {
	id?: string;
	eyebrow?: string;
	title: ReactNode;
	lead?: ReactNode;
	photos: GalleryPhoto[];
	/** Tiles per row at desktop width (default 3). Ignored when `size` is `sm`. */
	columns?: 2 | 3;
	/**
	 * The tile size (default `md`). `md` is the wall of large tiles: 4:3,
	 * one to a row on a phone, two from 620px, and `columns` from 960px.
	 * `sm` is a row of small square tiles for photos that arrive small, such
	 * as a feed serving every photo at 200px: two to a row on a phone, four
	 * from 620px, six from 960px, each never drawn wider than 200px at any
	 * width, laid from the start edge with a tighter gap and a smaller
	 * caption. `sm` ignores `columns`.
	 */
	size?: "md" | "sm";
	surface?: Surface;
	/** Small note under the grid, e.g. photo provenance. */
	footnote?: ReactNode;
}

/**
 * A captioned photo grid for a business's own work. Built for trade and
 * service clients whose proof is the job itself: every tile is a real
 * photograph with a caption that says what it is, never a stock frame.
 *
 * Tiles crop to a fixed aspect so a mixed bag of phone photos still reads
 * as one wall. Photos without a `src` render their shot brief as a labeled
 * placeholder, so the wall can be composed before the photography exists.
 * The small size (`size="sm"`) lays a row of square tiles that never draw
 * wider than 200px, for photos that arrive small.
 */
export function Gallery({
	id,
	eyebrow,
	title,
	lead,
	photos,
	columns = 3,
	size = "md",
	surface = "default",
	footnote,
}: GalleryProps) {
	const withBase = useWithBase();
	const gridClass = size === "sm" ? "gallery-grid gallery-grid-sm" : `gallery-grid cols-${columns}`;
	const tileSizes =
		size === "sm" ? TILE_SIZES.small : columns === 2 ? TILE_SIZES.two : TILE_SIZES.three;
	return (
		<section
			id={id}
			className={["section gallery-section", surface === "alt" && "surface-alt"]
				.filter(Boolean)
				.join(" ")}
		>
			<div className="wrap">
				{eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
				<h2>{title}</h2>
				{lead && <Lead>{lead}</Lead>}
				<ul className={gridClass}>
					{photos.map((photo, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: two tiles may show one photo or share a brief, and a tile may have neither; the place keeps every key defined and unique, and the tiles never reorder
						<li className="gallery-item" key={`${index} ${photo.src ?? photo.placeholder ?? ""}`}>
							<figure>
								{photo.src ? (
									<div className="gallery-frame">
										<img
											{...imageSetAttributes(photo, withBase, tileSizes)}
											src={withBase(photo.src)}
											alt={photo.alt ?? ""}
											loading="lazy"
											decoding="async"
										/>
									</div>
								) : (
									<div className="gallery-frame ph">{photo.placeholder ?? "Photo"}</div>
								)}
								{photo.caption && <figcaption>{photo.caption}</figcaption>}
							</figure>
						</li>
					))}
				</ul>
				{footnote && <p className="muted gallery-footnote">{footnote}</p>}
			</div>
		</section>
	);
}
