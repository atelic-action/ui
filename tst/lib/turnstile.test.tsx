import { act, renderHook } from "@testing-library/react";
import {
	challengeReport,
	INTERACTIVE_WAIT_MS,
	isFailedChallengeCode,
	loadTurnstile,
	TOKEN_WAIT_MS,
	TURNSTILE_SCRIPT_URL,
	type TurnstileAPI,
	TurnstileChallengeFailed,
	type TurnstileRenderOptions,
	TurnstileUnanswered,
	useTurnstile,
} from "../../src/lib/turnstile";

/** A stand in for Turnstile's API: one widget, run by `execute`, answering as the test says. */
function fakeTurnstile(
	answer: (options: TurnstileRenderOptions) => void = (o) => o.callback("tok"),
) {
	let options: TurnstileRenderOptions | undefined;
	const api = {
		render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
			options = given;
			return "widget-1";
		}),
		execute: vi.fn(() => {
			if (options) answer(options);
		}),
		reset: vi.fn(),
		remove: vi.fn(),
		options: () => options,
	};
	return api;
}

function scripts(): HTMLScriptElement[] {
	return Array.from(document.head.querySelectorAll(`script[src="${TURNSTILE_SCRIPT_URL}"]`));
}

/** The hook with its container attached, as the form draws it. */
function mounted(siteKey = "1x00000000000000000000BB") {
	const hook = renderHook(() => useTurnstile(siteKey));
	hook.result.current.containerRef.current = document.createElement("div");
	return hook;
}

describe("loadTurnstile", () => {
	afterEach(() => {
		delete window.turnstile;
		for (const script of scripts()) script.remove();
	});

	it("uses the API already on the page, adding no script", async () => {
		const api = fakeTurnstile() as unknown as TurnstileAPI;
		window.turnstile = api;
		await expect(loadTurnstile()).resolves.toBe(api);
		expect(scripts()).toHaveLength(0);
	});

	it("adds the explicit script once, however many ask, and resolves when it loads", async () => {
		const first = loadTurnstile();
		const second = loadTurnstile();
		expect(scripts()).toHaveLength(1);
		expect(scripts()[0]?.src).toBe(TURNSTILE_SCRIPT_URL);
		const api = fakeTurnstile() as unknown as TurnstileAPI;
		window.turnstile = api;
		scripts()[0]?.dispatchEvent(new Event("load"));
		await expect(first).resolves.toBe(api);
		await expect(second).resolves.toBe(api);
	});

	it("takes a script that failed back out, so the next call tries again", async () => {
		const failed = loadTurnstile();
		scripts()[0]?.dispatchEvent(new Event("error"));
		await expect(failed).rejects.toThrow("The Turnstile script did not load");
		expect(scripts()).toHaveLength(0);
		const again = loadTurnstile();
		expect(scripts()).toHaveLength(1);
		window.turnstile = fakeTurnstile() as unknown as TurnstileAPI;
		scripts()[0]?.dispatchEvent(new Event("load"));
		await expect(again).resolves.toBeDefined();
	});

	it("starts again when its script was taken off the page before it answered", () => {
		void loadTurnstile();
		scripts()[0]?.remove();
		void loadTurnstile();
		expect(scripts()).toHaveLength(1);
	});

	it("refuses a script that loads without its API", async () => {
		const pending = loadTurnstile();
		scripts()[0]?.dispatchEvent(new Event("load"));
		const refused = await pending.catch((caught: unknown) => caught);
		expect(String(refused)).toContain("loaded without its API");
		expect(refused).toBeInstanceOf(TurnstileUnanswered);
		expect((refused as TurnstileUnanswered).reason).toBe("script-empty");
	});
});

describe("isFailedChallengeCode", () => {
	it.each(["600010", "600000", "600999", "300030", "300010"])(
		"reads %s as a challenge Cloudflare failed",
		(code) => {
			expect(isFailedChallengeCode(code)).toBe(true);
		},
	);

	it.each([
		"110200",
		"110100",
		"30003",
		"500010",
		"110600",
		"200500",
		"400020",
		"60001",
		"6000100",
		"",
	])("reads %s as a check that could not run", (code) => {
		expect(isFailedChallengeCode(code)).toBe(false);
	});
});

