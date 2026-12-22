import {
	CUT_WIDTHS,
	cutOf,
	cutPath,
	cutWidths,
	frameSizes,
	imageSources,
	leadImage,
	leadPoster,
	middleSource,
	NARROWEST_CUT,
	PICTURE_FRAMES,
	type PictureDimensions,
	pictureSet,
} from "../../src/lib/pictures";

/** A site's generated record, as `atelic-picture-cuts` writes it. */
const dimensions: PictureDimensions = {
	"/images/loaf.webp": [1523, 996],
	"/images/wide.webp": [1800, 1012],
	"/images/blog/porch.webp": [1018, 764],
	"/images/tall.webp": [1000, 1554],
};

describe("a picture's cuts", () => {
	it("are cut at every set width narrower than the file, and never wider", () => {
		expect(CUT_WIDTHS).toEqual([640, 800, 1024, 1600]);
		expect(NARROWEST_CUT).toBe(640);
		expect(cutWidths(1800)).toEqual([640, 800, 1024, 1600]);
		expect(cutWidths(1523)).toEqual([640, 800, 1024]);
		expect(cutWidths(1024)).toEqual([640, 800]);
		expect(cutWidths(600)).toEqual([]);
	});

	it("live beside the file, the width before .webp, and read back to it", () => {
		expect(cutPath("/images/blog/porch.webp", 640)).toBe("/images/blog/porch-640.webp");
		expect(cutOf("/images/blog/porch-640.webp")).toEqual({
			src: "/images/blog/porch.webp",
			width: 640,
		});
		expect(cutOf("/images/porch.webp")).toBeUndefined();
	});

	it("join the file itself to a set unless the widest cut is as wide", () => {
		expect(imageSources("/images/loaf.webp", [1523, 996]).map((s) => s.width)).toEqual([
			640, 800, 1024, 1523,
		]);
		expect(imageSources("/images/wide.webp", [1800, 1012]).map((s) => s.width)).toEqual([
			640, 800, 1024, 1600,
		]);
		expect(imageSources("/images/blog/porch.webp", [1018, 764])[0].src).toBe(
			"/images/blog/porch-640.webp",
		);
	});

	it("keep the source nearest the middle cut as a set's src", () => {
		expect(middleSource(imageSources("/images/loaf.webp", [1523, 996])).src).toBe(
			"/images/loaf-1024.webp",
		);
		expect(middleSource(imageSources("/images/blog/porch.webp", [1018, 764])).src).toBe(
			"/images/blog/porch.webp",
		);
	});
});

describe("frameSizes", () => {
	it("gives each piece's box widths, which are the pieces' own default sizes", () => {
		expect(frameSizes(PICTURE_FRAMES.cardCompact)).toBe("112px");
		expect(frameSizes(PICTURE_FRAMES.cardStacked)).toBe(
			"(min-width: 700px) 460px, calc(100vw - 32px)",
		);
		expect(frameSizes(PICTURE_FRAMES.cardWide)).toBe(
			"(min-width: 560px) 320px, calc(100vw - 32px)",
		);
		expect(frameSizes(PICTURE_FRAMES.gallery)).toBe(
			"(min-width: 960px) 420px, (min-width: 620px) calc(50vw - 27px), calc(100vw - 32px)",
		);
		expect(frameSizes(PICTURE_FRAMES.gallerySmall)).toBe("200px");
		expect(frameSizes(PICTURE_FRAMES.feature)).toBe(
			"(min-width: 900px) min(50vw - 48px, 640px), calc(100vw - 32px)",
		);
		expect(frameSizes(PICTURE_FRAMES.closing)).toBe(
			"(min-width: 900px) min(50vw - 48px, 640px), calc(100vw - 32px)",
		);
		expect(frameSizes(PICTURE_FRAMES.menuPicture)).toBe("340px");
		expect(frameSizes(PICTURE_FRAMES.split)).toBe("(min-width: 900px) 54vw, 100vw");
		expect(frameSizes(PICTURE_FRAMES.band)).toBe("100vw");
	});

	it("leaves out a condition whose width is the same as the next one's", () => {
		expect(frameSizes(PICTURE_FRAMES.post)).toBe("calc(100vw - 32px)");
	});

	it("draws a picture no wider than its box's shape at the box's width", () => {
		expect(frameSizes(PICTURE_FRAMES.cardStacked, 1.5)).toBe(
			"(min-width: 700px) 460px, calc(100vw - 32px)",
		);
		expect(frameSizes(PICTURE_FRAMES.gallery, 0.643)).toBe(frameSizes(PICTURE_FRAMES.gallery));
	});

	it("draws a picture wider than a box of fixed shape wider by the ratio over the shape", () => {
		// A 2 to 1 picture in a 16 by 9 box: 2 / (16 / 9) = 1.125.
		expect(frameSizes(PICTURE_FRAMES.cardStacked, 2)).toBe(
			"(min-width: 700px) 518px, calc((100vw - 32px) * 1.125)",
		);
		// A 3 to 2 picture in the 112px square.
		expect(frameSizes(PICTURE_FRAMES.cardCompact, 1.5)).toBe("168px");
		expect(frameSizes(PICTURE_FRAMES.feature, 16 / 9)).toBe(
			"(min-width: 900px) calc((min(50vw - 48px, 640px)) * 1.333), calc((100vw - 32px) * 1.333)",
		);
	});

	it("draws a picture in a box of fixed height at the larger of the box's width and its height times the ratio", () => {
		expect(frameSizes(PICTURE_FRAMES.split, 16 / 9)).toBe(
			"(min-width: 900px) max(54vw, calc((clamp(260px, 36vw, 500px)) * 1.778)), max(100vw, 409px)",
		);
		expect(frameSizes(PICTURE_FRAMES.menuPicture, 1.5)).toBe("660px");
		expect(frameSizes(PICTURE_FRAMES.menuFeature, 1)).toBe("340px");
	});

	it("draws the wide card's picture at the height a card with three links stands", () => {
		// A 3 by 2 picture covers the 320px column at each height times 1.5.
		expect(frameSizes(PICTURE_FRAMES.cardWide, 3 / 2)).toBe(
			"(min-width: 1024px) 390px, (min-width: 700px) 420px, (min-width: 560px) 510px, calc(100vw - 32px)",
		);
		// A square one is never narrower than the column.
		expect(frameSizes(PICTURE_FRAMES.cardWide, 1)).toBe(
			"(min-width: 700px) 320px, (min-width: 560px) 340px, calc(100vw - 32px)",
		);
	});

	it("draws the overlay hero's picture at the full width or the screen's height times the ratio", () => {
		// The box's own width, `Hero`'s default: the frame cannot know the ratio.
		expect(frameSizes(PICTURE_FRAMES.overlay)).toBe("100vw");
		// A height in a unit other than pixels stays a calc() inside max(), which a browser reads.
		expect(frameSizes(PICTURE_FRAMES.overlay, 3 / 2)).toBe("max(100vw, calc((100svh) * 1.5))");
		expect(frameSizes(PICTURE_FRAMES.overlay, 16 / 9)).toBe("max(100vw, calc((100svh) * 1.778))");
	});

	it("reads a ratio that is not a number as no ratio", () => {
		expect(frameSizes(PICTURE_FRAMES.cardCompact, Number.NaN)).toBe("112px");
		expect(frameSizes(PICTURE_FRAMES.cardCompact, 0)).toBe("112px");
	});
});

