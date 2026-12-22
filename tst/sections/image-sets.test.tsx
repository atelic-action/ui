import { render, screen } from "@testing-library/react";
import { SiteShell } from "../../src/chrome";
import { imageSetAttributes } from "../../src/lib/imageSet";
import { HighlightCard, ImageFrame } from "../../src/primitives";
import { BasePathProvider } from "../../src/routing";
import {
	BlogIndex,
	BlogPost,
	CTASection,
	FeatureDetail,
	FullBleedVideo,
	Gallery,
	Hero,
} from "../../src/sections";
import { testSite } from "./site-fixture";

/**
 * Every piece that draws a page's lead picture takes a set of widths beside
 * its one `src` and renders it as `srcset` and `sizes`, with a default
 * `sizes` from how wide the piece draws the picture. Left out, the picture is
 * the one `src` it always was.
 */
const sources = [
	{ src: "/images/loaf-640.webp", width: 640 },
	{ src: "/images/loaf-1024.webp", width: 1024 },
	{ src: "/images/loaf-1600.webp", width: 1600 },
];
const srcSet =
	"/images/loaf-640.webp 640w, /images/loaf-1024.webp 1024w, /images/loaf-1600.webp 1600w";
const image = { src: "/images/loaf-1024.webp", alt: "A fresh loaf at dusk" };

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
				{ sources: [...sources, { src: "/images/loaf-0.webp", width: -1 }] },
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
		render(<Hero title="A loaf" image={image} />);
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img).toHaveAttribute("src", "/images/loaf-1024.webp");
		expect(img).not.toHaveAttribute("srcset");
		expect(img).not.toHaveAttribute("sizes");
		expect(img).toHaveAttribute("fetchpriority", "high");
		expect(img).not.toHaveAttribute("loading");
	});

	it("renders the set at the full width over the photo, still eager and at high priority", () => {
		render(<Hero title="A loaf" image={{ ...image, sources }} />);
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img).toHaveAttribute("srcset", srcSet);
		expect(img).toHaveAttribute("sizes", "100vw");
		expect(img).toHaveAttribute("src", "/images/loaf-1024.webp");
		expect(img).toHaveAttribute("fetchpriority", "high");
		expect(img).not.toHaveAttribute("loading");
	});

	it("sizes the split hero's photo at a little over half from 900px and the full width below", () => {
		render(<Hero title="A loaf" layout="split" image={{ ...image, sources }} />);
		expect(screen.getByRole("img", { name: "A fresh loaf at dusk" })).toHaveAttribute(
			"sizes",
			"(min-width: 900px) 54vw, 100vw",
		);
	});

	it("takes a site's own sizes", () => {
		render(
			<Hero
				title="A loaf"
				image={{
					...image,
					sources,
					sizes: "(min-width: 1400px) 1400px, 100vw",
				}}
			/>,
		);
		expect(screen.getByRole("img", { name: "A fresh loaf at dusk" })).toHaveAttribute(
			"sizes",
			"(min-width: 1400px) 1400px, 100vw",
		);
	});

	it("puts the base path on every cut, as on the src", () => {
		render(
			<BasePathProvider base="/proto">
				<Hero title="A loaf" image={{ ...image, sources: sources.slice(0, 2) }} />
			</BasePathProvider>,
		);
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img).toHaveAttribute("src", "/proto/images/loaf-1024.webp");
		expect(img).toHaveAttribute(
			"srcset",
			"/proto/images/loaf-640.webp 640w, /proto/images/loaf-1024.webp 1024w",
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
				poster="/images/loaf-1024.webp"
				posterSet={{ sources }}
				label="The crew"
			/>,
		);
		const poster = screen.getByRole("img", { name: "The crew" });
		expect(poster).toHaveAttribute("srcset", srcSet);
		expect(poster).toHaveAttribute("sizes", "100vw");
		expect(poster).toHaveAttribute("src", "/images/loaf-1024.webp");
		expect(poster).not.toHaveAttribute("loading");
	});

	it("draws no picture from a set when there is no poster", () => {
		render(
			<FullBleedVideo
				src=""
				placeholder="Video: the baker at the oven"
				posterSet={{ sources }}
				label="The crew"
			/>,
		);
		expect(screen.getByRole("img", { name: "The crew" })).not.toHaveAttribute("srcset");
	});
});