describe("challengeReport", () => {
	it("reports a failed challenge as a refusal, in fixed words, with the code as an attribute", () => {
		const failed = new TurnstileChallengeFailed("600010");
		const report = challengeReport("contact", failed);
		expect(report.name).toBe("SpamCheckRefusal");
		expect(report.message).toBe("The contact form did not send");
		expect(report.attributes).toEqual({
			form: "contact",
			reason: "challenge-failed",
			turnstileCode: "600010",
		});
		expect(report.cause).toBe(failed);
		expect(report).toBeInstanceOf(Error);
	});

	it("reports a check that gave no answer under its own name, in the same words whatever the cause", () => {
		const silent = new TurnstileUnanswered("no-token", "Turnstile sent no token within 20000 ms");
		const empty = new TurnstileUnanswered(
			"script-empty",
			"The Turnstile script loaded without its API",
		);
		const first = challengeReport("schedule", silent);
		const second = challengeReport("schedule", empty);
		expect(first.name).toBe("SpamCheckUnanswered");
		expect(first.message).toBe("The schedule form did not send");
		expect(second.message).toBe(first.message);
		expect(first.attributes).toEqual({ form: "schedule", reason: "no-token" });
		expect(second.attributes).toEqual({ form: "schedule", reason: "script-empty" });
		expect(first.cause).toBe(silent);
	});

	it("carries Cloudflare's code from a widget that errored outside the failed family", () => {
		const errored = new TurnstileUnanswered(
			"widget-error",
			"The Turnstile widget gave an error (110200)",
			"110200",
		);
		expect(challengeReport("contact", errored).attributes).toEqual({
			form: "contact",
			reason: "widget-error",
			turnstileCode: "110200",
		});
	});

	it("reports a rejection it does not know, an error or not, as no answer for an unknown reason", () => {
		for (const cause of [new Error("execute threw"), "gone", undefined]) {
			const report = challengeReport("contact", cause);
			expect(report.name).toBe("SpamCheckUnanswered");
			expect(report.message).toBe("The contact form did not send");
			expect(report.attributes).toEqual({ form: "contact", reason: "unknown" });
			expect(report.cause).toBe(cause);
		}
	});
});

