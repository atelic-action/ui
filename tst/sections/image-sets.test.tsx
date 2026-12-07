import { render, screen } from "@testing-library/react";
import { imageSetAttributes } from "../../src/lib/imageSet";
import { ImageFrame } from "../../src/primitives";
import { BasePathProvider } from "../../src/routing";
import { BlogPost, FullBleedVideo, Hero } from "../../src/sections";

/**
 * Every piece that draws a page's lead picture takes a set of widths beside
 * its one `src` and renders it as `srcset` and `sizes`, with a default
 * `sizes` from how wide the piece draws the picture. Left out, the picture is
 * the one `src` it always was.
 */
const sources = [
	{ src: "/images/roof-640.webp", width: 640 },
	{ src: "/images/roof-1024.webp", width: 1024 },
	{ src: "/images/roof-1600.webp", width: 1600 },
];
const srcSet =
	"/images/roof-640.webp 640w, /images/roof-1024.webp 1024w, /images/roof-1600.webp 1600w";
const image = { src: "/images/roof-1024.webp", alt: "A new roof at dusk" };

describe("imageSetAttributes", () => {
	const same = (path: string) => path;

	it("renders nothing without a set, or with no usable cut in it", () => {
		expect(imageSetAttributes(undefined, same, "100vw")).toEqual({});
		expect(imageSetAttributes({}, same, "100vw")).toEqual({});
		expect(imageSetAttributes({ sources: [], sizes: "50vw" }, same, "100vw")).toEqual({});
		expect(
			imageSetAttributes(
				{
					sources: [
						{ src: "", width: 640 },
						{ src: "/a.webp", width: 0 },
						{ src: "/b.webp", width: Number.NaN },
					],
				},
				same,
				"100vw",
			),
		).toEqual({});
	});

	it("writes each cut with its width, leaves out the unusable ones, and falls back to the piece's sizes", () => {
		expect(
			imageSetAttributes(
				{ sources: [...sources, { src: "/images/roof-0.webp", width: -1 }] },
				same,
				"100vw",
			),
		).toEqual({ srcSet, sizes: "100vw" });
	});

	it("takes the set's own sizes over the piece's", () => {
		expect(imageSetAttributes({ sources, sizes: "50vw" }, same, "100vw").sizes).toBe("50vw");
	});
});

describe("Hero's image set", () => {
	it("draws the one src alone when no set is given, eager and at high priority", () => {
		render(<Hero title="A roof" image={image} />);
		const img = screen.getByRole("img", { name: "A new roof at dusk" });
		expect(img).toHaveAttribute("src", "/images/roof-1024.webp");
		expect(img).not.toHaveAttribute("srcset");
		expect(img).not.toHaveAttribute("sizes");
		expect(img).toHaveAttribute("fetchpriority", "high");
		expect(img).not.toHaveAttribute("loading");
	});

	it("renders the set at the full width over the photo, still eager and at high priority", () => {
		render(<Hero title="A roof" image={{ ...image, sources }} />);
		const img = screen.getByRole("img", { name: "A new roof at dusk" });
		expect(img).toHaveAttribute("srcset", srcSet);
		expect(img).toHaveAttribute("sizes", "100vw");
		expect(img).toHaveAttribute("src", "/images/roof-1024.webp");
		expect(img).toHaveAttribute("fetchpriority", "high");
		expect(img).not.toHaveAttribute("loading");
	});

	it("sizes the split hero's photo at a little over half from 900px and the full width below", () => {
		render(<Hero title="A roof" layout="split" image={{ ...image, sources }} />);
		expect(screen.getByRole("img", { name: "A new roof at dusk" })).toHaveAttribute(
			"sizes",
			"(min-width: 900px) 54vw, 100vw",
		);
	});

	it("takes a site's own sizes", () => {
		render(
			<Hero
				title="A roof"
				image={{
					...image,
					sources,
					sizes: "(min-width: 1400px) 1400px, 100vw",
				}}
			/>,
		);
		expect(screen.getByRole("img", { name: "A new roof at dusk" })).toHaveAttribute(
			"sizes",
			"(min-width: 1400px) 1400px, 100vw",
		);
	});

	it("puts the base path on every cut, as on the src", () => {
		render(
			<BasePathProvider base="/proto">
				<Hero title="A roof" image={{ ...image, sources: sources.slice(0, 2) }} />
			</BasePathProvider>,
		);
		const img = screen.getByRole("img", { name: "A new roof at dusk" });
		expect(img).toHaveAttribute("src", "/proto/images/roof-1024.webp");
		expect(img).toHaveAttribute(
			"srcset",
			"/proto/images/roof-640.webp 640w, /proto/images/roof-1024.webp 1024w",
		);
	});
});