describe("ImageFrame's image set", () => {
	it("keeps its width and height, its lazy loading, and its one src without a set", () => {
		render(<ImageFrame src="/images/loaf-1024.webp" alt="Loaf" width={1024} height={683} />);
		const img = screen.getByRole("img", { name: "Loaf" });
		expect(img).not.toHaveAttribute("srcset");
		expect(img).not.toHaveAttribute("sizes");
		expect(img).toHaveAttribute("loading", "lazy");
		expect(img).toHaveAttribute("width", "1024");
	});

	it("renders the set with its width and height, at high priority when it leads", () => {
		render(
			<ImageFrame
				src="/images/loaf-1024.webp"
				alt="Loaf"
				sources={sources}
				width={1024}
				height={683}
				priority
			/>,
		);
		const img = screen.getByRole("img", { name: "Loaf" });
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
				src="/images/loaf-1024.webp"
				alt="Loaf"
				sources={sources}
				sizes="(min-width: 900px) 40vw, 100vw"
			/>,
		);
		expect(screen.getByRole("img", { name: "Loaf" })).toHaveAttribute(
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
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img).toHaveAttribute("srcset", srcSet);
		expect(img).toHaveAttribute("sizes", "calc(100vw - 32px)");
		expect(img).toHaveAttribute("fetchpriority", "high");
	});
});

/** The attributes an `<img>` carries, by name, so a test can say a picture is drawn exactly as before. */
const attributes = (img: Element) => img.getAttributeNames().sort();

describe("HighlightCard's image set (12.3.0)", () => {
	it("draws the one src alone without a set, the same attributes as before sets", () => {
		render(<HighlightCard title="Sourdough" layout="stacked" image={image} />);
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(attributes(img)).toEqual(["alt", "loading", "src"]);
	});

	it("sizes the set by the layout: the square, the stacked picture, and the wide column", () => {
		const { rerender } = render(<HighlightCard title="Sourdough" image={{ ...image, sources }} />);
		const img = () => screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img()).toHaveAttribute("srcset", srcSet);
		expect(img()).toHaveAttribute("sizes", "112px");
		rerender(<HighlightCard title="Sourdough" layout="stacked" image={{ ...image, sources }} />);
		expect(img()).toHaveAttribute("sizes", "(min-width: 700px) 460px, calc(100vw - 32px)");
		rerender(<HighlightCard title="Sourdough" layout="wide" image={{ ...image, sources }} />);
		expect(img()).toHaveAttribute("sizes", "(min-width: 560px) 320px, calc(100vw - 32px)");
	});

	it("takes a site's own sizes, and stays lazy unless it leads", () => {
		render(
			<HighlightCard
				title="Sourdough"
				layout="stacked"
				image={{ ...image, sources, sizes: "50vw" }}
			/>,
		);
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img).toHaveAttribute("sizes", "50vw");
		expect(img).toHaveAttribute("loading", "lazy");
	});

	it("is handed a post's set by BlogIndex's cards", () => {
		render(
			<BlogIndex
				layout="cards"
				items={[
					{
						slug: "hail",
						title: "Spotting hail damage",
						publishedAt: "2026-11-02",
						image: { ...image, sources },
					},
				]}
			/>,
		);
		expect(screen.getByRole("img", { name: "A fresh loaf at dusk" })).toHaveAttribute(
			"srcset",
			srcSet,
		);
	});
});

describe("Gallery's image sets (12.3.0)", () => {
	const photo = { src: image.src, alt: image.alt };

	it("draws a tile's one src alone without a set, the same attributes as before sets", () => {
		render(<Gallery title="Work" photos={[photo]} />);
		expect(attributes(screen.getByRole("img", { name: "A fresh loaf at dusk" }))).toEqual([
			"alt",
			"decoding",
			"loading",
			"src",
		]);
	});

	it("sizes a tile by the grid: three columns, two, and the small tiles", () => {
		const { rerender } = render(<Gallery title="Work" photos={[{ ...photo, sources }]} />);
		const img = () => screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img()).toHaveAttribute("srcset", srcSet);
		expect(img()).toHaveAttribute(
			"sizes",
			"(min-width: 960px) 420px, (min-width: 620px) calc(50vw - 27px), calc(100vw - 32px)",
		);
		rerender(<Gallery title="Work" columns={2} photos={[{ ...photo, sources }]} />);
		expect(img()).toHaveAttribute(
			"sizes",
			"(min-width: 620px) min(50vw - 27px, 640px), calc(100vw - 32px)",
		);
		rerender(<Gallery title="Work" size="sm" photos={[{ ...photo, sources, sizes: "90px" }]} />);
		expect(img()).toHaveAttribute("sizes", "90px");
		rerender(<Gallery title="Work" size="sm" photos={[{ ...photo, sources }]} />);
		expect(img()).toHaveAttribute("sizes", "200px");
	});

	it("puts the base path on every cut", () => {
		render(
			<BasePathProvider base="/proto">
				<Gallery title="Work" photos={[{ ...photo, sources: sources.slice(0, 1) }]} />
			</BasePathProvider>,
		);
		expect(screen.getByRole("img", { name: "A fresh loaf at dusk" })).toHaveAttribute(
			"srcset",
			"/proto/images/loaf-640.webp 640w",
		);
	});
});

