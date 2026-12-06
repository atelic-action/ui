// @vitest-environment node

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auditBasePath } from "../../src/scripts/check-base-path";
import { formsToCheck, runFormChecks } from "../../src/scripts/check-forms";
import { auditImages, isCard } from "../../src/scripts/check-images";
import { runCanary } from "../../src/scripts/contact-canary";
import { siteBasePath } from "../../src/scripts/serve-static";

const REWRITES = [
	{ source: "/proto/:path*", destination: "/:path*" },
	{ source: "/proto", destination: "/" },
];

describe("auditBasePath", () => {
	const page = (href: string) => ({
		path: "dist/client/index.html",
		text: `<a href="${href}">x</a>`,
	});

	it("checks nothing at the root and finds no problem", () => {
		const report = auditBasePath({
			configured: undefined,
			override: undefined,
			files: [page("/faqs")],
			vercel: {},
			onVercel: false,
		});
		expect(report).toEqual({ base: "", rehearsal: false, checked: 1, problems: [], warnings: [] });
	});

	it("names each path that skipped the base, and each missing rewrite", () => {
		const report = auditBasePath({
			configured: "/proto",
			override: undefined,
			files: [page("/faqs"), { path: "dist/client/a.css", text: "a{background:url(/img.png)}" }],
			vercel: {},
			onVercel: false,
		});
		expect(report.checked).toBe(2);
		expect(report.problems).toContain("dist/client/index.html: /faqs lacks the base /proto");
		expect(report.problems).toContain("dist/client/a.css: /img.png lacks the base /proto");
		expect(
			report.problems.filter((p) => p.startsWith("vercel.json: missing rewrite")),
		).toHaveLength(2);
	});

	it("only warns about vercel.json on a rehearsal build off Vercel, and fails it on Vercel", () => {
		const input = {
			configured: undefined,
			override: "/proto",
			files: [page("/proto/faqs")],
			vercel: {},
		};
		const local = auditBasePath({ ...input, onVercel: false });
		expect(local.rehearsal).toBe(true);
		expect(local.problems).toEqual([]);
		expect(local.warnings).toHaveLength(2);

		const hosted = auditBasePath({ ...input, onVercel: true });
		expect(hosted.problems).toHaveLength(2);
	});

	it("passes a based build that carries the base and both rewrites", () => {
		const report = auditBasePath({
			configured: "/proto",
			override: undefined,
			files: [page("/proto/faqs")],
			vercel: { rewrites: REWRITES },
			onVercel: true,
		});
		expect(report.problems).toEqual([]);
	});
});

describe("runCanary", () => {
	const ENV = {
		SITE_URL: "https://summit.example.com/",
		CONTACT_EXPECTED_TO: "owner@example.com",
		CONTACT_CANARY_TOKEN: "canary-token",
	};
	const reply = (status: number, body: unknown) =>
		vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

	it("fails on each missing variable, naming it", async () => {
		expect((await runCanary({})).message).toBe("FAIL: SITE_URL is not set");
		expect((await runCanary({ SITE_URL: ENV.SITE_URL })).message).toBe(
			"FAIL: CONTACT_EXPECTED_TO is not set",
		);
		expect(
			(await runCanary({ SITE_URL: ENV.SITE_URL, CONTACT_EXPECTED_TO: "a@b.c" })).message,
		).toBe("FAIL: CONTACT_CANARY_TOKEN is not set");
	});

	it("skips a .invalid host without sending anything", async () => {
		const fetcher = vi.fn();
		const result = await runCanary({ SITE_URL: "https://canary.invalid" }, fetcher);
		expect(result.verdict).toBe("skip");
		expect(fetcher).not.toHaveBeenCalled();
	});

	it("posts the token to the site's relay and passes on an id and the expected inbox", async () => {
		const fetcher = reply(200, { ok: true, id: "re_1", to: "owner@example.com" });
		const result = await runCanary(ENV, fetcher as unknown as typeof fetch);
		expect(result).toEqual({
			verdict: "pass",
			message: "ok: Resend id re_1, destination owner@example.com",
		});
		const [url, init] = fetcher.mock.calls[0];
		expect(url).toBe("https://summit.example.com/api/contact");
		expect(JSON.parse(init.body)).toMatchObject({ canary: "canary-token", company: "" });
	});

	it("fails a relay error, a send with no id, and a destination it did not expect", async () => {
		const run = (status: number, body: unknown) =>
			runCanary(ENV, reply(status, body) as unknown as typeof fetch);
		expect((await run(500, { error: "no key" })).message).toBe("FAIL: relay returned 500: no key");
		expect((await run(200, { ok: true, to: "owner@example.com" })).message).toContain(
			"without an id",
		);
		expect((await run(200, { ok: true, id: "re_1", to: "someone@else.com" })).message).toBe(
			"FAIL: configured destination is someone@else.com, expected owner@example.com",
		);
	});
});

