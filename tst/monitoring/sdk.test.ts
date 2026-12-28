import { addEventProcessor, type Event, getClient } from "@sentry/browser";
import type { HeldLog } from "../../src/monitoring/catcher";
import {
	DENY_URLS,
	IGNORE_ERRORS,
	initSentry,
	scrubBreadcrumb,
	scrubRequest,
	TRAIL_LENGTH,
} from "../../src/monitoring/sdk";

describe("the browser SDK, set up for errors alone", () => {
	it("starts a client with the error integrations, the trail, and no tracing or replay", () => {
		initSentry({
			dsn: "https://key@o1.ingest.example.com/42",
			release: "abc123",
			environment: "test",
		});
		const client = getClient();
		const options = client?.getOptions();
		expect(options?.release).toBe("abc123");
		expect(options?.environment).toBe("test");
		expect(options?.tracesSampleRate).toBeUndefined();
		// A failed fetch reaches the page's own code with its message untouched.
		expect(options?.enhanceFetchErrorMessages).toBe(false);
		const names = (options?.integrations ?? []).map((integration) => integration.name).sort();
		expect(names).toEqual(
			[
				"Breadcrumbs",
				"Dedupe",
				"EventFilters",
				"FunctionToString",
				"GlobalHandlers",
				"HttpContext",
				"LinkedErrors",
			].sort(),
		);
	});

	it("leaves out a browser extension's frames and the in app webview bridges, and nothing else named", () => {
		for (const url of [
			"chrome-extension://abcdef/content.js",
			"moz-extension://abcdef/content.js",
			"safari-extension://abcdef/content.js",
			"safari-web-extension://abcdef/content.js",
		]) {
			expect(DENY_URLS.some((pattern) => pattern.test(url))).toBe(true);
		}
		expect(DENY_URLS.some((pattern) => pattern.test("https://example.com/assets/index.js"))).toBe(
			false,
		);
		expect(IGNORE_ERRORS.some((pattern) => pattern.test("Error: Java object is gone"))).toBe(true);
		expect(IGNORE_ERRORS.some((pattern) => pattern.test("Error invoking postMessage: Java"))).toBe(
			true,
		);
		expect(
			IGNORE_ERRORS.some((pattern) =>
				pattern.test("undefined is not an object (evaluating 'window.webkit.messageHandlers')"),
			),
		).toBe(true);
		expect(IGNORE_ERRORS.some((pattern) => pattern.test("TypeError: x is undefined"))).toBe(false);
		expect(
			IGNORE_ERRORS.some((pattern) =>
				pattern.test(
					"undefined is not an object (evaluating 'window.webkit.messageHandlers.chat.postMessage')",
				),
			),
		).toBe(false);
	});

	it("cuts an event's request to the URL without query or fragment, and the user agent alone", () => {
		const event = scrubRequest({
			request: {
				url: "https://example.com/menu?token=abc&email=a@b.c#frag",
				headers: { Referer: "https://other.example/?x=1", "User-Agent": "Agent/1" },
			},
		});
		expect(event.request).toEqual({
			url: "https://example.com/menu",
			headers: { "User-Agent": "Agent/1" },
		});
		expect(
			scrubRequest({ request: { headers: { Referer: "https://o.example/?x=1" } } }).request,
		).toEqual({});
		const framed = scrubRequest({
			exception: {
				values: [
					{ stacktrace: { frames: [{ filename: "https://example.com/menu?email=a@b.c#x" }] } },
				],
			},
		});
		expect(framed.exception?.values?.[0]?.stacktrace?.frames?.[0]?.filename).toBe(
			"https://example.com/menu",
		);
		expect(getClient()?.getOptions().beforeSend).toBe(scrubRequest);
	});
});

/**
 * Every event the SDK prepared, held here so nothing is sent. One processor
 * for the whole file: the SDK keeps a processor for the life of the page,
 * and the first to hold an event is the last to see it.
 */
const seen: Event[] = [];
beforeAll(() => {
	addEventProcessor((event) => {
		seen.push(event);
		return null;
	});
});
beforeEach(() => {
	seen.length = 0;
});

describe("the trail an event carries", () => {
	it("keeps a request's method, bare address, and status, and nothing else of it", () => {
		expect(
			scrubBreadcrumb({
				category: "fetch",
				type: "http",
				level: "error",
				timestamp: 12,
				message: "a message",
				data: {
					method: "POST",
					url: "https://api.example.com/contact?email=a@b.c#frag",
					status_code: 500,
					request_body_size: 120,
				},
			}),
		).toEqual({
			category: "fetch",
			type: "http",
			level: "error",
			timestamp: 12,
			data: { method: "POST", url: "https://api.example.com/contact", status_code: 500 },
		});
		expect(
			scrubBreadcrumb({ category: "xhr", data: { method: "GET", url: "/api/menu?token=abc" } })
				?.data,
		).toEqual({ method: "GET", url: "/api/menu", status_code: undefined });
	});

	it("drops a user and password from an address, and the payload of a data: one", () => {
		const cut = (url: string) => scrubBreadcrumb({ category: "xhr", data: { url } })?.data?.url;
		expect(cut("https://user:secret@api.example.com/menu")).toBe("https://api.example.com/menu");
		expect(cut("//user@api.example.com/menu")).toBe("//api.example.com/menu");
		expect(cut("https://api.example.com/users/@me")).toBe("https://api.example.com/users/@me");
		expect(cut("data:image/png;base64,iVBORw0KGgo=")).toBe("data:");
	});

	it("keeps where a move between pages left and went, cut the same way", () => {
		expect(
			scrubBreadcrumb({
				category: "navigation",
				data: { from: "/menu?token=abc", to: "/contact?email=a@b.c#form" },
			})?.data,
		).toEqual({ from: "/menu", to: "/contact" });
	});

	it("drops every other kind of step: a click, a key, a console line, the SDK's own event", () => {
		for (const category of ["ui.click", "ui.input", "console", "sentry.event", undefined]) {
			expect(scrubBreadcrumb({ category, message: "button.send" })).toBeNull();
		}
	});

	it("reaches an event through the client: a failed request rides on the error after it", async () => {
		const { capture } = initSentry({ dsn: "https://key@o1.ingest.example.com/42" });
		const options = getClient()?.getOptions();
		expect(options?.beforeBreadcrumb).toBe(scrubBreadcrumb);
		expect(options?.maxBreadcrumbs).toBe(TRAIL_LENGTH);
		// A fetch that cannot leave the page: nothing listens on port 9.
		await fetch("http://127.0.0.1:9/menu?token=abc").catch(() => undefined);
		capture(new Error("after a cut off request"), "error");
		await vi.waitFor(() => expect(seen).toHaveLength(1));
		const requests = (seen[0]?.breadcrumbs ?? []).filter((step) => step.category === "fetch");
		expect(requests.at(-1)).toMatchObject({
			level: "error",
			data: { method: "GET", url: "http://127.0.0.1:9/menu" },
		});
		expect(JSON.stringify(seen[0]?.breadcrumbs)).not.toContain("token");
	});
});

