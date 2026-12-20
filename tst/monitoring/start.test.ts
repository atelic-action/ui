import { errorCatcherScript, readCatcher } from "../../src/monitoring/catcher";

const { capture, log, initSentry } = vi.hoisted(() => {
	const capture = vi.fn();
	const log = vi.fn();
	return { capture, log, initSentry: vi.fn((_options: unknown) => ({ capture, log })) };
});
vi.mock("../../src/monitoring/sdk", () => ({ initSentry }));

import { logger } from "../../src/monitoring/logger";
import {
	afterFirstPaint,
	LAUNCH_CHECK_MESSAGE,
	startErrorReporting,
} from "../../src/monitoring/start";

function clear() {
	const catcher = readCatcher(window);
	if (catcher) {
		window.removeEventListener("error", catcher.onError);
		window.removeEventListener("unhandledrejection", catcher.onRejection);
	}
	delete (window as { __atelicErrors?: unknown }).__atelicErrors;
}

function rejectOnWindow(reason: unknown) {
	const event = new Event("unhandledrejection") as Event & { reason: unknown };
	event.reason = reason;
	window.dispatchEvent(event);
}

/** Lets the timers and the SDK's dynamic import settle. */
async function settle() {
	await new Promise((resolve) => setTimeout(resolve, 0));
	await vi.waitFor(() => expect(initSentry).toHaveBeenCalled());
	await new Promise((resolve) => setTimeout(resolve, 0));
}

/** Runs the inline script on the test's window, as the page's first script would. */
function runInline() {
	// biome-ignore lint/security/noGlobalEval: the package's own constant script, run as a page would run it
	window.eval(errorCatcherScript);
}

describe("startErrorReporting", () => {
	beforeEach(() => {
		clear();
		capture.mockClear();
		log.mockClear();
		initSentry.mockClear();
	});
	afterEach(clear);

	it("with no DSN installs nothing and loads nothing", async () => {
		startErrorReporting({});
		startErrorReporting({ dsn: "" });
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(readCatcher(window)).toBeUndefined();
		expect(initSentry).not.toHaveBeenCalled();
	});

	it("replays what the inline script held before it started, each marked early, and reports nothing twice", async () => {
		runInline();
		const early = new Error("thrown before the app ran");
		window.dispatchEvent(new ErrorEvent("error", { error: early, message: early.message }));
		rejectOnWindow("rejected before the app ran");

		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42", release: "abc123" });
		await settle();

		expect(initSentry).toHaveBeenCalledWith({
			dsn: "https://key@o1.ingest.example.com/42",
			release: "abc123",
			environment: undefined,
		});
		expect(capture.mock.calls).toEqual([
			[early, "error", true, 0],
			["rejected before the app ran", "unhandledrejection", true, 0],
		]);
		const catcher = readCatcher(window);
		expect(catcher?.q).toHaveLength(0);

		// The catcher's own listeners are off: the SDK's handlers have the window now.
		const quiet = (event: Event) => event.preventDefault();
		window.addEventListener("error", quiet);
		window.dispatchEvent(new ErrorEvent("error", { error: new Error("later"), cancelable: true }));
		window.removeEventListener("error", quiet);
		expect(catcher?.q).toHaveLength(0);
		expect(capture).toHaveBeenCalledTimes(2);

		// An error handed over by hand (a boundary's) goes straight to the SDK, not early.
		const crash = new Error("render crash");
		catcher?.report?.(crash, "boundary");
		expect(capture).toHaveBeenLastCalledWith(crash, "boundary");
	});

	it("replays the logs held before the SDK loaded, in order and marked early, after the held errors", async () => {
		runInline();
		const order: string[] = [];
		capture.mockImplementation(() => order.push("capture"));
		log.mockImplementation(() => order.push("log"));
		rejectOnWindow("rejected before the app ran");
		const stopped = new Error("The contact form did not send");
		logger.info("The menu opened", { route: "menu" });
		logger.error("The contact form did not send", { error: stopped, form: "contact" });

		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		await settle();
		capture.mockReset();
		log.mockReset();

		expect(order).toEqual(["capture", "log", "log"]);
		expect(readCatcher(window)?.logs).toHaveLength(0);
	});

	it("hands each held log to the SDK as it was written, with early set", async () => {
		runInline();
		const stopped = new Error("The contact form did not send");
		logger.info("The menu opened", { route: "menu" });
		logger.error("The contact form did not send", { error: stopped, form: "contact" });

		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		await settle();

		expect(log.mock.calls).toEqual([
			[
				{
					level: "info",
					message: "The menu opened",
					fields: { route: "menu" },
					at: expect.any(Number),
				},
				true,
				0,
			],
			[
				{
					level: "error",
					message: "The contact form did not send",
					fields: { form: "contact" },
					error: stopped,
					at: expect.any(Number),
				},
				true,
				0,
			],
		]);

		// A log written once the SDK is up goes straight to it, not early.
		logger.warn("The map took long to draw", { route: "contact" });
		expect(log).toHaveBeenCalledTimes(3);
		expect(log.mock.calls[2]).toEqual([
			{
				level: "warn",
				message: "The map took long to draw",
				fields: { route: "contact" },
				at: expect.any(Number),
			},
		]);
		expect(readCatcher(window)?.logs).toHaveLength(0);
	});

	it("sends the held logs after one that cannot be sent, and says how many were dropped", async () => {
		runInline();
		logger.info("The first line");
		logger.info("The second line");
		const catcher = readCatcher(window);
		if (catcher) catcher.droppedLogs = 2;
		log.mockImplementationOnce(() => {
			throw new Error("The SDK refused this one");
		});

		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		await settle();

		expect(
			log.mock.calls.map(([entry, early, dropped]) => [entry.message, early, dropped]),
		).toEqual([
			["The first line", true, 2],
			["The second line", true, 2],
		]);
	});

	it("installs the catcher itself when the page has no inline script", async () => {
		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		const catcher = readCatcher(window);
		expect(catcher).toBeDefined();
		rejectOnWindow("before the SDK");
		await settle();
		expect(capture).toHaveBeenCalledWith("before the SDK", "unhandledrejection", true, 0);
	});
});