describe("pictureSet", () => {
	it("gives a picture its cuts, the middle one as its src, and keeps the rest of it", () => {
		const set = pictureSet({ src: "/images/loaf.webp", alt: "A country loaf" }, dimensions);
		expect(set).toEqual({
			src: "/images/loaf-1024.webp",
			alt: "A country loaf",
			sources: [
				{ src: "/images/loaf-640.webp", width: 640 },
				{ src: "/images/loaf-800.webp", width: 800 },
				{ src: "/images/loaf-1024.webp", width: 1024 },
				{ src: "/images/loaf.webp", width: 1523 },
			],
		});
		expect(set).not.toHaveProperty("sizes");
	});

	it("given a frame, writes the drawn width at the picture's own ratio", () => {
		expect(
			pictureSet({ src: "/images/wide.webp", alt: "" }, dimensions, PICTURE_FRAMES.cardCompact)
				.sizes,
		).toBe(`${Math.ceil(112 * (1800 / 1012))}px`);
	});

	it("passes a picture with no size on record through as it was", () => {
		const picture = { src: "/images/small.webp", alt: "Small" };
		expect(pictureSet(picture, dimensions, PICTURE_FRAMES.gallery)).toEqual(picture);
	});
});

describe("leadImage and leadPoster", () => {
	it("give a lead picture its set in its frame, with the focus as the position", () => {
		const lead = leadImage(
			{ src: "/images/wide.webp", alt: "A wide loaf", focus: "50% 20%" },
			dimensions,
			PICTURE_FRAMES.split,
		);
		expect(lead.src).toBe("/images/wide-1024.webp");
		expect(lead.position).toBe("50% 20%");
		expect(lead.sizes).toBe(frameSizes(PICTURE_FRAMES.split, 1800 / 1012));
		expect(
			leadImage({ src: "/images/wide.webp", alt: "" }, dimensions, PICTURE_FRAMES.post),
		).not.toHaveProperty("position");
	});

	it("give the overlay hero's picture a sizes that knows the screen tall crop", () => {
		const lead = leadImage(
			{ src: "/images/loaf.webp", alt: "A country loaf" },
			dimensions,
			PICTURE_FRAMES.overlay,
		);
		expect(lead.sizes).toBe(
			`max(100vw, calc((100svh) * ${Math.round((1523 / 996) * 1000) / 1000}))`,
		);
		expect(pictureSet({ src: "/images/wide.webp" }, dimensions, PICTURE_FRAMES.overlay).sizes).toBe(
			"max(100vw, calc((100svh) * 1.779))",
		);
	});

	it("pass a lead picture with no size on record through, with its focus", () => {
		expect(
			leadImage(
				{ src: "/images/none.webp", alt: "x", focus: "50% 20%" },
				dimensions,
				PICTURE_FRAMES.split,
			),
		).toEqual({ src: "/images/none.webp", alt: "x", position: "50% 20%" });
	});

	it("give a band's poster its set at the band's default height", () => {
		const { poster, posterSet } = leadPoster("/images/wide.webp", dimensions);
		expect(poster).toBe("/images/wide-1024.webp");
		expect(posterSet?.sources?.map((s) => s.width)).toEqual([640, 800, 1024, 1600]);
		expect(posterSet?.sizes).toBe(frameSizes(PICTURE_FRAMES.band, 1800 / 1012));
		expect(leadPoster("/images/none.webp", dimensions)).toEqual({ poster: "/images/none.webp" });
	});
});