describe("runFormChecks", () => {
	const ENV = {
		SITE_URL: "https://summit.example.com/",
		CONTACT_EXPECTED_TO: "owner@example.com",
		CONTACT_CANARY_TOKEN: "canary-token",
		CANARY_FORMS: "contact, schedule",
	};
	/** Answers each endpoint by its path. */
	function answering(byPath: Record<string, [number, unknown]>) {
		return vi.fn(async (url: string) => {
			const [status, body] = byPath[new URL(url).pathname] ?? [404, {}];
			return new Response(JSON.stringify(body), { status });
		});
	}

	it("checks the contact form alone unless CANARY_FORMS names more", () => {
		expect(formsToCheck({})).toEqual(["contact"]);
		expect(formsToCheck({ CANARY_FORMS: " Schedule ,contact,schedule" })).toEqual([
			"schedule",
			"contact",
		]);
	});

	it("posts each form's canary to its own endpoint and passes each on an id and the expected inbox", async () => {
		const fetcher = answering({
			"/api/contact": [200, { ok: true, id: "re_1", to: "owner@example.com" }],
			"/api/schedule": [200, { ok: true, id: "re_2", to: "owner@example.com" }],
		});
		const checks = await runFormChecks(ENV, fetcher as unknown as typeof fetch);
		expect(checks).toEqual([
			{
				form: "contact",
				result: { verdict: "pass", message: "ok: Resend id re_1, destination owner@example.com" },
			},
			{
				form: "schedule",
				result: { verdict: "pass", message: "ok: Resend id re_2, destination owner@example.com" },
			},
		]);
		const [url, init] = fetcher.mock.calls[1] as unknown as [string, RequestInit];
		expect(url).toBe("https://summit.example.com/api/schedule");
		const body = JSON.parse(String(init.body));
		expect(body).toMatchObject({ canary: "canary-token", company: "", email: "canary@atelic.me" });
		// No kind, day, or time: the canary path asks none, and no CRM ever sees it.
		expect(body).not.toHaveProperty("kind");
		expect(body).not.toHaveProperty("day");
	});

	it("holds the schedule form to SCHEDULE_EXPECTED_TO when it is set", async () => {
		const fetcher = answering({
			"/api/contact": [200, { ok: true, id: "re_1", to: "owner@example.com" }],
			"/api/schedule": [200, { ok: true, id: "re_2", to: "owner@example.com" }],
		});
		const checks = await runFormChecks(
			{ ...ENV, SCHEDULE_EXPECTED_TO: "requests@example.com" },
			fetcher as unknown as typeof fetch,
		);
		expect(checks[0]?.result.verdict).toBe("pass");
		expect(checks[1]?.result.message).toBe(
			"FAIL: configured destination is owner@example.com, expected requests@example.com",
		);
	});

	it("fails the schedule form on its own while the contact form passes, and names a form it does not know", async () => {
		const fetcher = answering({
			"/api/contact": [200, { ok: true, id: "re_1", to: "owner@example.com" }],
			"/api/schedule": [404, {}],
		});
		const checks = await runFormChecks(
			{ ...ENV, CANARY_FORMS: "contact,schedule,quote" },
			fetcher as unknown as typeof fetch,
		);
		expect(checks.map(({ result }) => result.verdict)).toEqual(["pass", "fail", "fail"]);
		expect(checks[1]?.result.message).toBe("FAIL: relay returned 404");
		expect(checks[2]?.result.message).toContain("CANARY_FORMS names quote");
		expect(fetcher).toHaveBeenCalledTimes(2);
	});

	it("skips every form on the off switch, and fails each on a missing variable", async () => {
		const fetcher = vi.fn();
		const off = await runFormChecks(
			{ ...ENV, SITE_URL: "https://canary.invalid" },
			fetcher as unknown as typeof fetch,
		);
		expect(off.map(({ result }) => result.verdict)).toEqual(["skip", "skip"]);
		const bare = await runFormChecks(
			{ SITE_URL: ENV.SITE_URL, CANARY_FORMS: "schedule" },
			fetcher as unknown as typeof fetch,
		);
		expect(bare[0]?.result.message).toBe(
			"FAIL: SCHEDULE_EXPECTED_TO is not set, nor CONTACT_EXPECTED_TO",
		);
		expect(fetcher).not.toHaveBeenCalled();
	});
});

