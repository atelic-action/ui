import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { logger } from "../monitoring/logger";
import { revealOnceDrawn } from "./revealInView";

/**
 * Cloudflare Turnstile in the browser, for the contact form's guard. The
 * script loads once, on demand (the form asks on its first focus, never at
 * render), and the widget is rendered explicitly into a container the form
 * owns, run only when the form asks for a token at submit. The widget is
 * made in Cloudflare in managed mode and rendered with the appearance
 * `interaction-only` (11.0.0): most visitors never see it, and one Cloudflare
 * doubts is shown a checkbox to click in the form's container, beside the
 * send button. A widget still made invisible keeps working, and never shows
 * anything.
 *
 * Nothing here touches `window` or `document` at module scope or during a
 * render, so the form prerenders.
 */

/** The script, in explicit mode: it renders nothing until asked. */
export const TURNSTILE_SCRIPT_URL =
	"https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/**
 * The longest a submit waits for a token from a challenge that asks nothing
 * of the visitor, the script's load included: twenty seconds (11.0.0, ten
 * before), since a check that gives no answer now refuses the send, and in a
 * cold browser on a slow connection the script alone can take five.
 */
export const TOKEN_WAIT_MS = 20_000;

/**
 * The longest a submit waits once Cloudflare asks the visitor to act: from
 * the moment the checkbox shows, the twenty second clock stops, since a person
 * needs time to see it and click, and this ceiling takes over. The wait ends
 * sooner on the token, an error, or Turnstile's own timeout or expiry.
 */
export const INTERACTIVE_WAIT_MS = 120_000;

/**
 * Whether Cloudflare's error code says the visitor failed the challenge:
 * the `300***` and `600***` families, which Cloudflare lists alike as a
 * challenge failure with bot behavior detected. Every other code (a site
 * key or a domain refused, a timeout, a page that could not load the
 * widget) says the check gave no answer, and stays that.
 */
export function isFailedChallengeCode(code: string): boolean {
	return /^[36]00\d{3}$/.test(code);
}

/**
 * The rejection of a challenge Cloudflare failed, carrying its code. A form
 * refuses to send on this one and on every other rejection alike, and
 * reports the two apart.
 */
export class TurnstileChallengeFailed extends Error {
	/** Cloudflare's error code, such as `600010`. */
	readonly code: string;

	constructor(code: string) {
		super(`The Turnstile challenge failed (${code})`);
		this.name = "TurnstileChallengeFailed";
		this.code = code;
	}
}

/**
 * Why a check gave no answer, as one word a report can be searched and
 * counted by:
 *
 * - `no-browser`: there is no window (a prerender).
 * - `no-site-key`: the form was given no site key.
 * - `script-failed`: Cloudflare's script did not load.
 * - `script-empty`: the script loaded and left no API on the page, as when
 *   something between the visitor and Cloudflare answers with an empty file.
 * - `script-stalled`: the script had neither loaded nor failed when the
 *   submit's wait ended.
 * - `no-widget`: Turnstile rendered no widget.
 * - `form-gone`: the form left the page before the script loaded.
 * - `widget-error`: the widget errored with a code that is no failed
 *   challenge's (a site key or a domain refused, a page that could not load
 *   the widget).
 * - `unsupported`: the browser cannot run the challenge.
 * - `no-token`: no token arrived within `TOKEN_WAIT_MS`.
 * - `visitor-timeout`: the visitor was asked to act and did not in time.
 * - `token-expired`: the token expired before the form sent it.
 * - `unknown`: anything else, such as a throw from Turnstile's own call.
 */
export type TurnstileUnansweredReason =
	| "no-browser"
	| "no-site-key"
	| "script-failed"
	| "script-empty"
	| "script-stalled"
	| "no-widget"
	| "form-gone"
	| "widget-error"
	| "unsupported"
	| "no-token"
	| "visitor-timeout"
	| "token-expired"
	| "unknown";

/**
 * The rejection of a check that gave no answer (12.1.0), carrying why as
 * one word and, when the widget errored, Cloudflare's code. Its message is
 * the sentence for a person reading the report's cause.
 */
export class TurnstileUnanswered extends Error {
	readonly reason: TurnstileUnansweredReason;
	/** Cloudflare's error code, when the widget gave one. */
	readonly code?: string;

	constructor(reason: TurnstileUnansweredReason, message: string, code?: string) {
		super(message);
		this.name = "TurnstileUnanswered";
		this.reason = reason;
		if (code !== undefined) this.code = code;
	}
}

