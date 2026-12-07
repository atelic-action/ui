import type { CSSProperties } from "react";
import { imageSetAttributes } from "../lib/imageSet";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";

/**
 * `ImageFrame` takes a set of widths beside `src` (`sources`, `sizes`, the
 * `ImageSet` every lead picture takes). A frame's width is the page's to set,
 * so `sizes` defaults to `100vw`, the widest it can be drawn; a frame drawn
 * narrower (a column, a card) says so with `sizes`, or the browser fetches a
 * wider cut than it needs.
 */
export interface ImageFrameProps extends ImageSet {
	src?: string;
	alt?: string;
	/** CSS aspect-ratio for the frame, e.g. "4/5". */
	aspectRatio?: string;
	maxWidth?: string;
	/** Placeholder label rendered when no src is provided yet. */
	placeholder?: string;
	/** Set on above-the-fold imagery; defaults to lazy loading. */
	priority?: boolean;
	/**
	 * The file's own width and height in pixels, set on the image so the
	 * browser holds its shape before the file arrives. Defaults to none.
	 */
	width?: number;
	height?: number;
	className?: string;
	style?: CSSProperties;
}

/** Rounded, shadowed media frame; renders a labeled placeholder block until an image exists. */
export function ImageFrame({
	src,
	alt = "",
	aspectRatio,
	maxWidth,
	placeholder,
	priority = false,
	sources,
	sizes,
	width,
	height,
	className,
	style,
}: ImageFrameProps) {
	const withBase = useWithBase();
	const frameStyle: CSSProperties = { aspectRatio, maxWidth, ...style };
	if (!src) {
		return (
			<div className={["ph", className].filter(Boolean).join(" ")} style={frameStyle}>
				{placeholder ?? "Image"}
			</div>
		);
	}
	return (
		<div className={["imgframe", className].filter(Boolean).join(" ")} style={frameStyle}>
			<img
				{...imageSetAttributes({ sources, sizes }, withBase, "100vw")}
				src={withBase(src)}
				alt={alt}
				width={width}
				height={height}
				loading={priority ? undefined : "lazy"}
				fetchPriority={priority ? "high" : undefined}
			/>
		</div>
	);
}
