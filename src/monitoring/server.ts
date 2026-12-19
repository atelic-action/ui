/**
 * Error reporting on the server: a dependency free Sentry reporter for a
 * Vercel function or middleware. Built to dist/ with the gate (CLAUDE.md,
 * the built corner), since Vercel runs a function's package imports as
 * shipped, so this file imports only the log's shape beside it
 * (`logShape.ts`, built with it) and touches only what a function and the
 * middleware runtime both have (fetch, `AbortController`, `crypto`).
 *
 *   import { logger, createLogger, reportServerError, withErrorReporting } from "@atelic-action/ui/monitoring/server";
 *
 * Privacy: a report carries the request's method and path, and its user
 * agent, never its body or its query string. A report
 * made while handling a visitor's request also carries the visitor's IP
 * address as the platform saw it (`x-forwarded-for`), as Sentry's user, so
 * the report names the visitor rather than the function that sent it
 * (10.22.0). A structured log never carries it. A contact form's request
 * holds a person's name, address, and message.
 *
 * It also sends structured logs to Sentry Logs through the same envelope
 * transport (`logServerEvent`, `logServerEventLater`, 10.15.0), each carrying
 * only the attributes its caller names.
 *
 * `logger` and `createLogger` (12.1.0) are the one call over both, in the
 * shape the browser's logger takes too: `logger.info(message, attributes)`
 * writes a log line, and `logger.error(message, { error, ...attributes })`
 * writes the line and raises the issue.
 */

import {
	issueError,
	issueFingerprint,
	issueTags,
	LOG_LEVELS,
	type LogAttributes,
	type Logger,
	type LogLevel,
	raisesIssue,
	splitAttributes,
} from "./logShape.js";

export type { LogAttributes, Logger, LogLevel, LogValue } from "./logShape.js";

/** The parts of a DSN a report is sent with. */
export interface ParsedDSN {
	/** The public key, sent as `sentry_key`. */
	key: string;
	projectId: string;
	/** Where the envelope is posted. */
	envelopeURL: string;
}

/**
 * How loud a report is in Sentry. `error` is a fault someone must look at;
 * `warning` is a doubt about something that still worked (a lead filed with
 * a caveat), which must never read as an outage.
 */
export type ServerReportLevel = "fatal" | "error" | "warning" | "info" | "debug";

export interface ServerReportOptions {
	/** Defaults to `SENTRY_DSN`, then `VITE_SENTRY_DSN`, from the environment. */
	dsn?: string;
	/**
	 * The request being handled; only its method, path, and user agent are
	 * read, and the visitor's IP address from `x-forwarded-for`, which the
	 * report carries as Sentry's user (10.22.0). With no request the report
	 * carries no user.
	 */
	request?: Request;
	/** Tags beside the runtime's, e.g. `{ route: "contact" }`. */
	tags?: Record<string, string>;
	/** The event's level in Sentry. Defaults to `error` (10.15.0). */
	level?: ServerReportLevel;
	/**
	 * What groups the event into an issue, in place of Sentry's own grouping
	 * by stack (12.1.0). Events with the same fingerprint are one issue.
	 * None by default.
	 */
	fingerprint?: string[];
	/** Defaults to `VERCEL_GIT_COMMIT_SHA`. */
	release?: string;
	/** Defaults to `VERCEL_ENV`. */
	environment?: string;
	/** How long the send may take, in milliseconds. Defaults to 2000. */
	timeoutMs?: number;
}

/** One stack frame in Sentry's exception format. */
export interface SentryFrame {
	function?: string;
	filename?: string;
	lineno?: number;
	colno?: number;
	in_app: boolean;
}

const SDK = { name: "atelic.server", version: "1" };

function environmentValue(name: string): string | undefined {
	const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
		?.env;
	const value = env?.[name];
	return value === "" ? undefined : value;
}

/**
 * Reads a DSN (`https://<key>@<host>[/<path>]/<project>`) into the URL its
 * envelopes are posted to. Undefined for anything that is not one.
 */
export function parseDSN(dsn: string | undefined): ParsedDSN | undefined {
	if (!dsn) return undefined;
	let url: URL;
	try {
		url = new URL(dsn);
	} catch {
		return undefined;
	}
	const key = url.username;
	const parts = url.pathname.split("/").filter(Boolean);
	const projectId = parts.pop();
	if (!key || !projectId || !/^\d+$/.test(projectId)) return undefined;
	const prefix = parts.length ? `/${parts.join("/")}` : "";
	const envelopeURL = `${url.protocol}//${url.host}${prefix}/api/${projectId}/envelope/?sentry_key=${encodeURIComponent(key)}&sentry_version=7`;
	return { key, projectId, envelopeURL };
}