describe("siteBasePath", () => {
	let site: string;
	beforeEach(() => {
		site = mkdtempSync(join(tmpdir(), "serve-static-"));
	});
	afterEach(() => rmSync(site, { recursive: true, force: true }));

	it("serves at the root with no config, and from the config's base when it has one", async () => {
		expect(await siteBasePath(site, {})).toBe("");
		mkdirSync(join(site, "src"));
		writeFileSync(
			join(site, "src", "site.config.ts"),
			'export const site = { url: "https://x.test/proto", basePath: "proto/" };\n',
		);
		expect(await siteBasePath(site, {})).toBe("/proto");
	});

	it("takes the rehearsal override over the config, an empty one meaning the root", async () => {
		expect(await siteBasePath(site, { VITE_BASE_PATH: "/preview" })).toBe("/preview");
		expect(await siteBasePath(site, { VITE_BASE_PATH: "" })).toBe("");
	});
});

describe("auditImages", () => {
	const kb = (n: number) => n * 1024;

	it("passes WebP photos within budget, marks, and the sharing cards", () => {
		const report = auditImages([
			{ path: "public/images/hero.webp", bytes: kb(38) },
			{ path: "public/images/logo-mark.png", bytes: kb(12) },
			{ path: "public/images/og.jpg", bytes: kb(63) },
			{ path: "public/images/about-og.jpg", bytes: kb(210) },
			{ path: "public/images/map.svg", bytes: kb(9) },
		]);
		expect(report).toEqual({ checked: 5, problems: [] });
	});

	it("names a JPEG that is not a card, a PNG photo, and anything over the budget", () => {
		const report = auditImages([
			{ path: "public/images/hero.jpg", bytes: kb(138) },
			{ path: "public/images/team.png", bytes: kb(900) },
			{ path: "public/images/portrait.webp", bytes: kb(476) },
		]);
		expect(report.checked).toBe(3);
		expect(report.problems).toHaveLength(4);
		expect(report.problems[0]).toContain("public/images/hero.jpg ships as JPEG (138 KB)");
		expect(report.problems[1]).toContain("public/images/team.png is a 900 KB PNG");
		expect(report.problems[2]).toContain(
			"public/images/team.png weighs 900 KB, over the 250 KB budget",
		);
		expect(report.problems[3]).toContain("public/images/portrait.webp weighs 476 KB");
	});

	it("knows a card by its name alone", () => {
		expect(isCard("public/images/og.jpg")).toBe(true);
		expect(isCard("public/images/about-og.jpeg")).toBe(true);
		expect(isCard("public/images/dog.jpg")).toBe(false);
		expect(isCard("public/images/og-hero.jpg")).toBe(false);
	});
});