describe("useTurnstile", () => {
	afterEach(() => {
		vi.useRealTimers();
		delete window.turnstile;
		for (const script of scripts()) script.remove();
	});

	it("loads nothing until asked", () => {
		mounted();
		expect(scripts()).toHaveLength(0);
	});

	it("renders the widget once, in execute mode, into the form's container", async () => {
		const api = fakeTurnstile();
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted("site-key");
		result.current.prepare();
		result.current.prepare();
		await expect(result.current.token()).resolves.toBe("tok");
		expect(api.render).toHaveBeenCalledOnce();
		expect(api.render.mock.calls[0]?.[0]).toBe(result.current.containerRef.current);
		expect(api.options()).toMatchObject({
			sitekey: "site-key",
			execution: "execute",
			appearance: "interaction-only",
			theme: "auto",
		});
		expect(api.execute).toHaveBeenCalledWith("widget-1");
	});

	it.each(["light", "dark", "auto"] as const)(
		"hands the widget the theme it is given (%s)",
		async (theme) => {
			const api = fakeTurnstile();
			window.turnstile = api as unknown as TurnstileAPI;
			const { result } = renderHook(() => useTurnstile("site-key", theme));
			result.current.containerRef.current = document.createElement("div");
			await result.current.token();
			expect(api.options()?.theme).toBe(theme);
		},
	);

	it("waits for a script still loading when the token is asked for first", async () => {
		const { result } = mounted();
		const pending = result.current.token();
		expect(scripts()).toHaveLength(1);
		window.turnstile = fakeTurnstile() as unknown as TurnstileAPI;
		scripts()[0]?.dispatchEvent(new Event("load"));
		await expect(pending).resolves.toBe("tok");
	});

	it("rejects when the script fails to load", async () => {
		const { result } = mounted();
		const pending = result.current.token();
		scripts()[0]?.dispatchEvent(new Event("error"));
		const failed = await pending.catch((caught: unknown) => caught);
		expect(String(failed)).toContain("The Turnstile script did not load");
		expect((failed as TurnstileUnanswered).reason).toBe("script-failed");
	});

	it("rejects with Cloudflare's code when the challenge errors", async () => {
		const api = fakeTurnstile((options) => options["error-callback"]("110200"));
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		const errored = await result.current.token().catch((caught: unknown) => caught);
		expect(String(errored)).toContain("The Turnstile widget gave an error (110200)");
		expect(errored).toBeInstanceOf(TurnstileUnanswered);
		expect(errored).toMatchObject({ reason: "widget-error", code: "110200" });
	});

	it("rejects a challenge Cloudflare failed as one, with its code", async () => {
		const api = fakeTurnstile((options) => options["error-callback"]("600010"));
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		const error = await result.current.token().catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TurnstileChallengeFailed);
		expect((error as TurnstileChallengeFailed).code).toBe("600010");
		expect((error as Error).message).toBe("The Turnstile challenge failed (600010)");
	});

	it("rejects a challenge failed before any submit as one, at once", async () => {
		let options: TurnstileRenderOptions | undefined;
		const api = {
			render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
				options = given;
				return "widget-1";
			}),
			execute: vi.fn(),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		// The container is on the page, as the form's is, so the widget is kept.
		const { result } = renderHook(() => useTurnstile("site-key"));
		const container = document.body.appendChild(document.createElement("div"));
		result.current.containerRef.current = container;
		result.current.prepare();
		await vi.waitFor(() => expect(api.render).toHaveBeenCalledOnce());
		options?.["error-callback"]("600010");
		const error = await result.current.token().catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TurnstileChallengeFailed);
		expect(api.execute).not.toHaveBeenCalled();
		expect(api.render).toHaveBeenCalledOnce();
		container.remove();
	});

	it.each(["110200", "400020"])(
		"rejects any other code (%s) as a check that could not run",
		async (code) => {
			const api = fakeTurnstile((options) => options["error-callback"](code));
			window.turnstile = api as unknown as TurnstileAPI;
			const { result } = mounted();
			const error = await result.current.token().catch((caught: unknown) => caught);
			expect(error).toBeInstanceOf(Error);
			expect(error).not.toBeInstanceOf(TurnstileChallengeFailed);
			expect((error as Error).message).toBe(`The Turnstile widget gave an error (${code})`);
		},
	);

	it("rejects a script that fails, a browser that cannot run it, and a wait that runs out as checks that could not run", async () => {
		const failed = mounted();
		const loading = failed.result.current.token().catch((caught: unknown) => caught);
		scripts()[0]?.dispatchEvent(new Event("error"));
		expect(await loading).not.toBeInstanceOf(TurnstileChallengeFailed);
		expect(await loading).toMatchObject({ reason: "script-failed" });
		failed.unmount();

		window.turnstile = fakeTurnstile((options) =>
			options["unsupported-callback"](),
		) as unknown as TurnstileAPI;
		const unsupported = mounted();
		const refused = await unsupported.result.current.token().catch((caught: unknown) => caught);
		expect(String(refused)).toContain("cannot run");
		expect(refused).not.toBeInstanceOf(TurnstileChallengeFailed);
		expect(refused).toMatchObject({ reason: "unsupported" });
		unsupported.unmount();

		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		window.turnstile = fakeTurnstile(() => {}) as unknown as TurnstileAPI;
		const silent = mounted();
		const waiting = silent.result.current.token().catch((caught: unknown) => caught);
		await vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS);
		const timedOut = await waiting;
		expect(String(timedOut)).toContain("no token within");
		expect(timedOut).not.toBeInstanceOf(TurnstileChallengeFailed);
		expect(timedOut).toMatchObject({ reason: "no-token" });
	});

	it("rejects when the browser cannot run the challenge, then and on every later ask", async () => {
		const api = fakeTurnstile((options) => options["unsupported-callback"]());
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		await expect(result.current.token()).rejects.toThrow("cannot run the Turnstile challenge");
		// The later ask is refused before the widget runs, for the same reason.
		const later = await result.current.token().catch((caught: unknown) => caught);
		expect(String(later)).toContain("cannot run the Turnstile challenge");
		expect(later).toMatchObject({ reason: "unsupported" });
	});

	it("rejects at once with an error the widget raised before any submit, such as a refused site key", async () => {
		const api = {
			render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
				// Cloudflare refuses the site key while the widget renders.
				given["error-callback"]("110100");
				return "widget-1";
			}),
			execute: vi.fn(),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		result.current.prepare();
		await vi.waitFor(() => expect(api.render).toHaveBeenCalledOnce());
		const prompt = new Promise<string>((resolve) =>
			setTimeout(() => resolve("still waiting"), 200),
		);
		await expect(
			Promise.race([result.current.token().catch((error: Error) => error.message), prompt]),
		).resolves.toBe("The Turnstile widget gave an error (110100)");
		expect(api.execute).not.toHaveBeenCalled();
	});

	it("drops a widget that failed a submit, so the next submit renders a fresh one and gets a token", async () => {
		const rendered: TurnstileRenderOptions[] = [];
		const api = {
			render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
				rendered.push(given);
				// The first widget is refused at render; the second is fine.
				if (rendered.length === 1) given["error-callback"]("110100");
				return `widget-${rendered.length}`;
			}),
			execute: vi.fn((id: string) => {
				if (id === "widget-2") rendered[1]?.callback("fresh");
			}),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		await expect(result.current.token()).rejects.toThrow("(110100)");
		await vi.waitFor(() => expect(api.remove).toHaveBeenCalledWith("widget-1"));
		await expect(result.current.token()).resolves.toBe("fresh");
		expect(api.render).toHaveBeenCalledTimes(2);
	});

	it("ignores a late token from a widget dropped when its submit gave up", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const rendered: TurnstileRenderOptions[] = [];
		const api = {
			render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
				rendered.push(given);
				return `widget-${rendered.length}`;
			}),
			execute: vi.fn(),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		const first = result.current.token().catch((error: Error) => error.message);
		await vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS);
		await expect(first).resolves.toContain("no token within");
		vi.useRealTimers();

		// The next submit renders a fresh widget and waits on it.
		let second: string | undefined;
		const pending = result.current.token().then((value) => {
			second = value;
		});
		await vi.waitFor(() => expect(api.render).toHaveBeenCalledTimes(2));
		// The first widget's token arrives late: it resolves nothing.
		rendered[0]?.callback("late");
		rendered[0]?.["error-callback"]("110200");
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(second).toBeUndefined();
		rendered[1]?.callback("fresh");
		await pending;
		expect(second).toBe("fresh");
	});

	it("forgets a raised error once a token arrives", async () => {
		let options: TurnstileRenderOptions | undefined;
		const api = {
			render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
				options = given;
				return "widget-1";
			}),
			execute: vi.fn(() => options?.callback("tok")),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		result.current.prepare();
		await vi.waitFor(() => expect(api.render).toHaveBeenCalledOnce());
		// An error with no submit waiting, then the widget recovers on its own.
		options?.["error-callback"]("110200");
		options?.callback("recovered");
		await expect(result.current.token()).resolves.toBe("tok");
	});

	it("rejects when no token arrives within twenty seconds", async () => {
		// Twenty, not ten (11.0.0): a cold browser's script alone took nearly five.
		expect(TOKEN_WAIT_MS).toBe(20_000);
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const api = fakeTurnstile(() => {});
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		let settled: unknown;
		const pending = result.current.token().catch((error: Error) => {
			settled = error;
		});
		await vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS - 1);
		expect(settled).toBeUndefined();
		await vi.advanceTimersByTimeAsync(1);
		await pending;
		expect(String(settled)).toContain(`no token within ${TOKEN_WAIT_MS} ms`);
		// The script is on the page and the widget ran, so the reason is the token.
		expect(settled).toMatchObject({ reason: "no-token" });
	});

	describe("when Cloudflare asks the visitor to act", () => {
		/** A widget that asks the visitor to act when run, and answers only when the test says. */
		function asking() {
			const api = fakeTurnstile((options) => options["before-interactive-callback"]());
			window.turnstile = api as unknown as TurnstileAPI;
			const options = () => api.options() as TurnstileRenderOptions;
			return { api, options };
		}

		it("brings its container into view as it starts asking, so the checkbox is seen", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			asking();
			const { result, unmount } = mounted();
			const container = result.current.containerRef.current as HTMLDivElement;
			// Under a phone's screen, as a real site's long step left it.
			container.getBoundingClientRect = () => ({ top: 1012, bottom: 1084, height: 72 }) as DOMRect;
			container.scrollIntoView = vi.fn();
			result.current.token().catch(() => {});
			await act(() => vi.advanceTimersByTimeAsync(0));
			expect(result.current.asking).toBe(true);
			expect(container.scrollIntoView).toHaveBeenCalledOnce();
			expect(container.scrollIntoView).toHaveBeenCalledWith(
				expect.objectContaining({ block: "nearest" }),
			);
			unmount();
		});

		it("stops the twenty second clock and waits on the visitor, then resolves with their token", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			const { options } = asking();
			const { result } = mounted();
			let settled: unknown;
			const pending = result.current.token().then((value) => {
				settled = value;
			});
			await act(() => vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS * 5));
			expect(settled).toBeUndefined();
			expect(result.current.asking).toBe(true);
			act(() => options().callback("clicked"));
			await pending;
			expect(settled).toBe("clicked");
			expect(result.current.asking).toBe(false);
		});

		it("gives up at the ceiling as a check that gave no answer", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			const { api } = asking();
			const { result } = mounted();
			let settled: unknown;
			const pending = result.current.token().catch((error: Error) => {
				settled = error;
			});
			await vi.advanceTimersByTimeAsync(INTERACTIVE_WAIT_MS - 1);
			expect(settled).toBeUndefined();
			await act(() => vi.advanceTimersByTimeAsync(1));
			await pending;
			expect(String(settled)).toContain(`within ${INTERACTIVE_WAIT_MS} ms`);
			expect(settled).not.toBeInstanceOf(TurnstileChallengeFailed);
			expect(settled).toMatchObject({ reason: "visitor-timeout" });
			expect(result.current.asking).toBe(false);
			await vi.waitFor(() => expect(api.remove).toHaveBeenCalledWith("widget-1"));
		});

		it.each([
			[
				"Turnstile's own timeout",
				"timeout-callback",
				"did not answer the Turnstile challenge in time",
				"visitor-timeout",
			],
			[
				"a token that expired",
				"expired-callback",
				"expired before the form sent it",
				"token-expired",
			],
		] as const)(
			"rejects on %s as a check that gave no answer",
			async (_name, callback, words, reason) => {
				const { options } = asking();
				const { result } = mounted();
				const pending = result.current.token().catch((error: unknown) => error);
				await vi.waitFor(() => expect(result.current.asking).toBe(true));
				act(() => options()[callback]());
				const error = await pending;
				expect(String(error)).toContain(words);
				expect(error).not.toBeInstanceOf(TurnstileChallengeFailed);
				expect(error).toMatchObject({ reason });
				expect(result.current.asking).toBe(false);
			},
		);

		it("still rejects a failed challenge as one after asking", async () => {
			const { options } = asking();
			const { result } = mounted();
			const pending = result.current.token().catch((error: unknown) => error);
			await vi.waitFor(() => expect(result.current.asking).toBe(true));
			act(() => {
				options()["error-callback"]("600010");
			});
			expect(await pending).toBeInstanceOf(TurnstileChallengeFailed);
			expect(result.current.asking).toBe(false);
		});

		it("is not asking before a challenge runs, and ignores a timeout with no submit waiting", async () => {
			const { api, options } = asking();
			const { result } = mounted();
			expect(result.current.asking).toBe(false);
			result.current.prepare();
			await vi.waitFor(() => expect(api.render).toHaveBeenCalledOnce());
			act(() => {
				options()["timeout-callback"]();
				options()["expired-callback"]();
			});
			expect(api.remove).not.toHaveBeenCalled();
		});
	});

	it("refuses with no site key, loading nothing", async () => {
		const { result } = renderHook(() => useTurnstile(undefined));
		result.current.prepare();
		const refused = await result.current.token().catch((caught: unknown) => caught);
		expect(String(refused)).toContain("no site key");
		expect(refused).toMatchObject({ reason: "no-site-key" });
		expect(scripts()).toHaveLength(0);
	});

	it("renders a fresh widget into a new container when the old one left the page", async () => {
		// Like the real one, a widget answers only while its container is on the page.
		const containers = new Map<string, HTMLElement>();
		const callbacks = new Map<string, TurnstileRenderOptions>();
		const api = {
			render: vi.fn((container: HTMLElement, options: TurnstileRenderOptions) => {
				const id = `widget-${containers.size + 1}`;
				containers.set(id, container);
				callbacks.set(id, options);
				return id;
			}),
			execute: vi.fn((id: string) => {
				if (containers.get(id)?.isConnected) callbacks.get(id)?.callback(`token-for-${id}`);
			}),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = renderHook(() => useTurnstile("site-key"));
		const first = document.body.appendChild(document.createElement("div"));
		result.current.containerRef.current = first;
		await expect(result.current.token()).resolves.toBe("token-for-widget-1");

		// The form gives way to its thanks, and a new form draws a new container.
		first.remove();
		const second = document.body.appendChild(document.createElement("div"));
		result.current.containerRef.current = second;
		const prompt = new Promise<string>((resolve) => setTimeout(() => resolve("no token yet"), 200));
		await expect(Promise.race([result.current.token(), prompt])).resolves.toBe(
			"token-for-widget-2",
		);
		expect(api.render).toHaveBeenCalledTimes(2);
		expect(api.render.mock.calls[1]?.[0]).toBe(second);
		await vi.waitFor(() => expect(api.remove).toHaveBeenCalledWith("widget-1"));
		second.remove();
	});

	it("keeps the widget while its container stays on the page", async () => {
		const api = fakeTurnstile();
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = renderHook(() => useTurnstile("site-key"));
		const container = document.body.appendChild(document.createElement("div"));
		result.current.containerRef.current = container;
		await result.current.token();
		await result.current.token();
		expect(api.render).toHaveBeenCalledOnce();
		expect(api.remove).not.toHaveBeenCalled();
		container.remove();
	});

	it("resets the widget when asked, and removes it when the form leaves the page", async () => {
		const api = fakeTurnstile();
		window.turnstile = api as unknown as TurnstileAPI;
		const { result, unmount } = mounted();
		await result.current.token();
		result.current.reset();
		await vi.waitFor(() => expect(api.reset).toHaveBeenCalledWith("widget-1"));
		unmount();
		await vi.waitFor(() => expect(api.remove).toHaveBeenCalledWith("widget-1"));
	});
});