describe("FeatureDetail's image set (12.3.0)", () => {
	it("draws the one src alone without a set", () => {
		render(<FeatureDetail title="Repairs" image={image} />);
		expect(attributes(screen.getByRole("img", { name: "A fresh loaf at dusk" }))).toEqual([
			"alt",
			"loading",
			"src",
		]);
	});

	it("sizes the photo by where it sits: beside the copy, beside the points, or alone", () => {
		const set = { ...image, sources };
		const { rerender } = render(<FeatureDetail title="Repairs" image={set} />);
		const img = () => screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img()).toHaveAttribute(
			"sizes",
			"(min-width: 900px) min(50vw - 48px, 640px), calc(100vw - 32px)",
		);
		rerender(<FeatureDetail title="Repairs" heading="above" ticks={["Fast"]} image={set} />);
		expect(img()).toHaveAttribute(
			"sizes",
			"(min-width: 1032px) min(50vw - 36px, 660px), calc(100vw - 32px)",
		);
		rerender(<FeatureDetail title="Repairs" heading="above" image={set} />);
		expect(img()).toHaveAttribute("sizes", "calc(100vw - 32px)");
	});
});

describe("CTASection's image set (12.3.0)", () => {
	const site = { cta: { label: "Get an estimate", href: "/estimate" } };

	it("draws the one src alone without a set, with its width and height", () => {
		render(
			<CTASection
				site={site}
				title="Refer a neighbor"
				image={{ ...image, width: 1200, height: 860 }}
			/>,
		);
		expect(attributes(screen.getByRole("img", { name: "A fresh loaf at dusk" }))).toEqual([
			"alt",
			"height",
			"loading",
			"src",
			"width",
		]);
	});

	it("sizes the set at half the page from 900px and the column below", () => {
		render(<CTASection site={site} title="Refer a neighbor" image={{ ...image, sources }} />);
		const img = screen.getByRole("img", { name: "A fresh loaf at dusk" });
		expect(img).toHaveAttribute("srcset", srcSet);
		expect(img).toHaveAttribute(
			"sizes",
			"(min-width: 900px) min(50vw - 48px, 640px), calc(100vw - 32px)",
		);
	});
});

describe("the menu panel's image sets (12.3.0)", () => {
	function shell(picture: object, feature: object) {
		return render(
			<SiteShell
				site={{
					...testSite,
					nav: [
						{
							label: "Visit",
							to: "/visit",
							columns: [
								{ kind: "picture", image: picture, caption: "The shop", href: "/visit" },
								{ heading: "Plan", links: [{ label: "Hours", href: "/hours" }] },
							],
							feature: {
								title: "Skip the line.",
								cta: { label: "Order ahead", href: "/order" },
								image: feature,
							},
						},
					],
				}}
				basePath="/proto"
				currentPath="/proto/"
			>
				<p>Page</p>
			</SiteShell>,
		);
	}

	it("draws each picture's one src alone without a set, as before sets", () => {
		const { container } = shell(
			{ src: "/images/shop.webp" },
			{ src: "/images/oven.webp", alt: "" },
		);
		const picture = container.querySelector(".nav-mega-picture");
		const card = container.querySelector(".nav-feature-img");
		expect(picture && attributes(picture)).toEqual(["alt", "class", "decoding", "loading", "src"]);
		expect(card && attributes(card)).toEqual(["alt", "class", "decoding", "loading", "src"]);
		expect(picture).toHaveAttribute("src", "/proto/images/shop.webp");
	});

	it("draws each set at 340px, with the base path on every cut", () => {
		const cuts = [{ src: "/images/shop-640.webp", width: 640 }];
		const { container } = shell(
			{ src: "/images/shop.webp", sources: cuts },
			{ src: "/images/oven.webp", alt: "", sources: cuts, sizes: "300px" },
		);
		const picture = container.querySelector(".nav-mega-picture");
		const card = container.querySelector(".nav-feature-img");
		expect(picture).toHaveAttribute("srcset", "/proto/images/shop-640.webp 640w");
		expect(picture).toHaveAttribute("sizes", "340px");
		expect(card).toHaveAttribute("srcset", "/proto/images/shop-640.webp 640w");
		expect(card).toHaveAttribute("sizes", "300px");
	});
});
