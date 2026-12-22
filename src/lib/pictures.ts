/**
 * Picture cuts: every picture a site draws ships at the width it is drawn
 * at, never at its file's full size. A cut is the same picture resized,
 * beside its file as `<name>-<width>.webp`, and never wider than the file;
 * where the file is no wider than a cut would be, the file itself is drawn.
 *
 * The `atelic-picture-cuts` command writes a site's
 * `src/content/images.gen.ts` (each picture's own width and height, the
 * `pictureDimensions` record) and makes every cut the built pages name. These
 * helpers read no file: the site passes that record in, and they turn a
 * picture into the `ImageSet` every piece that draws a picture takes, its
 * cuts in `sources` and, given the frame it is drawn in, a `sizes` that knows
 * the frame's cover crop.
 *
 * Plain TypeScript, built to `dist/lib/pictures.js` and exported as
 * `@atelic-action/ui/pictures`, since a site's config (which Vite loads under
 * Node) and its records build pictures with it.
 */
import type { ImageSet, ImageSource } from "../types.js";

/**
 * The widths a picture is cut at, each kept only where the file is wider.
 * 640 serves a phone at a low density, 800 a mid density phone (412 wide at
 * 1.75), 1024 a tablet or a column on a desktop, and 1600 a wide desktop.
 */
export const CUT_WIDTHS = [640, 800, 1024, 1600] as const;

/** The narrowest width anything is cut at: a file no wider is never cut, so it needs no entry. */
export const NARROWEST_CUT = Math.min(...CUT_WIDTHS);

/** The width a set's `src` is nearest to, for a browser that reads no `srcset`: the middle cut. */
const MIDDLE = 1024;

/** A picture file's own width and height in pixels. */
export type PictureSize = readonly [width: number, height: number];

/**
 * Every picture's own size by its site path (`/images/loaf.webp`), the
 * record `atelic-picture-cuts` writes to `src/content/images.gen.ts` as
 * `pictureDimensions`. A file no wider than the narrowest cut has no entry.
 */
export type PictureDimensions = Readonly<Record<string, PictureSize>>;

/** Where a picture's cut at `width` lives: beside it, the width before `.webp`. */
export function cutPath(src: string, width: number): string {
	return src.replace(/\.webp$/, `-${width}.webp`);
}

/** The file a cut's path names and the cut's width, or undefined for a path that names no cut. */
export function cutOf(path: string): { src: string; width: number } | undefined {
	const match = /^(.*)-(\d+)\.webp$/.exec(path);
	return match ? { src: `${match[1]}.webp`, width: Number(match[2]) } : undefined;
}

/** The cut widths a file `width` pixels wide is cut at: every one narrower than the file. */
export function cutWidths(width: number): number[] {
	return CUT_WIDTHS.filter((cut) => cut < width);
}

/** A picture's set: its cuts, then the file itself unless the widest cut is already as wide. */
export function imageSources(src: string, [width]: PictureSize): ImageSource[] {
	const widest = CUT_WIDTHS[CUT_WIDTHS.length - 1];
	return [
		...cutWidths(width).map((cut) => ({ src: cutPath(src, cut), width: cut })),
		...(width <= widest ? [{ src, width }] : []),
	];
}

/** The source nearest the middle cut, which a set's `src` stays. */
export function middleSource(sources: readonly ImageSource[]): ImageSource {
	return sources.reduce((best, source) =>
		Math.abs(source.width - MIDDLE) < Math.abs(best.width - MIDDLE) ? source : best,
	);
}

/**
 * The box a piece draws its picture in under one media condition. The
 * picture covers the box, so a picture whose ratio is wider than the box's
 * is drawn wider than the box: by the ratio over `aspect` for a box of fixed
 * shape, or at `height` times the ratio for a box of fixed height.
 */
export interface PictureBox {
	/** The media condition, e.g. `(min-width: 900px)`. Left out, the box at every other width; it comes last. */
	media?: string;
	/** The box's width, any length `sizes` reads (`100vw`, `460px`, `min(50vw - 48px, 640px)`). */
	width: string;
	/** The box's width over its height, when its shape is fixed (16 by 9 is `16 / 9`). */
	aspect?: number;
	/** The box's height, when it is fixed (`230px`, `clamp(260px, 36vw, 500px)`). */
	height?: string;
}

/** Where a piece draws its picture: its boxes, narrowest condition last. */
export type PictureFrame = readonly PictureBox[];

/**
 * A phone's column: the page less the narrowest gutter the practice's
 * themes set (16px each side). A picture filling a section's column on a
 * phone is never wider.
 */
const COLUMN = "calc(100vw - 32px)";