describe("what a capture carries", () => {
	it("tags an error by what raised it, marks a replayed one early, and counts what the catcher dropped", async () => {
		const { capture } = initSentry({ dsn: "https://key@o1.ingest.example.com/42" });
		capture(new Error("thrown before the app ran"), "error", true, 3);
		capture(new Error("render crash"), "boundary");
		await vi.waitFor(() => expect(seen).toHaveLength(2));
		expect(seen[0]?.tags).toMatchObject({ source: "error", early: "true" });
		expect(seen[0]?.extra).toEqual({ earlyDropped: 3 });
		expect(seen[1]?.tags).toEqual({ source: "boundary" });
		expect(seen[1]?.extra).toBeUndefined();
	});
});

describe("what a log carries", () => {
	/** One log line as the SDK took it, before it is buffered. */
	interface SeenLog {
		level: string;
		message: unknown;
		attributes?: Record<string, unknown>;
	}

	/**
	 * A fresh client whose log lines are read off the SDK's own hook and
	 * then dropped, so nothing is sent. Its events are held in `seen`.
	 */
	function start() {
		const { log } = initSentry({ dsn: "https://key@o1.ingest.example.com/42" });
		const events = seen;
		const lines: SeenLog[] = [];
		const client = getClient();
		client?.on("beforeCaptureLog", (line) => {
			lines.push({ level: line.level, message: line.message, attributes: { ...line.attributes } });
		});
		// The line is dropped once seen: the buffer never fills, so nothing flushes.
		if (client) client.getOptions().beforeSendLog = () => null;
		return { log, events, lines };
	}

	const entry = (over: Partial<HeldLog>): HeldLog => ({
		level: "info",
		message: "The menu opened",
		fields: { route: "menu", items: 12, open: true },
		at: 0,
		...over,
	});

	it("at info writes the line with its fields and raises no issue", async () => {
		const { log, events, lines } = start();
		log(entry({}));
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(events).toHaveLength(0);
		expect(lines).toHaveLength(1);
		expect(lines[0]?.level).toBe("info");
		expect(lines[0]?.message).toBe("The menu opened");
		expect(lines[0]?.attributes).toMatchObject({ route: "menu", items: 12, open: true });
		expect(lines[0]?.attributes).not.toHaveProperty("early");
	});

	it("at error writes the line and raises one issue, tagged by its fields and grouped by name and message", async () => {
		const { log, events, lines } = start();
		const stopped = new Error("The contact form did not send");
		stopped.name = "SpamCheckUnanswered";
		log(
			entry({
				level: "error",
				message: "The contact form did not send",
				fields: { form: "contact", reason: "no-token" },
				error: stopped,
			}),
		);
		await vi.waitFor(() => expect(events).toHaveLength(1));
		expect(lines).toHaveLength(1);
		expect(lines[0]?.level).toBe("error");
		expect(lines[0]?.attributes).toMatchObject({ form: "contact", reason: "no-token" });
		expect(events[0]?.level).toBe("error");
		expect(events[0]?.tags).toEqual({ form: "contact", reason: "no-token", source: "handled" });
		expect(events[0]?.fingerprint).toEqual([
			"SpamCheckUnanswered",
			"The contact form did not send",
		]);
		expect(events[0]?.exception?.values?.at(-1)).toMatchObject({
			type: "SpamCheckUnanswered",
			value: "The contact form did not send",
		});
	});

	it("marks a log held before the SDK loaded early, on its line and on its issue", async () => {
		const { log, events, lines } = start();
		log(entry({ level: "fatal", error: new Error("The page could not start") }), true);
		await vi.waitFor(() => expect(events).toHaveLength(1));
		expect(lines[0]?.attributes).toMatchObject({ early: true });
		expect(events[0]?.level).toBe("fatal");
		expect(events[0]?.tags).toMatchObject({ source: "handled", early: "true" });
	});

	it("never lets a field named source change what raised the issue", async () => {
		const { log, events } = start();
		log(entry({ level: "error", fields: { source: "form" }, error: new Error("Stopped") }));
		await vi.waitFor(() => expect(events).toHaveLength(1));
		expect(events[0]?.tags).toEqual({ source: "handled" });
	});
});
