import type { ImageSet } from "../types";

/** The `srcSet` and `sizes` an `<img>` takes, or neither. */
export interface ImageSetAttributes {
	srcSet?: string;
	sizes?: string;
}

/**
 * The `srcSet` and `sizes` attributes a picture's set renders as, each path
 * through `withBase`, with the piece's own `fallbackSizes` when the set names
 * none. A set with no usable cut (none given, or none with a path and a width
 * above zero) renders neither attribute, so the `<img>` is exactly the one
 * the piece drew before sets existed.
 */
export function imageSetAttributes(
	set: ImageSet | undefined,
	withBase: (path: string) => string,
	fallbackSizes: string,
): ImageSetAttributes {
	const sources = (set?.sources ?? []).filter(
		(source) =>
			Boolean(source.src) && Number.isFinite(source.width) && Math.round(source.width) > 0,
	);
	if (sources.length === 0) return {};
	return {
		srcSet: sources
			.map((source) => `${withBase(source.src)} ${Math.round(source.width)}w`)
			.join(", "),
		sizes: set?.sizes || fallbackSizes,
	};
}
