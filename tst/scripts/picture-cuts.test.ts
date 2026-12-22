// @vitest-environment node
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { webpSize } from "../../src/lib/webpSize";
import {
	GENERATED_FILE,
	namedImages,
	pictureCuts,
	picturesModule,
	type Resize,
} from "../../src/scripts/picture-cuts";

/** The header of an extended WebP `width` by `height`, all `webpSize` reads. */
function webp(width: number, height: number): Uint8Array {
	const bytes = new Uint8Array(30);
	bytes.set(new TextEncoder().encode("RIFF"), 0);
	bytes.set(new TextEncoder().encode("WEBPVP8X"), 8);
	const u24 = (at: number, value: number) => {
		bytes[at] = value & 0xff;
		bytes[at + 1] = (value >> 8) & 0xff;
		bytes[at + 2] = (value >> 16) & 0xff;
	};
	u24(24, width - 1);
	u24(27, height - 1);
	return bytes;
}

describe("webpSize", () => {
	it("reads an extended WebP's width and height from its header", () => {
		expect(webpSize(webp(1523, 996))).toEqual({ width: 1523, height: 996 });
	});

	it("reads a lossy and a lossless one", () => {
		const lossy = webp(1, 1);
		lossy.set(new TextEncoder().encode("VP8 "), 12);
		lossy[26] = 1200 & 0xff;
		lossy[27] = 1200 >> 8;
		lossy[28] = 800 & 0xff;
		lossy[29] = 800 >> 8;
		expect(webpSize(lossy)).toEqual({ width: 1200, height: 800 });

		const lossless = webp(1, 1);
		lossless.set(new TextEncoder().encode("VP8L"), 12);
		lossless[20] = 0x2f;
		// 14 bits of width less one, then 14 of height less one: 640 by 480.
		const packed = (640 - 1) | ((480 - 1) << 14);
		lossless[21] = packed & 0xff;
		lossless[22] = (packed >> 8) & 0xff;
		lossless[23] = (packed >> 16) & 0xff;
		lossless[24] = (packed >> 24) & 0xff;
		expect(webpSize(lossless)).toEqual({ width: 640, height: 480 });
	});

	it("reads anything that is not a WebP as undefined", () => {
		expect(webpSize(new TextEncoder().encode("not a picture, and far too short"))).toBeUndefined();
	});
});

describe("namedImages", () => {
	it("finds every WebP under /images a page names, in src, srcset, and a preload, once each", () => {
		const html = `<link rel="preload" imageSrcSet="/images/a-640.webp 640w, /images/a.webp 1523w"/>
			<img src="/images/a.webp" srcset="/images/a-640.webp 640w"/><img src="/logo.svg"/>
			<div style="background:url(/images/blog/b-800.webp)"></div>`;
		expect(namedImages(html).sort()).toEqual([
			"/images/a-640.webp",
			"/images/a.webp",
			"/images/blog/b-800.webp",
		]);
	});

	it("reads a path under a base path from /images on", () => {
		expect(namedImages(`<img src="/proto/images/a-640.webp"/>`)).toEqual(["/images/a-640.webp"]);
	});

	it("never names a picture at an outside address, whose path is not the site's", () => {
		const html = `<img src="https://cdn.example.com/images/job.webp"/>
			<img srcset="https://cdn.example.com/images/job-640.webp 640w, https://cdn.example.com/images/job.webp 1600w"/>
			<a href="http://example.com/proto/images/b.webp">b</a>
			<div style="background:url(https://cdn.example.com/images/c.webp)"></div>`;
		expect(namedImages(html)).toEqual([]);
	});

	it("names a picture at an address on the page's own origin, as og:image writes it", () => {
		const html = `<link rel="canonical" href="https://acme.example.com/about"/>
			<meta property="og:image" content="https://acme.example.com/images/hero-1024.webp"/>
			<img src="https://cdn.example.com/images/job.webp"/>`;
		expect(namedImages(html)).toEqual(["/images/hero-1024.webp"]);
	});

	it("names a path after a backtick, a colon, or an entity quote", () => {
		const html =
			'<script>var a = {src:`/images/a.webp`}</script><div style="--bg:/images/b.webp"></div><p data-x=&apos;/images/c.webp&apos;></p><i data-y=&#34;/images/d.webp&#34;></i>';
		expect(namedImages(html).sort()).toEqual([
			"/images/a.webp",
			"/images/b.webp",
			"/images/c.webp",
			"/images/d.webp",
		]);
	});

	it("never names a picture at a protocol relative address", () => {
		const html = `<img src="//cdn.example.com/images/a.webp" srcset="//cdn.example.com/images/a-640.webp 640w"/>
			<div style="background:url(//cdn.example.com/images/b.webp)"></div>`;
		expect(namedImages(html)).toEqual([]);
	});

	it("names a local path in src, in a srcset of several, and in url(), beside outside ones", () => {
		const html = `<img src="/images/a.webp" alt=""/><img src="https://cdn.example.com/images/a.webp"/>
			<img srcset="/images/b-640.webp 640w, /images/b-1024.webp 1024w,/images/b.webp 1523w"/>
			<img srcset="https://cdn.example.com/images/b-800.webp 800w, /proto/images/b-800.webp 800w"/>
			<div style="background:url(/images/c.webp)"></div>
			<div style="background-image:url(&quot;/proto/images/d.webp&quot;)"></div>
			<div style="background:url('/images/e.webp')"></div>`;
		expect(namedImages(html).sort()).toEqual([
			"/images/a.webp",
			"/images/b-1024.webp",
			"/images/b-640.webp",
			"/images/b-800.webp",
			"/images/b.webp",
			"/images/c.webp",
			"/images/d.webp",
			"/images/e.webp",
		]);
	});
});

