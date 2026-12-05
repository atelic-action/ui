// @vitest-environment node
import { resolve } from "node:path";
import type { Plugin, UserConfig } from "vite";

/**
 * The two plugins the factory brings are stood in for, so the test reads
 * exactly what the factory hands TanStack Start.
 */
vi.mock("@tanstack/react-start/plugin/vite", () => ({
	tanstackStart: (options: unknown) => ({ name: "start-stand-in", options }),
}));
vi.mock("@vitejs/plugin-react", () => ({
	default: () => ({ name: "react-stand-in" }),
}));

import {
	buildRelease,
	environmentPlugin,
	isPagePath,
	marketingBasePath,
	marketingConfig,
	NOT_FOUND_PAGE,
	sentryUpload,
} from "../../src/vite/marketing-config";

interface StartOptions {
	router?: { basepath: string };
	prerender: { enabled: boolean; crawlLinks: boolean; filter: (page: { path: string }) => boolean };
	pages: Array<{ path: string }>;
	sitemap: { enabled: boolean; host: string };
}

const SITE = { url: "https://summit.example.com" };

function start(config: UserConfig): StartOptions {
	const plugins = (config.plugins ?? []) as Array<Plugin & { options?: StartOptions }>;
	return plugins[0].options as StartOptions;
}

describe("isPagePath", () => {
	it("keeps the crawler off a file in public, where a prerendered page would overwrite it", () => {
		expect(isPagePath({ path: "/images/licenses/denver.webp" })).toBe(false);
		expect(isPagePath({ path: "/files/guide.pdf" })).toBe(false);
		expect(isPagePath({ path: "/proto/images/shot.png" })).toBe(false);
		expect(isPagePath({ path: "/images/shot.png?v=2" })).toBe(false);
	});

	it("lets every page through, a dotted folder and a hash link among them", () => {
		expect(isPagePath({ path: "/" })).toBe(true);
		expect(isPagePath({ path: "/licenses" })).toBe(true);
		expect(isPagePath({ path: "/blog/first-post/" })).toBe(true);
		expect(isPagePath({ path: "/v1.2/notes" })).toBe(true);
		expect(isPagePath({ path: "/#services" })).toBe(true);
	});
});

describe("marketingConfig", () => {
	it("brings TanStack Start and React, in that order", () => {
		const plugins = (marketingConfig({ site: SITE, env: {} }).plugins ?? []) as Plugin[];
		expect(plugins.map((plugin) => plugin.name)).toEqual([
			"start-stand-in",
			"react-stand-in",
			"atelic-build-environment",
		]);
	});

	it("prerenders with the crawler, the 404 first, and a sitemap on the site's own host", () => {
		const config = marketingConfig({
			site: SITE,
			pages: [{ path: "/blog/first-post" }, NOT_FOUND_PAGE],
			env: {},
		});
		const options = start(config);
		expect(config.base).toBe("/");
		expect(options.router).toBeUndefined();
		expect(options.prerender).toEqual({ enabled: true, crawlLinks: true, filter: isPagePath });
		expect(options.pages).toEqual([NOT_FOUND_PAGE, { path: "/blog/first-post" }]);
		expect(options.sitemap).toEqual({ enabled: true, host: "https://summit.example.com" });
	});

	it("leaves CSS code splitting at Vite's default, since no component imports a sheet", () => {
		// Forced off, TanStack Start fails the build looking for a style.css
		// that a site importing every sheet through its base sheet never emits.
		expect(marketingConfig({ site: SITE, env: {} }).build?.cssCodeSplit).toBeUndefined();
	});

	it("lets a site that does import a sheet from a component fold them again", () => {
		const config = marketingConfig({
			site: SITE,
			env: {},
			extend: { build: { cssCodeSplit: false } },
		});
		expect(config.build?.cssCodeSplit).toBe(false);
	});

	it("serves a based cut under its base, with the router's basepath and no sitemap", () => {
		const config = marketingConfig({
			site: { url: "https://summit.atelic.me/proto", basePath: "/proto" },
			env: {},
		});
		expect(config.base).toBe("/proto/");
		expect(start(config).router).toEqual({ basepath: "/proto" });
		expect(start(config).sitemap.enabled).toBe(false);
	});

	it("takes a sitemap host of the site's own when given", () => {
		const options = start(
			marketingConfig({ site: SITE, sitemapHost: "https://www.summit.example.com", env: {} }),
		);
		expect(options.sitemap.host).toBe("https://www.summit.example.com");
	});

	it("points @ at the src of the site Vite is run in, and compiles the package for SSR", () => {
		const config = marketingConfig({ site: SITE, env: {} });
		const alias = config.resolve?.alias as Record<string, string> | undefined;
		expect(alias?.["@"]).toBe(resolve(process.cwd(), "./src"));
		expect(config.ssr?.noExternal).toEqual(["@atelic-action/ui"]);
	});

	it("merges a site's extend over the result", () => {
		const config = marketingConfig({ site: SITE, env: {}, extend: { server: { port: 5180 } } });
		expect(config.server?.port).toBe(5180);
		expect(config.ssr?.noExternal).toEqual(["@atelic-action/ui"]);
	});
});