describe("afterFirstPaint", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	/** A stand in window: a document state, timers, and listeners, and whatever observer it is given. */
	function fakeWindow(readyState: string, Observer?: unknown) {
		const target = new EventTarget();
		return Object.assign(target, {
			document: { readyState },
			setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
			PerformanceObserver: Observer,
		}) as unknown as Window;
	}

	it("falls back to the load event when the observer cannot report paints", () => {
		vi.useFakeTimers();
		const Observer = Object.assign(vi.fn(), { supportedEntryTypes: ["resource"] });
		const win = fakeWindow("loading", Observer);
		const task = vi.fn();
		afterFirstPaint(task, win);
		expect(Observer).not.toHaveBeenCalled();
		vi.advanceTimersByTime(100);
		expect(task).not.toHaveBeenCalled();
		win.dispatchEvent(new Event("load"));
		expect(task).toHaveBeenCalledOnce();
		vi.advanceTimersByTime(20_000);
		expect(task).toHaveBeenCalledOnce();
	});

	it("falls back to the load event with no observer at all, and runs at once on a loaded page", () => {
		vi.useFakeTimers();
		const loading = fakeWindow("loading");
		const first = vi.fn();
		afterFirstPaint(first, loading);
		loading.dispatchEvent(new Event("load"));
		expect(first).toHaveBeenCalledOnce();

		const loaded = fakeWindow("complete");
		const second = vi.fn();
		afterFirstPaint(second, loaded);
		vi.advanceTimersByTime(0);
		expect(second).toHaveBeenCalledOnce();
	});

	it("runs after ten seconds whatever happens", () => {
		vi.useFakeTimers();
		const win = fakeWindow("loading");
		const task = vi.fn();
		afterFirstPaint(task, win);
		vi.advanceTimersByTime(9_999);
		expect(task).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(task).toHaveBeenCalledOnce();
	});

	it("waits for first contentful paint where the observer reports paints", () => {
		vi.useFakeTimers();
		let callback: ((list: { getEntriesByName: (name: string) => unknown[] }) => void) | undefined;
		const observe = vi.fn();
		const Observer = Object.assign(
			vi.fn(function (this: unknown, fn: typeof callback) {
				callback = fn;
				return { observe, disconnect: vi.fn() };
			}),
			{ supportedEntryTypes: ["paint"] },
		);
		const win = fakeWindow("loading", Observer);
		const task = vi.fn();
		afterFirstPaint(task, win);
		expect(observe).toHaveBeenCalledWith({ type: "paint", buffered: true });
		win.dispatchEvent(new Event("load"));
		vi.advanceTimersByTime(0);
		expect(task).not.toHaveBeenCalled();
		callback?.({ getEntriesByName: (name) => (name === "first-contentful-paint" ? [{}] : []) });
		vi.advanceTimersByTime(0);
		expect(task).toHaveBeenCalledOnce();
	});
});

describe("startErrorReporting's count of what the catcher let go", () => {
	beforeEach(() => {
		clear();
		capture.mockClear();
		log.mockClear();
		initSentry.mockClear();
	});
	afterEach(clear);

	it("hands the SDK how many errors the catcher dropped past its cap, with each it replays", async () => {
		runInline();
		for (let i = 0; i < 23; i++) rejectOnWindow(`burst ${i}`);
		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		await settle();
		expect(capture).toHaveBeenCalledTimes(20);
		for (const call of capture.mock.calls) expect(call[3]).toBe(3);
	});
});

describe("startErrorReporting's environment and launch check", () => {
	beforeEach(() => {
		clear();
		capture.mockClear();
		log.mockClear();
		initSentry.mockClear();
	});
	afterEach(() => {
		clear();
		vi.unstubAllEnvs();
		vi.useRealTimers();
	});

	it("files errors under the build's VITE_ENVIRONMENT when the caller names none", async () => {
		vi.stubEnv("VITE_ENVIRONMENT", "preview");
		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		await settle();
		expect(initSentry).toHaveBeenCalledWith(expect.objectContaining({ environment: "preview" }));
	});

	it("takes the caller's environment over the build's", async () => {
		vi.stubEnv("VITE_ENVIRONMENT", "preview");
		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42", environment: "staging" });
		await settle();
		expect(initSentry).toHaveBeenCalledWith(expect.objectContaining({ environment: "staging" }));
	});

	it("puts the launch check on the catcher, which throws its named error on the next turn", () => {
		vi.useFakeTimers();
		startErrorReporting({ dsn: "https://key@o1.ingest.example.com/42" });
		const test = readCatcher(window)?.test;
		expect(test).toBeTypeOf("function");
		test?.();
		expect(() => vi.runOnlyPendingTimers()).toThrow(LAUNCH_CHECK_MESSAGE);
	});

	it("puts no launch check on a page where reporting never started", () => {
		startErrorReporting({});
		expect(readCatcher(window)?.test).toBeUndefined();
	});
});