/**
 * What a form reports of a send the spam check stopped (12.1.0): an error
 * with a fixed message, "The contact form did not send", whose name says
 * which of the two cases it was and whose `attributes` carry every detail,
 * so the report is one issue per case and form whatever the cause, and the
 * details can be searched. The rejection `token` gave is its `cause`.
 */
export class SpamCheckReport extends Error {
	/**
	 * The report's details, for a log's attributes: the form, why the send
	 * was stopped (`challenge-failed`, or a `TurnstileUnansweredReason`), and
	 * Cloudflare's code when it gave one.
	 */
	readonly attributes: { form: string; reason: string; turnstileCode?: string };

	constructor(
		name: "SpamCheckRefusal" | "SpamCheckUnanswered",
		form: string,
		reason: string,
		cause: unknown,
		code?: string,
	) {
		super(`The ${form} form did not send`, { cause });
		this.name = name;
		this.attributes = { form, reason, ...(code !== undefined ? { turnstileCode: code } : {}) };
	}
}

/**
 * What a form reports of a send the spam check stopped, from the rejection
 * `token` gave: `SpamCheckRefusal` for a challenge Cloudflare failed, with
 * its code, and `SpamCheckUnanswered` for every other rejection, a check
 * that gave no answer, with why. The two names keep them two issues. `form`
 * names the form in a word ("contact", "schedule"). `reportStoppedSend`
 * hands it to the logger.
 */
export function challengeReport(form: string, error: unknown): SpamCheckReport {
	if (error instanceof TurnstileChallengeFailed) {
		return new SpamCheckReport("SpamCheckRefusal", form, "challenge-failed", error, error.code);
	}
	return error instanceof TurnstileUnanswered
		? new SpamCheckReport("SpamCheckUnanswered", form, error.reason, error, error.code)
		: new SpamCheckReport("SpamCheckUnanswered", form, "unknown", error);
}

/**
 * Reports a send the spam check stopped, once, through the logger: the
 * `challengeReport` of the rejection as the issue, its message as the log's,
 * and its attributes as the fields. Every guarded form calls this where
 * `token` rejects.
 */
export function reportStoppedSend(form: string, error: unknown): void {
	const report = challengeReport(form, error);
	logger.error(report.message, { error: report, ...report.attributes });
}

/**
 * The widget's colors when it shows: "light", "dark", or "auto", which
 * follows the visitor's system preference and is Cloudflare's default.
 */
export type TurnstileTheme = "light" | "dark" | "auto";

/** The options `turnstile.render` is handed, the ones the form sets. */
export interface TurnstileRenderOptions {
	sitekey: string;
	/** Run the challenge only when `execute` is called. */
	execution: "execute";
	/** Show the widget only when Cloudflare asks the visitor to act. */
	appearance: "interaction-only";
	/** The widget's colors when it shows. */
	theme: TurnstileTheme;
	callback: (token: string) => void;
	/** Handed Cloudflare's error code; answering true says the page handled it. */
	"error-callback": (code: string) => boolean;
	"unsupported-callback": () => void;
	/** The challenge is about to ask the visitor to act: the checkbox shows. */
	"before-interactive-callback": () => void;
	/** The challenge has left its interactive step. */
	"after-interactive-callback": () => void;
	/** The visitor was asked to act and did not, within Cloudflare's time. */
	"timeout-callback": () => void;
	/** The token expired before it was used. */
	"expired-callback": () => void;
}

/** The slice of Turnstile's API the form calls. Named here so a test can stand in for it. */
export interface TurnstileAPI {
	render(container: HTMLElement, options: TurnstileRenderOptions): string | null | undefined;
	execute(widget: string): void;
	reset(widget: string): void;
	remove(widget: string): void;
}

declare global {
	interface Window {
		turnstile?: TurnstileAPI;
	}
}

/**
 * The load in flight, shared by every form on the page, with its script and
 * the way to abandon it.
 */
let loading: {
	promise: Promise<TurnstileAPI>;
	script: HTMLScriptElement;
	abandon: (error: Error) => void;
} | null = null;

/**
 * Turnstile's API: the one already on the page, or the script added once
 * and waited for. A script that fails is taken back out, so a later call
 * tries again, and so is a load whose script something else took off the
 * page, or one a form's wait gave up on before it loaded. Refuses where
 * there is no window (a prerender).
 */
