import {
	CATCHER_CAP,
	type Catcher,
	errorCatcherScript,
	type HeldLog,
	installCatcher,
	readCatcher,
} from "../../src/monitoring/catcher";
import { logger } from "../../src/monitoring/logger";

/** Runs the inline script on the test's window, as the page's first script would. */
function runInline() {
	// biome-ignore lint/security/noGlobalEval: the package's own constant script, run as a page would run it
	window.eval(errorCatcherScript);
}

/** Takes the catcher off the test's window, its listeners with it. */
function clear() {
	const catcher = readCatcher(window);
	if (catcher) {
		window.removeEventListener("error", catcher.onError);
		window.removeEventListener("unhandledrejection", catcher.onRejection);
	}
	delete (window as { __atelicErrors?: unknown }).__atelicErrors;
}

describe("the logger on a page where nothing is listening", () => {
	beforeEach(clear);
	afterEach(clear);

	it("lets every level go quietly, and installs no catcher", () => {
		expect(() => {
			logger.debug("The menu opened");
			logger.info("The menu opened", { route: "menu" });
			logger.warn("The map took long to draw");
			logger.error("The contact form did not send", { error: new Error("Stopped") });
			logger.fatal("The page could not start");
		}).not.toThrow();
		expect(readCatcher(window)).toBeUndefined();
	});
});

/** The two ways a catcher is installed, held to one contract. */
const installs: Array<[string, () => Catcher]> = [
	[
		"the inline script",
		() => {
			runInline();
			return readCatcher(window) as Catcher;
		},
	],
	["installCatcher", () => installCatcher(window)],
];

describe.each(installs)("the logger over a catcher installed by %s", (_name, install) => {
	beforeEach(clear);
	afterEach(clear);

	it("holds a log on the catcher before the SDK has loaded, in the order written", () => {
		const catcher = install();
		expect(catcher.logs).toBeUndefined();
		const before = Date.now();
		logger.info("The menu opened", { route: "menu" });
		logger.warn("The map took long to draw", { route: "contact", seconds: 4.5 });
		expect(catcher.logs).toEqual([
			{
				level: "info",
				message: "The menu opened",
				fields: { route: "menu" },
				at: expect.any(Number),
			},
			{
				level: "warn",
				message: "The map took long to draw",
				fields: { route: "contact", seconds: 4.5 },
				at: expect.any(Number),
			},
		]);
		expect(catcher.logs?.[0]?.at).toBeGreaterThanOrEqual(before);
		// A held log is no held error: the error queue is untouched.
		expect(catcher.q).toHaveLength(0);
	});

	it("holds up to the catcher's cap and counts the rest apart from dropped errors", () => {
		const catcher = install();
		for (let i = 0; i < CATCHER_CAP + 3; i++) logger.info("The menu opened", { turn: i });
		expect(catcher.logs).toHaveLength(CATCHER_CAP);
		expect(catcher.logs?.at(-1)?.fields).toEqual({ turn: CATCHER_CAP - 1 });
		expect(catcher.droppedLogs).toBe(3);
		expect(catcher.dropped).toBe(0);
	});

	it("goes straight to the SDK once it is up, holding nothing", () => {
		const catcher = install();
		const log = vi.fn<(entry: HeldLog) => void>();
		catcher.log = log;
		logger.info("The menu opened", { route: "menu" });
		expect(log).toHaveBeenCalledOnce();
		expect(log.mock.calls[0]?.[0]).toEqual({
			level: "info",
			message: "The menu opened",
			fields: { route: "menu" },
			at: expect.any(Number),
		});
		expect(catcher.logs).toBeUndefined();
	});

	it("carries no error below the error level, whatever was given", () => {
		const catcher = install();
		logger.debug("The menu opened", { error: new Error("Stopped") });
		logger.info("The menu opened", { error: new Error("Stopped") });
		logger.warn("The menu opened", { error: new Error("Stopped") });
		expect(catcher.logs).toHaveLength(3);
		for (const entry of catcher.logs ?? []) {
			expect("error" in entry).toBe(false);
			expect(entry.fields).toEqual({});
		}
	});

	it.each(["error", "fatal"] as const)(
		"at %s carries the caught error itself, and keeps it out of the fields",
		(level) => {
			const catcher = install();
			const stopped = new Error("The contact form did not send");
			stopped.name = "SpamCheckUnanswered";
			logger[level]("The contact form did not send", {
				error: stopped,
				form: "contact",
				reason: "no-token",
			});
			expect(catcher.logs?.[0]).toEqual({
				level,
				message: "The contact form did not send",
				fields: { form: "contact", reason: "no-token" },
				error: stopped,
				at: expect.any(Number),
			});
			expect(catcher.logs?.[0]?.error).toBe(stopped);
		},
	);

	it("at error with no error given carries one made from the message", () => {
		const catcher = install();
		logger.error("The menu did not load");
		const made = catcher.logs?.[0]?.error;
		expect(made).toBeInstanceOf(Error);
		expect(made?.message).toBe("The menu did not load");
		expect(made && "cause" in made).toBe(false);
	});

	it("at error with something that is no Error carries it as the made error's cause", () => {
		const catcher = install();
		logger.error("The menu did not load", { error: "The order service answered 503" });
		const made = catcher.logs?.[0]?.error;
		expect(made).toBeInstanceOf(Error);
		expect(made?.message).toBe("The menu did not load");
		expect(made?.cause).toBe("The order service answered 503");
	});

	it("keeps only words, finite numbers, and a yes or no as fields", () => {
		const catcher = install();
		logger.info("The menu opened", {
			route: "menu",
			items: 12,
			open: true,
			nested: { a: 1 },
			listed: [1],
			broken: Number.NaN,
			nothing: undefined,
			none: null,
		});
		expect(catcher.logs?.[0]?.fields).toEqual({ route: "menu", items: 12, open: true });
	});

	it("never throws, even when the SDK's own log does", () => {
		const catcher = install();
		catcher.log = () => {
			throw new Error("The SDK threw");
		};
		expect(() => logger.error("The menu did not load")).not.toThrow();
	});
});