/**
 * The frames of a V8 stack (`at fn (file:line:col)`, `at file:line:col`),
 * oldest call first, as Sentry lists them. A frame inside `node_modules` is
 * not the site's own code.
 */
export function parseStack(stack: string | undefined): SentryFrame[] {
	if (!stack) return [];
	const frames: SentryFrame[] = [];
	for (const line of stack.split("\n")) {
		const match = line.match(/^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?\s*$/);
		if (!match) continue;
		const [, fn, filename, lineno, colno] = match;
		frames.push({
			...(fn ? { function: fn } : {}),
			filename,
			lineno: Number(lineno),
			colno: Number(colno),
			in_app: !filename.includes("node_modules"),
		});
	}
	return frames.reverse();
}

/** The runtime a report came from: Vercel's edge, Node, or neither. */
function runtime(): string {
	if (typeof (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime !== "undefined") return "edge";
	const node = (globalThis as { process?: { versions?: { node?: string } } }).process?.versions
		?.node;
	return node ? "node" : "unknown";
}

function eventID(): string {
	const random = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto?.randomUUID;
	if (random) return random.call(globalThis.crypto).replaceAll("-", "");
	let id = "";
	for (let i = 0; i < 32; i++) id += Math.floor(Math.random() * 16).toString(16);
	return id;
}

/** How many causes deep a report follows a thrown value's `cause`. */
const CAUSE_DEPTH = 5;

/** The longest an exception's message is kept in a report. */
const EXCEPTION_VALUE_MAX = 300;

/**
 * One property of a thrown value, read so that a throwing getter (or a
 * proxy's trap) reads as none and costs only that field, never the report.
 */
function field(error: object, key: "name" | "message" | "stack" | "code"): unknown {
	try {
		return (error as Record<string, unknown>)[key];
	} catch {
		return undefined;
	}
}

/** Whether a value is an Error, read so that a proxy's throwing trap reads as no. */
function isError(error: unknown): boolean {
	try {
		return error instanceof Error;
	} catch {
		return false;
	}
}

/** Whether a value has a key, read so that a proxy's throwing trap reads as no. */
function has(error: object, key: string): boolean {
	try {
		return key in error;
	} catch {
		return false;
	}
}

/**
 * How much of a value written out as JSON is kept for the scrub: the cap on
 * a message and room beside it for what the scrub shortens, so a huge object
 * costs the scrub no more than this.
 */
const WRITTEN_MAX = EXCEPTION_VALUE_MAX + 200;

/**
 * A value as words when it is no error: JSON when it can be written so, else
 * `String`, else the bare fact that something was thrown, since a value with
 * no prototype has no `toString` and `String` throws for it. The JSON leaves
 * out the value's own `cause`, which the chain reports as a link of its own,
 * and is cut to WRITTEN_MAX before the scrub. A cut that falls inside a
 * string drops that string's tail back to the JSON's last mark (a quote, a
 * comma, a colon, a brace, a bracket), so no part of a number or an address
 * the cut split is left for the scrub to miss.
 */
function wordsOf(error: unknown): string {
	if (typeof error === "string") return error;
	try {
		const written = JSON.stringify(error, function (this: unknown, key, value) {
			return this === error && key === "cause" ? undefined : value;
		});
		if (written !== undefined) {
			return written.length > WRITTEN_MAX
				? written.slice(0, WRITTEN_MAX).replace(/[^"{}[\],:]*$/u, "")
				: written;
		}
	} catch {
		// Not writable as JSON (a cycle, a BigInt, a throwing getter).
	}
	try {
		return String(error);
	} catch {
		return "A value that cannot be written was thrown";
	}
}

/**
 * One thrown value as Sentry's exception: its type, message, and frames. A
 * cause's words are upstream free text (a resolver's, a socket's), so they
 * take the refusal's scrub, and its `code` (ENOTFOUND, ECONNRESET, a TLS
 * error's) leads its message when the message does not already say it, so a
 * DNS fault reads apart from a refused connection. A thrown value that is no
 * error (a plain object, at any depth) is written out as JSON, its own
 * `cause` and everything else in it included, so it takes the scrub too,
 * whatever its depth: nothing chose those words for a report. Each property
 * is read on its own, so a getter that throws drops that field alone.
 */
function exceptionOne(error: unknown, isCause: boolean) {
	const cut = (text: string, scrubbed: boolean) =>
		(scrubbed ? scrub(text) : text).slice(0, EXCEPTION_VALUE_MAX);
	const isObject = error !== null && typeof error === "object";
	const shaped =
		isError(error) || (isCause && isObject && (has(error, "message") || has(error, "code")));
	if (shaped) {
		const shape = error as object;
		const name = field(shape, "name");
		const message = field(shape, "message");
		const stack = field(shape, "stack");
		const code = field(shape, "code");
		const text = typeof message === "string" ? message : "";
		const coded =
			isCause && (typeof code === "string" || typeof code === "number") ? String(code) : "";
		const value = coded && !text.includes(coded) ? (text ? `${coded}: ${text}` : coded) : text;
		const frames = parseStack(typeof stack === "string" ? stack : undefined);
		return {
			type: typeof name === "string" && name ? name : "Error",
			value: cut(value, isCause),
			...(frames.length ? { stacktrace: { frames } } : {}),
		};
	}
	// A string thrown at the top is the code's own words, as an error's
	// message is; anything written out from a value is scrubbed.
	return { type: "Error", value: cut(wordsOf(error), isCause || typeof error !== "string") };
}

/** A value's `cause`, read so that a throwing getter reads as none. */
function causeOf(error: unknown): unknown {
	if (error === null || typeof error !== "object") return undefined;
	try {
		return (error as { cause?: unknown }).cause;
	} catch {
		return undefined;
	}
}

/**
 * The thrown value and the causes under it, up to five deep, as Sentry's
 * exception values: innermost first and the thrown value last, as Sentry
 * orders a chain, each cause linked to the one it caused (`mechanism`
 * `chained`, `source` `cause`, its own `exception_id` and its parent's
 * `parent_id`), the thrown value `exception_id` 0 under the generic
 * mechanism, handled, since the reporter is called by code that caught it.
 * A cause met twice (a cycle) ends the chain. A value with no cause is the
 * one exception it always was, with no mechanism.
 */
function exceptionsOf(error: unknown) {
	const chain: unknown[] = [error];
	const seen = new Set<unknown>([error]);
	for (let cause = causeOf(error); chain.length <= CAUSE_DEPTH; cause = causeOf(cause)) {
		if (cause === undefined || cause === null || seen.has(cause)) break;
		seen.add(cause);
		chain.push(cause);
	}
	if (chain.length === 1) return [exceptionOne(error, false)];
	return chain
		.map((value, id) => ({
			...exceptionOne(value, id > 0),
			mechanism:
				id === 0
					? { type: "generic", handled: true, exception_id: 0 }
					: { type: "chained", source: "cause", exception_id: id, parent_id: id - 1 },
		}))
		.reverse();
}

/**
 * The request as a report may carry it: the method, the URL with no query
 * string or fragment, and the user agent. Never the body, never another
 * header.
 */
function requestOf(request: Request | undefined) {
	if (!request) return undefined;
	let url: string | undefined;
	try {
		const parsed = new URL(request.url);
		url = `${parsed.origin}${parsed.pathname}`;
	} catch {
		url = undefined;
	}
	const agent = request.headers?.get?.("user-agent");
	return {
		method: request.method,
		...(url ? { url } : {}),
		...(agent ? { headers: { "User-Agent": agent } } : {}),
	};
}

/** The longest an IP address is written: an IPv6 address ending in a dotted IPv4 one. */
const IP_MAX = 45;

/** One group of an IPv6 address: one to four hex digits. */
const IPV6_GROUP = /^[0-9a-f]{1,4}$/i;

/**
 * Whether text is an IPv6 address: eight groups, or fewer with one `::`
 * standing for the rest, the last two of which may be written as a dotted
 * IPv4 address. No zone, no brackets, no port.
 */
function isIPv6(text: string): boolean {
	if (!/^[0-9a-f:.]+$/i.test(text)) return false;
	const halves = text.split("::");
	if (halves.length > 2) return false;
	const groupsOf = (part: string) => (part === "" ? [] : part.split(":"));
	const groups = [...groupsOf(halves[0]), ...(halves.length === 2 ? groupsOf(halves[1]) : [])];
	let width = 0;
	for (const [index, group] of groups.entries()) {
		const last = index === groups.length - 1 && !text.endsWith("::");
		if (last && group.includes(".")) {
			if (!IPV4.test(group)) return false;
			width += 2;
		} else if (IPV6_GROUP.test(group)) {
			width += 1;
		} else {
			return false;
		}
	}
	return halves.length === 2 ? width <= 7 : width === 8;
}

/**
 * The visitor's address as the platform saw it: the first entry of
 * `x-forwarded-for`, as it was written. Undefined when the header is
 * missing or its first entry is empty. No other header is ever read for it.
 * The spam guard hands it to Turnstile; a report checks its shape first.
 */
export function visitorIP(request: Request | undefined): string | undefined {
	const forwarded = request?.headers?.get?.("x-forwarded-for");
	const first = forwarded?.split(",")[0]?.trim();
	return first || undefined;
}

/**
 * The visitor as a report may carry them: their IP address alone, as
 * Sentry's `user.ip_address`, when the request's `x-forwarded-for` opens on
 * an IPv4 or IPv6 address no longer than 45 characters. Anything else (no
 * request, no header, a value of another shape) is no user at all, never an
 * empty one.
 */
function userOf(request: Request | undefined): { ip_address: string } | undefined {
	const address = visitorIP(request);
	if (!address || address.length > IP_MAX) return undefined;
	return IPV4.test(address) || isIPv6(address) ? { ip_address: address } : undefined;
}

/**
 * The envelope a report is sent as: the envelope header, the item header,
 * and the event, one JSON document to a line. Exported for the tests.
 */
export function buildEnvelope(
	error: unknown,
	dsn: string,
	options: Omit<ServerReportOptions, "dsn" | "timeoutMs"> = {},
	now: Date = new Date(),
): string {
	const id = eventID();
	const release = options.release ?? environmentValue("VERCEL_GIT_COMMIT_SHA");
	const environment = options.environment ?? environmentValue("VERCEL_ENV");
	const request = requestOf(options.request);
	const user = userOf(options.request);
	const event = {
		event_id: id,
		timestamp: now.getTime() / 1000,
		platform: "javascript",
		level: options.level ?? "error",
		sdk: SDK,
		...(release ? { release } : {}),
		...(environment ? { environment } : {}),
		tags: { runtime: runtime(), ...options.tags },
		...(options.fingerprint?.length ? { fingerprint: options.fingerprint } : {}),
		...(request ? { request } : {}),
		...(user ? { user } : {}),
		exception: { values: exceptionsOf(error) },
	};
	const header = { event_id: id, sent_at: now.toISOString(), dsn, sdk: SDK };
	return [JSON.stringify(header), JSON.stringify({ type: "event" }), JSON.stringify(event)].join(
		"\n",
	);
}

/**
 * Reports an error to Sentry from a function or the middleware. Resolves
 * true when Sentry took it and false otherwise (no DSN, a bad DSN, a failed
 * or slow send), and never throws, so a report can never become a second
 * failure. With no DSN it sends nothing. The report is a Sentry envelope
 * posted to the ingest the DSN names, carrying the stack's frames, the
 * runtime as a tag, the release, and the environment, and the send waits
 * two seconds at most unless `timeoutMs` sets another limit.
 */
export async function reportServerError(
	error: unknown,
	options: ServerReportOptions = {},
): Promise<boolean> {
	try {
		const dsn = dsnOf(options.dsn);
		const parsed = parseDSN(dsn);
		if (!dsn || !parsed) return false;
		return await postEnvelope(
			parsed,
			buildEnvelope(error, dsn, options),
			options.timeoutMs ?? DEFAULT_SEND_TIMEOUT_MS,
		);
	} catch {
		return false;
	}
}

/** How long one envelope's send may take unless the caller sets another limit. */
const DEFAULT_SEND_TIMEOUT_MS = 2_000;

/** The DSN given, else `SENTRY_DSN`, else `VITE_SENTRY_DSN`. */
function dsnOf(given: string | undefined): string | undefined {
	return given ?? environmentValue("SENTRY_DSN") ?? environmentValue("VITE_SENTRY_DSN");
}

/**
 * Posts one envelope to the ingest the DSN names, held to `timeoutMs`.
 * Resolves whether Sentry took it; the caller catches a throw.
 */
async function postEnvelope(parsed: ParsedDSN, body: string, timeoutMs: number): Promise<boolean> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const response = await fetch(parsed.envelopeURL, {
			method: "POST",
			headers: { "Content-Type": "application/x-sentry-envelope" },
			body,
			signal: controller.signal,
		});
		// The answer's body is never read, so it is let go at once rather
		// than held open until the runtime collects it.
		await response.body?.cancel().catch(() => {});
		return response.ok;
	} finally {
		clearTimeout(timer);
	}
}

/**
 * What a handler's context offers to keep work running after the answer has
 * gone: the second argument of an edge middleware or a Vercel function
 * (`context.waitUntil`), or any object holding a `waitUntil` like it.
 */
export interface WaitUntilContext {
	waitUntil(promise: Promise<unknown>): void;
}

/**
 * The platform's own `waitUntil`, read the way `@vercel/functions` reads it,
 * from the request context Vercel keeps on a global symbol, so this file
 * needs no dependency for it. Undefined anywhere else.
 */
function platformWaitUntil(): ((promise: Promise<unknown>) => void) | undefined {
	try {
		const store = (globalThis as Record<symbol, unknown>)[Symbol.for("@vercel/request-context")] as
			| { get?: () => { waitUntil?: (promise: Promise<unknown>) => void } | undefined }
			| undefined;
		const context = store?.get?.();
		const waitUntil = context?.waitUntil;
		return typeof waitUntil === "function" ? waitUntil.bind(context) : undefined;
	} catch {
		return undefined;
	}
}

/**
 * Reports an error without making the caller wait for it. The send starts
 * at once and is handed to the platform's `waitUntil` (the `context` given,
 * else Vercel's request context), which keeps the function alive until it
 * finishes after the answer has gone. With neither, the send still runs,
 * never blocking the answer, and may be cut short if the runtime freezes
 * once the answer is out. Never throws, and returns nothing to wait on.
 *
 * Use `reportServerError`, awaited, where the report must land before the
 * handler goes on (before a throw, in a handler that already waits); use
 * this one where the answer should leave at once (a refusal the person is
 * waiting to read).
 */
export function reportServerErrorLater(
	error: unknown,
	options: ServerReportOptions & { context?: WaitUntilContext } = {},
): void {
	const { context, ...report } = options;
	holdLater(reportServerError(error, report), context);
}

/**
 * Hands a send already started to the context's own `waitUntil`, else the
 * platform's, so it outlives the answer. With neither it runs on its own.
 * Never throws.
 */
function holdLater(sending: Promise<unknown>, context: WaitUntilContext | undefined): void {
	// The context's own waitUntil first, then the platform's; a context with
	// none that can be called, or one that throws, falls through to the
	// next, and with neither the send runs on its own, never blocking.
	const own = (context as { waitUntil?: unknown } | undefined)?.waitUntil;
	const fromContext =
		typeof own === "function"
			? (promise: Promise<unknown>) => own.call(context, promise)
			: undefined;
	for (const find of [() => fromContext, platformWaitUntil]) {
		try {
			const hold = find();
			if (!hold) continue;
			hold(sending);
			return;
		} catch {
			// This one could not hold the send; the next is tried.
		}
	}
}

/** A structured log's level, as Sentry's logs protocol names them. */
export type ServerLogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

/**
 * One attribute's value: words, a number, or a yes or no. A whole number is
 * sent as an integer and any other number as a double; anything else is
 * dropped, so an attribute can never carry an object.
 */
export type ServerLogValue = string | number | boolean;

export interface ServerLogOptions {
	/** Defaults to `SENTRY_DSN`, then `VITE_SENTRY_DSN`, from the environment. */
	dsn?: string;
	/** Defaults to `info`. */
	level?: ServerLogLevel;
	/**
	 * What the log says beside its body, by name. The caller chooses every
	 * one and must never put a person's words in one: a log is read by
	 * whoever reads the project's logs.
	 */
	attributes?: Record<string, ServerLogValue | undefined>;
	/** Defaults to `VERCEL_GIT_COMMIT_SHA`, as for a report. */
	release?: string;
	/** Defaults to `VERCEL_ENV`, as for a report. */
	environment?: string;
	/** How long the send may take, in milliseconds. Defaults to 2000. */
	timeoutMs?: number;
}

/**
 * The lowest severity number of each level's range, which Sentry's logs
 * protocol asks an SDK to send.
 */
const SEVERITY: Record<ServerLogLevel, number> = {
	trace: 1,
	debug: 5,
	info: 9,
	warn: 13,
	error: 17,
	fatal: 21,
};

/** An attribute in the protocol's typed shape, or none for a value it cannot carry. */
function typedAttribute(value: ServerLogValue | undefined) {
	if (typeof value === "string") return { value, type: "string" };
	if (typeof value === "boolean") return { value, type: "boolean" };
	if (typeof value === "number" && Number.isFinite(value)) {
		return Number.isInteger(value) ? { value, type: "integer" } : { value, type: "double" };
	}
	return undefined;
}

/**
 * The envelope a structured log is sent as, by Sentry's logs protocol: the
 * envelope header, one item header of type `log` with its count and the
 * content type `application/vnd.sentry.items.log+json`, and the item, an
 * `items` array holding the one log (its timestamp in seconds, a trace id
 * of 32 hex characters, the level and its severity number, the body, and
 * the typed attributes). The release, the environment, and the SDK's name
 * and version ride as the protocol's `sentry.` attributes. Exported for the
 * tests.
 */
export function buildLogEnvelope(
	body: string,
	dsn: string,
	options: Omit<ServerLogOptions, "dsn" | "timeoutMs"> = {},
	now: Date = new Date(),
): string {
	const level = options.level ?? "info";
	const release = options.release ?? environmentValue("VERCEL_GIT_COMMIT_SHA");
	const environment = options.environment ?? environmentValue("VERCEL_ENV");
	const attributes: Record<string, { value: ServerLogValue; type: string }> = {};
	const given: Record<string, ServerLogValue | undefined> = {
		...options.attributes,
		runtime: runtime(),
		"sentry.sdk.name": SDK.name,
		"sentry.sdk.version": SDK.version,
		...(release ? { "sentry.release": release } : {}),
		...(environment ? { "sentry.environment": environment } : {}),
	};
	for (const [name, value] of Object.entries(given)) {
		const typed = typedAttribute(value);
		if (typed) attributes[name] = typed;
	}
	const log = {
		timestamp: now.getTime() / 1000,
		trace_id: eventID(),
		level,
		severity_number: SEVERITY[level],
		body,
		attributes,
	};
	const header = { sent_at: now.toISOString(), dsn, sdk: SDK };
	const item = {
		type: "log",
		item_count: 1,
		content_type: "application/vnd.sentry.items.log+json",
	};
	return [JSON.stringify(header), JSON.stringify(item), JSON.stringify({ items: [log] })].join(
		"\n",
	);
}

/**
 * Sends one structured log to Sentry Logs from a function, through the same
 * hand built envelope and DSN the error reporter uses, with no SDK. Resolves
 * true when Sentry took it and false otherwise, never throws, and with no DSN
 * sends nothing. A log is a record of what happened, never a report of a
 * fault: an error still goes through `reportServerError`.
 */
export async function logServerEvent(
	body: string,
	options: ServerLogOptions = {},
): Promise<boolean> {
	try {
		const dsn = dsnOf(options.dsn);
		const parsed = parseDSN(dsn);
		if (!dsn || !parsed) return false;
		return await postEnvelope(
			parsed,
			buildLogEnvelope(body, dsn, options),
			options.timeoutMs ?? DEFAULT_SEND_TIMEOUT_MS,
		);
	} catch {
		return false;
	}
}

/**
 * Sends a structured log without making the caller wait for it, held past
 * the answer the way `reportServerErrorLater` holds a report. Never throws,
 * and returns nothing to wait on, so a log can never change an answer.
 */
export function logServerEventLater(
	body: string,
	options: ServerLogOptions & { context?: WaitUntilContext } = {},
): void {
	try {
		const { context, ...log } = options;
		holdLater(logServerEvent(body, log), context);
	} catch {
		// A log never becomes a failure of its own.
	}
}

/** What a server logger is made with: where its logs and issues go, and what each issue carries. */
export interface ServerLoggerOptions {
	/** Defaults to `SENTRY_DSN`, then `VITE_SENTRY_DSN`, from the environment. */
	dsn?: string;
	/**
	 * The request being handled, which an issue carries as a report does
	 * (its method, path, and user agent, and the visitor's IP address as
	 * Sentry's user). A log line never carries any of it. None by default.
	 */
	request?: Request;
	/**
	 * The handler's context, whose `waitUntil` holds each send past the
	 * answer. Defaults to Vercel's own request context.
	 */
	context?: WaitUntilContext;
	/** Defaults to `VERCEL_GIT_COMMIT_SHA`. */
	release?: string;
	/** Defaults to `VERCEL_ENV`. */
	environment?: string;
	/** How long one send may take, in milliseconds. Defaults to 2000. */
	timeoutMs?: number;
}

/**
 * A logger for a function or the middleware (12.1.0), in the shape the
 * browser's takes (`Logger`): a method for each level, a message, and one
 * flat object of attributes. Every level sends a structured log line to
 * Sentry Logs, with the attributes as its fields. `error` and `fatal` also
 * raise an issue from `attributes.error` (an Error made from the message
 * when none is given), at the log's level, with the fields as its tags,
 * grouped by the error's name and the message, and carrying the request
 * when the logger was made with one.
 *
 * No call waits or throws: each send starts at once and is held past the
 * answer by `waitUntil`, as `reportServerErrorLater` holds a report. Where
 * a report must land before the handler goes on, await `reportServerError`.
 *
 *   const log = createLogger({ request });
 *   log.info("Form submission: contact delivered", { route: "contact", outcome: "delivered" });
 *   log.error("The mail service refused the send", { error, route: "contact" });
 */
export function createLogger(options: ServerLoggerOptions = {}): Logger {
	const { request, context, ...shared } = options;
	const write = (level: LogLevel, message: string, attributes?: LogAttributes) => {
		try {
			const { error, fields } = splitAttributes(attributes);
			holdLater(logServerEvent(message, { ...shared, level, attributes: fields }), context);
			if (!raisesIssue(level)) return;
			const raised = issueError(message, error);
			holdLater(
				reportServerError(raised, {
					...shared,
					request,
					level,
					tags: issueTags(fields),
					fingerprint: issueFingerprint(raised, message),
				}),
				context,
			);
		} catch {
			// A log never becomes a failure of its own.
		}
	};
	return Object.fromEntries(
		LOG_LEVELS.map((level) => [
			level,
			(message: string, attributes?: LogAttributes) => write(level, message, attributes),
		]),
	) as unknown as Logger;
}

/**
 * The server's logger with nothing set: no request on its issues, and each
 * send held by Vercel's own request context. `createLogger` makes one that
 * carries a request.
 */
export const logger: Logger = createLogger();

/**
 * Anything shaped like an email address, which a refusal may quote (the
 * recipient, the sender). The domain is labels of letters in any script,
 * digits, hyphens, and underscores joined by dots, so an internationalized
 * domain is caught and a sentence's closing period stays outside it.
 */
const ADDRESS = /[^\s@<>()[\]"',;:]+@[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)+/gu;

/** A separator inside a phone number: a space, a dot, a slash, or any hyphen or dash. */
const SEP = "[\\s./\\u2010-\\u2015\\u2212-]";

/** One part of a dotted IPv4 address, 0 to 255. */
const OCTET = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";

/**
 * A dotted IPv4 address, each part 0 to 255 with no leading zero: the shape
 * a report's visitor address must have (`userOf`). Declared here, below
 * `OCTET`, since a module's constants are made in order.
 */
const IPV4 = new RegExp(`^(?:${OCTET}\\.){3}${OCTET}$`);

/**
 * A date written with its day and month as one or two digits and the same
 * separator twice (11/23/2026, 23.11.26, 11-23-2026), which is never a
 * phone number.
 */
const DATE =
	"(?:0?[1-9]|[12]\\d|3[01])(?<dateSep>[/.-])(?:0?[1-9]|[12]\\d|3[01])\\k<dateSep>(?:\\d{4}|\\d{2})(?![\\w./-])";

/**
 * A seven digit local number: an exchange of three digits, the first 2 to
 * 9 as an exchange's always is, a hyphen (or a dash) or a space, and four
 * digits (555-0142, 555 0142). The separator is required, so a bare run of
 * digits (5550142, 4194304, 9000000) is an id or a count and stays, and it
 * is never a dot, which in a report is a decimal far more often than a
 * number (250.1234 s, 299.9900 USD), so 555.0142 stays too. Written with a space it is two numbers side by side as often as it
 * is one, so it is left alone when its four digits are a year (350 2026),
 * at the cost of a real number whose last four read as one (555 1999). Any
 * other pair is scrubbed, two ports side by side (443 8080) included, since
 * a scrubbed pair of numbers is the safe way to be wrong.
 */
const SEVEN = `[2-9]\\d{2}(?:[\\u2010-\\u2015\\u2212-]|\\s(?!(?:19|20)\\d{2}(?![\\w-])))\\d{4}`;

/**
 * A run shaped like a phone number: an optional country code (a plus sign
 * and one to three digits, or one to three digits and a separator, as in
 * 1-555-555-0142), then an area code in parentheses and the number after
 * it, or at least three groups of digits joined by separators, the last of
 * three or four digits, or a plus sign and seven to fifteen digits run
 * together (E.164), or a seven digit local number (`SEVEN`); any of them
 * may close on an extension (x12, ext. 12). A date (2026-11-23,
 * 11/23/2026), a bare id (12345678), a count beside a year (120 2026), a
 * status (429), and a dotted IPv4 address (192.168.10.200) are none of
 * these, and stay; the date and the address are held off every shape but
 * E.164. A run that opens on a 0 is still read as a number (020 7946 0958),
 * so a street number written as a run of groups (0100 200 300 Main) may be
 * scrubbed too: a number leaked is worse than an address scrubbed. A run
 * starts at a word's edge and never just after a digit's dot, so no tail of
 * a longer dotted run is taken for one.
 */
const PHONE = new RegExp(
	`(?<![\\w+-])(?<!\\d\\.)(?:\\+\\d{7,15}|(?!(?:${OCTET}\\.){3}${OCTET}(?![\\w.-]))(?!${DATE})(?:(?:\\+\\d{1,3}${SEP}?|\\d{1,3}${SEP})?(?:\\(\\d{2,4}\\)${SEP}?\\d{2,4}(?:${SEP}\\d{3,4})?|\\d{2,4}(?:${SEP}\\d{2,4}){1,2}${SEP}\\d{3,4})|${SEVEN}))(?:\\s*(?:x|ext\\.?|extension)\\s*\\d{1,6})?(?![\\w-])`,
	"giu",
);

/**
 * Text with every email address in it replaced by `[address]` and every
 * phone number by `[number]`: what a report's own words pass through when
 * they quote a service's answer.
 */
export function scrub(text: string): string {
	return text.replace(ADDRESS, "[address]").replace(PHONE, "[number]");
}

/** The longest a refusal's field is kept, so a report never carries a page of text. */
const REFUSAL_FIELD_MAX = 300;

/**
 * A refused upstream answer as an error a report may carry: the service's
 * name, the status, and the error body's `name` and `message` fields alone,
 * each with anything shaped like an email address replaced by `[address]`
 * and anything shaped like a phone number (grouped as one is written) by
 * `[number]`, then cut to 300
 * characters. Nothing else of the body is read, and a body that is not JSON
 * leaves the status alone. Never throws.
 *
 * The scrub takes out the shapes it knows and nothing more: the fields are
 * still the upstream's free text, and a name, a street, or a message quoted
 * in it in words passes through. Report a refusal from a service whose
 * errors are about the request, never one that echoes what a person wrote.
 *
 *   await refusalError(response, "Resend")  // Error("Resend answered 422: validation_error: ...")
 */
export async function refusalError(
	response: Response,
	service = "The upstream service",
): Promise<Error> {
	let body: { name?: unknown; message?: unknown } = {};
	try {
		const parsed: unknown = await response.json();
		if (parsed && typeof parsed === "object") body = parsed as typeof body;
	} catch {
		// Not JSON, or already read: the status says what there is to say.
	}
	const parts = [body.name, body.message]
		.filter((part): part is string => typeof part === "string" && part.trim() !== "")
		.map((part) => scrub(part).slice(0, REFUSAL_FIELD_MAX));
	return new Error(
		`${service} answered ${response.status}${parts.length ? `: ${parts.join(": ")}` : ""}`,
	);
}

/**
 * Reports a refused upstream answer (a send the mail service would not
 * take) without holding the caller's own answer: the error is built by
 * `refusalError`, so no address in the refusal survives, and sent by
 * `reportServerErrorLater`. Resolves once the refusal's body is read, never
 * waiting on the send, and never throws.
 *
 *   if (!response.ok) {
 *     await reportRefusedResponse(response, { service: "Resend", request, tags: { route: "contact" } });
 *     return json(502, { ok: false, error: "Sending failed. Please try again in a moment." });
 *   }
 */
export async function reportRefusedResponse(
	response: Response,
	options: ServerReportOptions & { service?: string; context?: WaitUntilContext } = {},
): Promise<void> {
	const { service, ...report } = options;
	try {
		reportServerErrorLater(await refusalError(response, service), report);
	} catch {
		// A report never becomes a second failure.
	}
}

/**
 * Wraps a function's handler so a throw is reported, then thrown again: the
 * platform still answers the request as it would have, and Sentry hears of
 * it first. `export const POST = withErrorReporting(async (request) => ...)`.
 */
export function withErrorReporting<Args extends [Request, ...unknown[]], Result>(
	handler: (...args: Args) => Result | Promise<Result>,
	options: Omit<ServerReportOptions, "request"> = {},
): (...args: Args) => Promise<Result> {
	return async (...args: Args) => {
		try {
			return await handler(...args);
		} catch (error) {
			await reportServerError(error, { ...options, request: args[0] });
			throw error;
		}
	};
}