export function loadTurnstile(): Promise<TurnstileAPI> {
	if (typeof window === "undefined") {
		return Promise.reject(
			new TurnstileUnanswered("no-browser", "Turnstile loads only in a browser"),
		);
	}
	if (window.turnstile) return Promise.resolve(window.turnstile);
	if (loading?.script.isConnected) return loading.promise;
	const script = document.createElement("script");
	/** Set once the load is abandoned: its element's late events then settle nothing. */
	let abandoned = false;
	let abandon: (error: Error) => void = () => {};
	const pending = new Promise<TurnstileAPI>((resolve, reject) => {
		script.src = TURNSTILE_SCRIPT_URL;
		script.async = true;
		abandon = (error) => {
			abandoned = true;
			if (loading?.script === script) loading = null;
			script.remove();
			reject(error);
		};
		script.addEventListener(
			"load",
			() => {
				if (abandoned) return;
				if (loading?.script === script) loading = null;
				if (window.turnstile) resolve(window.turnstile);
				else {
					reject(
						new TurnstileUnanswered("script-empty", "The Turnstile script loaded without its API"),
					);
				}
			},
			{ once: true },
		);
		script.addEventListener(
			"error",
			() => {
				if (abandoned) return;
				if (loading?.script === script) loading = null;
				script.remove();
				reject(new TurnstileUnanswered("script-failed", "The Turnstile script did not load"));
			},
			{ once: true },
		);
		document.head.appendChild(script);
	});
	loading = { promise: pending, script, abandon };
	return pending;
}

/**
 * Gives up on a script that has neither loaded nor failed (11.0.1): takes
 * its element out and forgets the load, so the next call adds a fresh one
 * rather than waiting on the stalled one again, and rejects every form still
 * waiting on it with `error`. A `load` or `error` the removed element fires
 * later settles nothing. Does nothing once the API is on the page or when no
 * load is in flight.
 */
function abandonStalledLoad(error: Error): void {
	if (typeof window === "undefined" || window.turnstile || !loading) return;
	loading.abandon(error);
}

/** What `useTurnstile` gives a form. */
export interface Turnstile {
	/** The element the widget renders into; the form draws it. */
	containerRef: RefObject<HTMLDivElement | null>;
	/** Starts the load and the widget, once. The form calls it on its first focus. */
	prepare: () => void;
	/**
	 * Runs the challenge and resolves with its token. Waits for a load still
	 * in flight. Rejects with a `TurnstileChallengeFailed` when Cloudflare
	 * failed the challenge (a `300***` or `600***` code, at the submit or
	 * raised before it), and with a plain error when the check gave no
	 * answer: the script fails to load, the widget errors with any other
	 * code, the browser cannot run it, no token arrives within
	 * `TOKEN_WAIT_MS`, or, once Cloudflare asked the visitor to act, none
	 * arrives before Turnstile's own timeout or expiry or `INTERACTIVE_WAIT_MS`.
	 */
	token: () => Promise<string>;
	/** Spends the token: a token is good once, so the form resets after every submit. */
	reset: () => void;
	/**
	 * Whether Cloudflare is asking the visitor to act, from the moment the
	 * checkbox shows until the wait on it ends, so the form can make room
	 * for it. False whenever the widget shows nothing. As it turns true, the
	 * hook brings the container into view, once the widget has its height,
	 * so a checkbox drawn below the screen or under a bar fixed over its
	 * foot is seen; the container's scroll margins say what counts as clear.
	 */
	asking: boolean;
}

interface Waiter {
	resolve: (token: string) => void;
	reject: (error: Error) => void;
	/**
	 * Ends the wait without settling it, for a form that left the page: its
	 * clock stops, and the form hears nothing, so it reports nothing and sets
	 * no state.
	 */
	quiet: () => void;
	/** Stops the twenty second clock and starts the ceiling on an interactive challenge. */
	interactive: () => void;
}

function asError(error: unknown): Error {
	return error instanceof Error ? error : new Error(String(error));
}

/**
 * Turnstile for one form, by its site key; with none, `prepare` does
 * nothing and `token` refuses. `theme` is handed to the widget as it is
 * rendered, "auto" when left out. The widget is removed when the form leaves
 * the page. `token` tells the form's two cases apart: a challenge Cloudflare
 * failed rejects with `TurnstileChallengeFailed`, and a check that gave no
 * answer rejects with any other error. The form refuses to send on both,
 * and reports them as two issues.
 */