/**
 * The frame each of the package's pieces draws its picture in, measured
 * against its stylesheet. Each piece's default `sizes` is its frame's widths
 * (`frameSizes(frame)`), since a piece never knows its picture's ratio; a
 * site that knows it passes the frame to `pictureSet` and gets the drawn
 * width, cover crop and all.
 *
 * A width that depends on a site's own column (`--max-width`) is capped at
 * the widest the practice's sites draw it, so a site with a narrower column
 * fetches a little more than it needs and never less.
 */
export const PICTURE_FRAMES = {
	/** `HighlightCard`'s compact square, 112px. */
	cardCompact: [{ width: "112px", aspect: 1 }],
	/** `HighlightCard`'s stacked picture, 16 by 9 across the card: a phone's column, and at most 460px in a grid. */
	cardStacked: [
		{ media: "(min-width: 700px)", width: "460px", aspect: 16 / 9 },
		{ width: COLUMN, aspect: 16 / 9 },
	],
	/**
	 * `HighlightCard`'s wide picture: a 320px column from 560px, as tall as
	 * the card (never under 200px), and 16 by 9 across the card below. The
	 * heights are what a card with a short body and three links was measured
	 * to stand across the page's column in the practice's theme, rounded up:
	 * 251px at 900px, 276px at 700px, and 332px at 560px, where the text
	 * beside the picture is narrowest (the frame steps at 1024px, 700px, and
	 * 560px, so 900px to 1023px holds the 280px step, a little over). A card with only a short body
	 * stands 200px, and one with more stands taller still: five links 339px
	 * from 900px on, and a long body with three links up to 629px at 560px.
	 * Overstating the height costs a slightly larger file and understating it
	 * a soft picture, so the frame covers the card with three links; a site
	 * whose cards stand taller names its own frame.
	 */
	cardWide: [
		{ media: "(min-width: 1024px)", width: "320px", height: "260px" },
		{ media: "(min-width: 700px)", width: "320px", height: "280px" },
		{ media: "(min-width: 560px)", width: "320px", height: "340px" },
		{ width: COLUMN, aspect: 16 / 9 },
	],
	/** `Gallery`'s 4 by 3 tiles in three columns from 960px, two from 620px, one below. */
	gallery: [
		{ media: "(min-width: 960px)", width: "420px", aspect: 4 / 3 },
		{ media: "(min-width: 620px)", width: "calc(50vw - 27px)", aspect: 4 / 3 },
		{ width: COLUMN, aspect: 4 / 3 },
	],
	/** `Gallery`'s 4 by 3 tiles with `columns={2}`, two from 620px, one below. */
	galleryTwo: [
		{ media: "(min-width: 620px)", width: "min(50vw - 27px, 640px)", aspect: 4 / 3 },
		{ width: COLUMN, aspect: 4 / 3 },
	],
	/** `Gallery`'s small square tiles, never wider than 200px. */
	gallerySmall: [{ width: "200px", aspect: 1 }],
	/** `FeatureDetail`'s 4 by 3 photo beside its copy from 900px, the column below. */
	feature: [
		{ media: "(min-width: 900px)", width: "min(50vw - 48px, 640px)", aspect: 4 / 3 },
		{ width: COLUMN, aspect: 4 / 3 },
	],
	/**
	 * `FeatureDetail`'s 16 by 10 photo with the heading above, beside the
	 * points once the column holds two 440px tracks (from 1032px at any
	 * gutter), the column below.
	 */
	featureAbove: [
		{ media: "(min-width: 1032px)", width: "min(50vw - 36px, 660px)", aspect: 16 / 10 },
		{ width: COLUMN, aspect: 16 / 10 },
	],
	/** `FeatureDetail`'s 16 by 10 photo with the heading above and no points beside it: the whole column. */
	featureAboveAlone: [{ width: COLUMN, aspect: 16 / 10 }],
	/** `CTASection`'s picture, shown whole, beside the words from 900px and the column below. */
	closing: [{ media: "(min-width: 900px)", width: "min(50vw - 48px, 640px)" }, { width: COLUMN }],
	/**
	 * A menu panel's picture section, drawn on a desktop alone: a column of
	 * at least 220px (340px is the widest a panel leaves it), as tall as the
	 * panel, which stands 440px beside a feature card.
	 */
	menuPicture: [{ width: "340px", height: "440px" }],
	/** The picture on a menu panel's feature card, desktop only: the 340px card, up to 250px tall above its words. */
	menuFeature: [{ width: "340px", height: "250px" }],
	/**
	 * The overlay `Hero`'s photo, its default layout: the full width, covering
	 * a hero at least a screen tall (`min-height: 100svh` at every width), so
	 * on a tall phone a landscape picture is drawn at the screen's height
	 * times its ratio, far wider than the screen.
	 */
	overlay: [{ width: "100vw", height: "100svh" }],
	/**
	 * The split `Hero`'s photo: 54% of the page beside the copy from 900px, at
	 * least `clamp(260px, 36vw, 500px)` tall (taller when the copy is), and the
	 * full width at `--hero-split-photo-min` (230px) tall below.
	 */
	split: [
		{ media: "(min-width: 900px)", width: "54vw", height: "clamp(260px, 36vw, 500px)" },
		{ width: "100vw", height: "230px" },
	],
	/** `BlogPost`'s lead picture: the column, 21 by 9 from 760px and 16 by 9 below. */
	post: [
		{ media: "(min-width: 760px)", width: COLUMN, aspect: 21 / 9 },
		{ width: COLUMN, aspect: 16 / 9 },
	],
	/** `FullBleedVideo`'s poster: the full width, at the band's default height. */
	band: [{ width: "100vw", height: "clamp(260px, 42vw, 560px)" }],
} as const satisfies Record<string, PictureFrame>;