describe("FullBleedVideo's poster set", () => {
	beforeEach(() => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
	});
	afterEach(() => vi.unstubAllGlobals());

	it("draws the poster alone when no set is given", () => {
		render(<FullBleedVideo src="/video/crew.mp4" poster="/images/crew.webp" label="The crew" />);
		const poster = screen.getByRole("img", { name: "The crew" });
		expect(poster).toHaveAttribute("src", "/images/crew.webp");
		expect(poster).not.toHaveAttribute("srcset");
		expect(poster).not.toHaveAttribute("sizes");
	});

	it("renders the poster's set across the full width", () => {
		render(
			<FullBleedVideo
				src="/video/crew.mp4"
				poster="/images/roof-1024.webp"
				posterSet={{ sources }}
				label="The crew"
			/>,
		);
		const poster = screen.getByRole("img", { name: "The crew" });
		expect(poster).toHaveAttribute("srcset", srcSet);
		expect(poster).toHaveAttribute("sizes", "100vw");
		expect(poster).toHaveAttribute("src", "/images/roof-1024.webp");
		expect(poster).not.toHaveAttribute("loading");
	});

	it("draws no picture from a set when there is no poster", () => {
		render(
			<FullBleedVideo
				src=""
				placeholder="Video: the crew on a roof"
				posterSet={{ sources }}
				label="The crew"
			/>,
		);
		expect(screen.getByRole("img", { name: "The crew" })).not.toHaveAttribute("srcset");
	});
});

describe("ImageFrame's image set", () => {
	it("keeps its width and height, its lazy loading, and its one src without a set", () => {
		render(<ImageFrame src="/images/roof-1024.webp" alt="Roof" width={1024} height={683} />);
		const img = screen.getByRole("img", { name: "Roof" });
		expect(img).not.toHaveAttribute("srcset");
		expect(img).not.toHaveAttribute("sizes");
		expect(img).toHaveAttribute("loading", "lazy");
		expect(img).toHaveAttribute("width", "1024");
	});

	it("renders the set with its width and height, at high priority when it leads", () => {
		render(
			<ImageFrame
				src="/images/roof-1024.webp"
				alt="Roof"
				sources={sources}
				width={1024}
				height={683}
				priority
			/>,
		);
		const img = screen.getByRole("img", { name: "Roof" });
		expect(img).toHaveAttribute("srcset", srcSet);
		expect(img).toHaveAttribute("sizes", "100vw");
		expect(img).toHaveAttribute("width", "1024");
		expect(img).toHaveAttribute("height", "683");
		expect(img).toHaveAttribute("fetchpriority", "high");
		expect(img).not.toHaveAttribute("loading");
	});

	it("takes the sizes of a frame drawn narrower", () => {
		render(
			<ImageFrame
				src="/images/roof-1024.webp"
				alt="Roof"
				sources={sources}
				sizes="(min-width: 900px) 40vw, 100vw"
			/>,
		);
		expect(screen.getByRole("img", { name: "Roof" })).toHaveAttribute(
			"sizes",
			"(min-width: 900px) 40vw, 100vw",
		);
	});
});

describe("BlogPost's lead picture set", () => {
	it("hands the post's set to its lead picture, at high priority", () => {
		render(
			<BlogPost
				doc={{
					title: "Spotting hail damage",
					publishedAt: "2026-11-02",
					image: { ...image, sources },
					blocks: [{ type: "p", text: "Start at the gutters." }],
				}}
			/>,
		);
		const img = screen.getByRole("img", { name: "A new roof at dusk" });
		expect(img).toHaveAttribute("srcset", srcSet);
		expect(img).toHaveAttribute("sizes", "100vw");
		expect(img).toHaveAttribute("fetchpriority", "high");
	});
});