describe("picturesModule", () => {
	it("writes each picture's size, sorted by path, under the command's name", () => {
		expect(picturesModule({ "/images/b.webp": [800, 600], "/images/a.webp": [1600, 900] })).toBe(
			[
				"// Generated by atelic-picture-cuts from public/images. Do not edit.",
				"// Each picture's own width and height, which its cuts are chosen by.",
				"",
				"export const pictureDimensions: Record<string, readonly [number, number]> = {",
				'\t"/images/a.webp": [1600, 900],',
				'\t"/images/b.webp": [800, 600],',
				"};",
				"",
			].join("\n"),
		);
	});
});

describe("pictureCuts", () => {
	let site: string;
	const made: string[] = [];
	/** Writes a cut the size its name says, the picture's own shape, as magick would. */
	const resize: Resize = (from, to, width) => {
		const size = webpSize(readFileSync(from));
		made.push(to.slice(site.length));
		writeFileSync(to, webp(width, Math.round(((size?.height ?? 1) * width) / (size?.width ?? 1))));
		return undefined;
	};
	const put = (path: string, bytes: Uint8Array | string) => {
		mkdirSync(dirname(join(site, path)), { recursive: true });
		writeFileSync(join(site, path), bytes);
	};
	const page = (html: string) => put("dist/client/index.html", html);

	beforeEach(() => {
		site = realpathSync(mkdtempSync(join(tmpdir(), "picture-cuts-")));
		made.length = 0;
		put("public/images/loaf.webp", webp(1523, 996));
		put("public/images/blog/porch.webp", webp(1018, 764));
		put("public/images/small.webp", webp(600, 400));
		mkdirSync(join(site, "src/content"), { recursive: true });
	});
	afterEach(() => rmSync(site, { recursive: true, force: true }));

	it("writes the record of every picture wider than the narrowest cut, and says it has no build to read", () => {
		const report = pictureCuts(site, { resize });
		expect(report.problems).toEqual([]);
		expect(readFileSync(join(site, GENERATED_FILE), "utf8")).toBe(
			picturesModule({
				"/images/blog/porch.webp": [1018, 764],
				"/images/loaf.webp": [1523, 996],
			}),
		);
		expect(report.lines).toContain("no build in dist/client to read; build, then run this again");
		expect(made).toEqual([]);
	});

	it("makes each cut the built pages name and the folder lacks, at its width, and leaves a cut that exists", () => {
		put("public/images/loaf-800.webp", webp(800, 523));
		page(
			`<img src="/images/loaf-1024.webp" srcset="/images/loaf-640.webp 640w, /images/loaf-800.webp 800w, /images/loaf-1024.webp 1024w"/>`,
		);
		const report = pictureCuts(site, { resize });
		expect(report.problems).toEqual([]);
		expect(made.sort()).toEqual(["/public/images/loaf-1024.webp", "/public/images/loaf-640.webp"]);
		expect(webpSize(readFileSync(join(site, "public/images/loaf-640.webp")))?.width).toBe(640);
		// A cut is not a picture of its own: the record still names the one file.
		expect(readFileSync(join(site, GENERATED_FILE), "utf8")).not.toContain("loaf-640");
	});

	it("makes every named cut again with force", () => {
		put("public/images/loaf-800.webp", webp(800, 523));
		page(`<img src="/images/loaf-800.webp"/>`);
		pictureCuts(site, { resize, force: true });
		expect(made).toEqual(["/public/images/loaf-800.webp"]);
	});

	it("never cuts a picture wider than itself, nor anything a page names that has no picture", () => {
		page(`<img src="/images/blog/porch-1600.webp"/><img src="/images/gone-640.webp"/>`);
		const report = pictureCuts(site, { resize });
		expect(made).toEqual([]);
		expect(report.problems).toEqual([
			"/images/blog/porch-1600.webp would be wider than /images/blog/porch.webp; a cut is never upscaled",
			"a built page names /images/gone-640.webp, which nothing can make",
		]);
	});

	it("reports a cut that could not be made", () => {
		page(`<img src="/images/loaf-640.webp"/>`);
		const report = pictureCuts(site, { resize: () => "magick could not run" });
		expect(report.problems).toEqual(["/images/loaf-640.webp: magick could not run"]);
	});

	it("deletes with prune the cuts no built page names, and keeps the pictures", () => {
		put("public/images/loaf-920.webp", webp(920, 602));
		put("public/images/loaf-640.webp", webp(640, 419));
		page(`<img src="/images/loaf-640.webp"/>`);
		const report = pictureCuts(site, { resize, prune: true });
		expect(report.lines).toContain("/images/loaf-920.webp removed: no built page names it");
		expect(existsSync(join(site, "public/images/loaf-920.webp"))).toBe(false);
		expect(existsSync(join(site, "public/images/loaf-640.webp"))).toBe(true);
		expect(existsSync(join(site, "public/images/loaf.webp"))).toBe(true);
	});

	it("keeps a picture whose name ends in a number, even with force and prune", () => {
		put("public/images/team-2.webp", webp(1200, 800));
		put("public/images/team.webp", webp(1600, 900));
		page(`<img src="/images/team-2.webp"/>`);
		pictureCuts(site, { resize, force: true, prune: true });
		expect(webpSize(readFileSync(join(site, "public/images/team-2.webp")))?.width).toBe(1200);
	});

	it("takes a formatter's rewrite of the record as fresh", () => {
		put("public/images/loaf.webp", webp(920, 602));
		pictureCuts(site, { resize });
		const file = join(site, GENERATED_FILE);
		writeFileSync(
			file,
			readFileSync(file, "utf8").replace(/\n\t/g, "\n    ").replace("],\n}", "]\n}"),
		);
		expect(pictureCuts(site, { check: true }).problems).toEqual([]);
	});

	it("prunes nothing without a build to read", () => {
		put("public/images/loaf-920.webp", webp(920, 602));
		pictureCuts(site, { resize, prune: true });
		expect(existsSync(join(site, "public/images/loaf-920.webp"))).toBe(true);
	});

	describe("with check", () => {
		beforeEach(() => {
			pictureCuts(site, { resize });
			put("dist/client/images/loaf-640.webp", webp(640, 419));
		});

		it("passes a fresh record, a build holding every image its pages name, and true cuts", () => {
			put("public/images/loaf-640.webp", webp(640, 419));
			page(`<img src="/proto/images/loaf-640.webp"/>`);
			expect(pictureCuts(site, { check: true })).toEqual({
				lines: ["every image the pages name is there"],
				problems: [],
			});
		});

		it("fails a stale record and writes nothing", () => {
			put("public/images/new.webp", webp(1200, 800));
			const report = pictureCuts(site, { check: true });
			expect(report.problems).toEqual([`${GENERATED_FILE} is stale: run \`atelic-picture-cuts\``]);
			expect(readFileSync(join(site, GENERATED_FILE), "utf8")).not.toContain("new.webp");
		});

		it("passes a page that draws a picture from an outside address the build never holds", () => {
			put("public/images/loaf-640.webp", webp(640, 419));
			page(
				`<img src="/images/loaf-640.webp"/><img src="https://cdn.example.com/images/job.webp"/><img src="//cdn.example.com/images/job-800.webp"/>`,
			);
			expect(pictureCuts(site, { check: true }).problems).toEqual([]);
		});

		it("fails a page that names an image the build lacks", () => {
			page(`<img src="/images/loaf-800.webp"/>`);
			expect(pictureCuts(site, { check: true }).problems).toEqual([
				"a built page names /images/loaf-800.webp, which is not there: run `atelic-picture-cuts`, then build",
			]);
		});

		it("fails a cut that is not the width its name says", () => {
			put("public/images/loaf-640.webp", webp(700, 458));
			expect(pictureCuts(site, { check: true }).problems).toEqual([
				"/images/loaf-640.webp is 700 wide, not 640",
			]);
		});
	});
});