export function useTurnstile(
	siteKey: string | undefined,
	theme: TurnstileTheme = "auto",
): Turnstile {
	const containerRef = useRef<HTMLDivElement>(null);
	const widget = useRef<Promise<{ api: TurnstileAPI; id: string }> | null>(null);
	const waiting = useRef<Waiter | null>(null);
	const unsupported = useRef(false);
	const [asking, setAsking] = useState(false);
	/**
	 * An error the widget raised while no submit was waiting (a site key
	 * Cloudflare refuses, a domain it does not allow, at render, or a failed
	 * challenge): the next submit rejects with it at once rather than
	 * waiting out the limit, a failed challenge still as one. That
	 * rejection drops the widget, so the submit after renders a fresh one
	 * and the error goes with it; a token that arrives clears it too.
	 */
	const raised = useRef<Error | null>(null);
	/**
	 * Which widget is live. Every widget made, and every drop, moves it on,
	 * so a callback from a widget already dropped (a token that arrives after
	 * its submit gave up) is recognized and ignored.
	 */
	const live = useRef(0);
	const gone = useRef(false);
	/** The element the live widget was rendered into, once it has been. */
	const renderedInto = useRef<HTMLElement | null>(null);
	/** Every submit still waiting, the one on a load in flight included. */
	const open = useRef(new Set<Waiter>());

	/** Takes the widget out of the page, once it is made, and forgets it. */
	const drop = useCallback(() => {
		const made = widget.current;
		widget.current = null;
		renderedInto.current = null;
		raised.current = null;
		live.current += 1;
		made?.then(
			({ api, id }) => {
				try {
					api.remove(id);
				} catch {
					// The widget is already gone with its container.
				}
			},
			() => {},
		);
	}, []);

	const prepare = useCallback(() => {
		if (!siteKey) return;
		if (widget.current) {
			// A widget still loading renders into whatever container is there
			// when it arrives. One already rendered is kept only while its
			// container is the form's and still on the page: the form is swapped
			// for its thanks after a send and drawn anew on "send another", and
			// a widget left in the old container would never answer again.
			const into = renderedInto.current;
			if (!into || (into === containerRef.current && into.isConnected)) return;
			drop();
		}
		live.current += 1;
		const generation = live.current;
		/** Rejects the submit waiting on this widget, if one is. */
		const fail = (error: Error) => {
			const waiter = waiting.current;
			waiting.current = null;
			waiter?.reject(error);
		};
		const made = loadTurnstile().then((api) => {
			const container = containerRef.current;
			if (gone.current || !container) {
				throw new TurnstileUnanswered(
					"form-gone",
					"The form left the page before Turnstile loaded",
				);
			}
			// A fresh widget starts with nothing raised.
			raised.current = null;
			unsupported.current = false;
			const id = api.render(container, {
				sitekey: siteKey,
				execution: "execute",
				appearance: "interaction-only",
				theme,
				callback: (token) => {
					if (live.current !== generation) return;
					raised.current = null;
					const waiter = waiting.current;
					waiting.current = null;
					waiter?.resolve(token);
				},
				"error-callback": (code) => {
					if (live.current !== generation) return true;
					const error = isFailedChallengeCode(String(code))
						? new TurnstileChallengeFailed(String(code))
						: new TurnstileUnanswered(
								"widget-error",
								`The Turnstile widget gave an error (${code})`,
								String(code),
							);
					const waiter = waiting.current;
					waiting.current = null;
					if (waiter) waiter.reject(error);
					else raised.current = error;
					return true;
				},
				"unsupported-callback": () => {
					if (live.current !== generation) return;
					unsupported.current = true;
					fail(
						new TurnstileUnanswered(
							"unsupported",
							"This browser cannot run the Turnstile challenge",
						),
					);
				},
				"before-interactive-callback": () => {
					if (live.current !== generation) return;
					// Asking means a submit is waiting on the visitor; with none
					// waiting there is nothing to show room for or to wait on.
					const waiter = waiting.current;
					if (!waiter) return;
					setAsking(true);
					waiter.interactive();
				},
				// Leaving the interactive step changes nothing: the token or an
				// error follows, and the ceiling still bounds the wait.
				"after-interactive-callback": () => {},
				"timeout-callback": () => {
					if (live.current !== generation) return;
					fail(
						new TurnstileUnanswered(
							"visitor-timeout",
							"The visitor did not answer the Turnstile challenge in time",
						),
					);
				},
				"expired-callback": () => {
					if (live.current !== generation) return;
					fail(
						new TurnstileUnanswered(
							"token-expired",
							"The Turnstile token expired before the form sent it",
						),
					);
				},
			});
			if (!id) throw new TurnstileUnanswered("no-widget", "Turnstile rendered no widget");
			if (widget.current === made) renderedInto.current = container;
			return { api, id };
		});
		// A load or a render that failed is tried again on the next focus.
		made.catch(() => {
			if (widget.current === made) widget.current = null;
		});
		widget.current = made;
	}, [siteKey, theme, drop]);

	const token = useCallback((): Promise<string> => {
		prepare();
		const made = widget.current;
		if (!made) {
			return Promise.reject(new TurnstileUnanswered("no-site-key", "Turnstile has no site key"));
		}
		return new Promise<string>((resolve, reject) => {
			let done = false;
			const noToken = () => {
				// A script that has not even arrived is the reason, and is given up
				// on, so pressing send again starts a fresh load rather than waiting
				// on this one. Any other form waiting on the same load hears it too.
				const stalled = new TurnstileUnanswered(
					"script-stalled",
					`The Turnstile script did not load within ${TOKEN_WAIT_MS} ms`,
				);
				const scriptStalled =
					typeof window !== "undefined" && !window.turnstile && loading !== null;
				waiter.reject(
					scriptStalled
						? stalled
						: new TurnstileUnanswered(
								"no-token",
								`Turnstile sent no token within ${TOKEN_WAIT_MS} ms`,
							),
				);
				abandonStalledLoad(stalled);
			};
			let timer = setTimeout(noToken, TOKEN_WAIT_MS);
			const waiter: Waiter = {
				resolve: (value) => {
					if (done) return;
					done = true;
					clearTimeout(timer);
					open.current.delete(waiter);
					setAsking(false);
					resolve(value);
				},
				reject: (error) => {
					if (done) return;
					done = true;
					clearTimeout(timer);
					open.current.delete(waiter);
					setAsking(false);
					if (waiting.current === waiter) waiting.current = null;
					// A widget that failed a submit is dropped, so the next focus or
					// submit renders a fresh one; a browser that cannot run the
					// challenge at all keeps it, since a fresh one would fail alike.
					if (!unsupported.current && widget.current === made) drop();
					reject(error);
				},
				quiet: () => {
					done = true;
					clearTimeout(timer);
					open.current.delete(waiter);
				},
				interactive: () => {
					if (done) return;
					clearTimeout(timer);
					timer = setTimeout(
						() =>
							waiter.reject(
								new TurnstileUnanswered(
									"visitor-timeout",
									`The visitor did not answer the Turnstile challenge within ${INTERACTIVE_WAIT_MS} ms`,
								),
							),
						INTERACTIVE_WAIT_MS,
					);
				},
			};
			open.current.add(waiter);
			made.then(
				({ api, id }) => {
					if (done) return;
					if (unsupported.current) {
						waiter.reject(
							new TurnstileUnanswered(
								"unsupported",
								"This browser cannot run the Turnstile challenge",
							),
						);
						return;
					}
					if (raised.current) {
						waiter.reject(raised.current);
						return;
					}
					waiting.current = waiter;
					try {
						api.execute(id);
					} catch (error) {
						waiter.reject(asError(error));
					}
				},
				(error: unknown) => waiter.reject(asError(error)),
			);
		});
	}, [prepare, drop]);

	const reset = useCallback(() => {
		widget.current?.then(
			({ api, id }) => {
				try {
					api.reset(id);
				} catch {
					// A widget that cannot reset stays as it is; the next submit's
					// wait still ends at its limit, and the form sends nothing.
				}
			},
			() => {},
		);
	}, []);

	// A checkbox the visitor cannot see is a wait they never end. The real
	// widget is still at no height when it says it will ask, and has its
	// height a frame later, so the reveal waits for it.
	useEffect(() => {
		if (!asking) return;
		return revealOnceDrawn(containerRef.current);
	}, [asking]);

	useEffect(() => {
		gone.current = false;
		const waiters = open.current;
		return () => {
			gone.current = true;
			waiting.current = null;
			// A submit still waiting ends quietly: a form the visitor left mid
			// send must not report a check that gave no answer, nor set state.
			for (const waiter of [...waiters]) waiter.quiet();
			drop();
		};
	}, [drop]);

	return { containerRef, prepare, token, reset, asking };
}