describe("marketingBasePath", () => {
	it("reads the config's base, normalized", () => {
		expect(marketingBasePath({ url: "https://x.test/proto", basePath: "proto/" }, {})).toBe(
			"/proto",
		);
		expect(marketingBasePath(SITE, {})).toBe("");
	});

	it("refuses a based config whose url does not end with the base", () => {
		expect(() => marketingBasePath({ url: "https://x.test", basePath: "/proto" }, {})).toThrow(
			/must end with basePath/,
		);
	});

	it("lets VITE_BASE_PATH rehearse a base the config does not carry", () => {
		expect(marketingBasePath(SITE, { VITE_BASE_PATH: "/proto" })).toBe("/proto");
	});
});

describe("marketingConfig's error reporting", () => {
	const SENTRY = {
		SENTRY_AUTH_TOKEN: "token",
		SENTRY_ORG: "an-org",
		SENTRY_PROJECT: "a-site",
		VERCEL_GIT_COMMIT_SHA: "0123456789abcdef",
	};

	it("hands the browser the commit as its release, Vercel's first, then the CI's", () => {
		expect(
			marketingConfig({ site: SITE, env: { VERCEL_GIT_COMMIT_SHA: "0123abc", GITHUB_SHA: "ffff" } })
				.define,
		).toEqual({ "import.meta.env.VITE_RELEASE": JSON.stringify("0123abc") });
		expect(marketingConfig({ site: SITE, env: { GITHUB_SHA: "ffff" } }).define).toEqual({
			"import.meta.env.VITE_RELEASE": JSON.stringify("ffff"),
		});
		expect(marketingConfig({ site: SITE, env: {} }).define).toBeUndefined();
	});

	it("leaves the build unchanged when any of the token, the org, the project, or the commit is missing", () => {
		for (const missing of Object.keys(SENTRY)) {
			const env = { ...SENTRY, [missing]: "" };
			const config = marketingConfig({ site: SITE, env });
			expect((config.plugins ?? []).length, missing).toBe(3);
			expect(config.build?.sourcemap, missing).toBeUndefined();
			expect(sentryUpload(env), missing).toBeUndefined();
		}
	});

	it("with all three and a commit, adds the Sentry plugin and hidden source maps", async () => {
		const config = marketingConfig({ site: SITE, env: SENTRY });
		expect(config.build?.sourcemap).toBe("hidden");
		expect(config.plugins).toHaveLength(4);
		expect(sentryUpload(SENTRY)).toEqual({
			org: "an-org",
			project: "a-site",
			authToken: "token",
			release: "0123456789abcdef",
		});
		const plugin = await (config.plugins?.[3] as Promise<Array<{ name: string }>>);
		expect(
			[plugin]
				.flat()
				.map((part) => part.name)
				.join(" "),
		).toMatch(/sentry/i);
	});

	it("names the environment by Vercel's, falling back to the build's mode", () => {
		const define = (env: Record<string, string>, mode: string) => {
			const plugin = environmentPlugin(env);
			const hook = plugin.config as (
				config: unknown,
				context: { mode: string; command: string },
			) => UserConfig;
			return hook({}, { mode, command: "build" }).define;
		};
		expect(define({ VERCEL_ENV: "preview" }, "production")).toEqual({
			"import.meta.env.VITE_ENVIRONMENT": JSON.stringify("preview"),
		});
		expect(define({}, "production")).toEqual({
			"import.meta.env.VITE_ENVIRONMENT": JSON.stringify("production"),
		});
	});

	it("names the release by the commit, the browser and the upload alike", () => {
		expect(buildRelease(SENTRY)).toBe(sentryUpload(SENTRY)?.release);
	});
});