/** A frame of the package's own, by name. */
export type PictureFrameName = keyof typeof PICTURE_FRAMES;

const PX = /^(\d+(?:\.\d+)?)px$/;
const round = (value: number) => Math.round(value * 1000) / 1000;
/** A length's body inside `calc()`: a `calc(...)` unwrapped, anything else as it is. */
const inner = (length: string) => /^calc\((.*)\)$/.exec(length)?.[1] ?? length;

/** A length times `by`: worked out for pixels, a `calc()` for anything else. */
function times(length: string, by: number): string {
	const px = PX.exec(length);
	if (px) return `${Math.ceil(Number(px[1]) * by)}px`;
	return `calc((${inner(length)}) * ${round(by)})`;
}

/** The width a picture of `ratio` is drawn at in `box`. */
function drawnWidth(box: PictureBox, ratio: number | undefined): string {
	if (!ratio || !(ratio > 0)) return box.width;
	if (box.aspect) {
		const by = ratio / box.aspect;
		return by > 1.0005 ? times(box.width, by) : box.width;
	}
	if (box.height) {
		const across = times(box.height, ratio);
		const [width, tall] = [PX.exec(box.width), PX.exec(across)];
		if (width && tall) return `${Math.max(Number(width[1]), Number(tall[1]))}px`;
		return `max(${inner(box.width)}, ${across})`;
	}
	return box.width;
}

/**
 * The `sizes` a frame gives a picture: each box's width, or with the
 * picture's `ratio` (its width over its height) the width the cover crop
 * draws it at, which is wider than the box for a picture wider than the box.
 * A condition whose width is the same as the next one's is left out.
 */
export function frameSizes(frame: PictureFrame, ratio?: number): string {
	const entries = frame.map((box) => ({ media: box.media, width: drawnWidth(box, ratio) }));
	const kept = entries.filter(
		(entry, at) => !entry.media || entries[at + 1]?.width !== entry.width,
	);
	return kept
		.map((entry) => (entry.media ? `${entry.media} ${entry.width}` : entry.width))
		.join(", ");
}

/**
 * A picture as a piece that takes a set takes it: the middle cut as its
 * `src`, its cuts as `sources`, and, given the `frame` the piece draws it in
 * (one of `PICTURE_FRAMES`, or a site's own), a `sizes` that knows the
 * frame's cover crop. Without a frame the piece's own default `sizes`
 * applies. A picture with no entry in `dimensions` (no wider than the
 * narrowest cut, or not a WebP) comes back as it was.
 */
export function pictureSet<T extends { src: string }>(
	picture: T,
	dimensions: PictureDimensions,
	frame?: PictureFrame,
): T & ImageSet {
	const size = dimensions[picture.src];
	if (!size) return picture as T & ImageSet;
	const sources = imageSources(picture.src, size);
	return {
		...picture,
		src: middleSource(sources).src,
		sources,
		...(frame ? { sizes: frameSizes(frame, size[0] / size[1]) } : {}),
	};
}

/**
 * A lead picture (a hero's, a post's) from a record that names its focus
 * point as `focus`: its set in `frame`, as `pictureSet` gives it, with the
 * focus as the `position` a hero takes. Without a focus there is no
 * `position`.
 */
export function leadImage(
	picture: { src: string; alt: string; focus?: string },
	dimensions: PictureDimensions,
	frame: PictureFrame,
): ImageSet & { src: string; alt: string; position?: string } {
	const set = pictureSet({ src: picture.src, alt: picture.alt }, dimensions, frame);
	return picture.focus ? { ...set, position: picture.focus } : set;
}

/**
 * A video band's poster as `FullBleedVideo` takes it: the middle cut as
 * `poster`, and its set as `posterSet` in `frame` (the band's own, at its
 * default height, unless a site's band sets another).
 */
export function leadPoster(
	poster: string,
	dimensions: PictureDimensions,
	frame: PictureFrame = PICTURE_FRAMES.band,
): { poster: string; posterSet?: ImageSet } {
	const { src, sources, sizes } = pictureSet({ src: poster }, dimensions, frame);
	return { poster: src, ...(sources ? { posterSet: { sources, sizes } } : {}) };
}