describe("useTurnstile when a send is cut short (11.0.1)", () => {
	afterEach(() => {
		vi.useRealTimers();
		delete window.turnstile;
		for (const script of scripts()) script.remove();
	});

	/** Follows a promise without handling it for the test: what it came to, or "pending". */
	function watch(promise: Promise<string>) {
		const seen = { now: "pending" };
		promise.then(
			() => {
				seen.now = "resolved";
			},
			() => {
				seen.now = "rejected";
			},
		);
		return seen;
	}

	it.each([
		["on a widget that never answers", () => fakeTurnstile(() => {})],
		[
			"once Cloudflare asked the visitor to act",
			() => fakeTurnstile((options) => options["before-interactive-callback"]()),
		],
		["on a script still loading", () => undefined],
	])("ends a waiting send quietly when the form leaves the page, %s", async (_name, stand) => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const api = stand();
		if (api) window.turnstile = api as unknown as TurnstileAPI;
		const { result, unmount } = mounted();
		const seen = watch(result.current.token());
		await act(() => vi.advanceTimersByTimeAsync(0));
		unmount();
		await vi.advanceTimersByTimeAsync(INTERACTIVE_WAIT_MS * 2);
		expect(seen.now).toBe("pending");
		expect(vi.getTimerCount()).toBe(0);
	});

	it("gives up on a script that never arrives, so the next send adds a fresh one", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const first = mounted();
		let firstSaid: unknown;
		const firstAsk = first.result.current.token();
		firstAsk.catch((error: unknown) => {
			firstSaid = error;
		});
		const firstSend = watch(firstAsk);
		const stalled = scripts()[0] as HTMLScriptElement;
		// Another form on the page joins the same load halfway through its wait.
		await vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS / 2);
		const second = mounted();
		let secondSaid: unknown;
		second.result.current.token().catch((error: unknown) => {
			secondSaid = error;
		});
		expect(scripts()).toEqual([stalled]);
		await act(() => vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS / 2));
		expect(firstSend.now).toBe("rejected");
		expect(stalled.isConnected).toBe(false);
		// The other form is told, not left waiting out its own clock.
		expect(String(secondSaid)).toContain(`did not load within ${TOKEN_WAIT_MS} ms`);
		expect(secondSaid).toMatchObject({ reason: "script-stalled" });
		// The form whose wait ran out hears the script, not the token, as the reason (12.1.0).
		expect(String(firstSaid)).toContain(`did not load within ${TOKEN_WAIT_MS} ms`);
		expect(firstSaid).toMatchObject({ reason: "script-stalled" });
		// Pressing send again adds a fresh script.
		watch(first.result.current.token());
		expect(scripts()).toHaveLength(1);
		expect(scripts()[0]).not.toBe(stalled);
		// A late event from the removed element settles nothing: the fresh load stays the live one.
		stalled.dispatchEvent(new Event("load"));
		stalled.dispatchEvent(new Event("error"));
		loadTurnstile().catch(() => {});
		expect(scripts()).toHaveLength(1);
		expect(scripts()[0]?.isConnected).toBe(true);
	});

	it("does not say it is asking when Cloudflare would ask with no send waiting", async () => {
		const api = fakeTurnstile(() => {});
		window.turnstile = api as unknown as TurnstileAPI;
		const { result } = mounted();
		await act(async () => result.current.prepare());
		expect(api.render).toHaveBeenCalledOnce();
		act(() => api.options()?.["before-interactive-callback"]());
		expect(result.current.asking).toBe(false);
	});
});
