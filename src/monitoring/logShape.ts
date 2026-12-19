/**
 * The shape of a log call, shared by the browser's logger
 * (`@atelic-action/ui/monitoring`) and the server's
 * (`@atelic-action/ui/monitoring/server`), so one call reads the same on both
 * sides: a method for each level, a message, and one flat object of
 * attributes.
 *
 *   logger.error("The contact form did not send", { error, form: "contact", reason: "no-token" });
 *
 * The message is a fixed sentence, the same for every event of its kind;
 * everything that varies is an attribute. Built with the server reporter
 * (CLAUDE.md, the built corner), so it imports nothing and touches nothing
 * a function or the middleware runtime lacks.
 */

/** A log's level, quietest first. */
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

/**
 * One attribute's value as a log carries it: words, a number, or a yes or
 * no. Anything else given as an attribute is dropped, so a log can never
 * carry an object.
 */
export type LogValue = string | number | boolean;

/**
 * What a log says beside its message, by name. `error` is reserved for the
 * caught error; every other key is a field of the log line, kept when its
 * value is a `LogValue` and dropped otherwise. The caller chooses every one
 * and must never put a person's words in one: a log is read by whoever
 * reads the project's logs.
 */
export interface LogAttributes {
	/**
	 * The error that was caught, at `error` or `fatal`. The issue raised is
	 * this error, so it takes its type from the error's name and keeps its
	 * stack and its causes. Left out, or given something that is no Error,
	 * the issue is an Error made from the message, with what was given as
	 * its cause. Ignored below `error`.
	 */
	error?: unknown;
	[name: string]: unknown;
}

/**
 * A logger: one method for each level, each taking the message and its
 * attributes. Every level writes a structured log line to Sentry Logs.
 * `error` and `fatal` also raise an issue, the thing that alerts and gets
 * resolved, grouped by the error's name and the message, with the fields as
 * its tags. No method throws or returns anything to wait on.
 */
export interface Logger {
	debug(message: string, attributes?: LogAttributes): void;
	info(message: string, attributes?: LogAttributes): void;
	warn(message: string, attributes?: LogAttributes): void;
	error(message: string, attributes?: LogAttributes): void;
	fatal(message: string, attributes?: LogAttributes): void;
}

/**
 * A logger whose every method hands its level, message, and attributes to
 * `write`: how the browser's and the server's are both made, so each has
 * exactly the methods `Logger` names. `write` must never throw.
 */
export function makeLogger(
	write: (level: LogLevel, message: string, attributes?: LogAttributes) => void,
): Logger {
	return {
		debug: (message, attributes) => write("debug", message, attributes),
		info: (message, attributes) => write("info", message, attributes),
		warn: (message, attributes) => write("warn", message, attributes),
		error: (message, attributes) => write("error", message, attributes),
		fatal: (message, attributes) => write("fatal", message, attributes),
	};
}

/** Whether a level raises an issue beside its log line: `error` and `fatal`. */
export function raisesIssue(level: LogLevel): level is "error" | "fatal" {
	return level === "error" || level === "fatal";
}

/**
 * The attributes apart: the caught error, and the fields a log line may
 * carry. A field whose value is no string, finite number, or boolean is
 * dropped, and reading never throws: a getter that does costs that field
 * alone.
 */
export function splitAttributes(attributes: LogAttributes | undefined): {
	error: unknown;
	fields: Record<string, LogValue>;
} {
	const fields: Record<string, LogValue> = {};
	let error: unknown;
	if (attributes === null || typeof attributes !== "object") return { error, fields };
	let names: string[] = [];
	try {
		names = Object.keys(attributes);
	} catch {
		return { error, fields };
	}
	for (const name of names) {
		let value: unknown;
		try {
			value = attributes[name];
		} catch {
			continue;
		}
		if (name === "error") {
			error = value;
		} else if (
			typeof value === "string" ||
			typeof value === "boolean" ||
			(typeof value === "number" && Number.isFinite(value))
		) {
			fields[name] = value;
		}
	}
	return { error, fields };
}

/**
 * The error an `error` or `fatal` log raises as its issue: the caught error
 * itself when it is an Error, else an Error made from the message, with
 * what was caught (when anything was) as its cause. A made error is made
 * as the log is called, so its stack opens on the logger's own frames and
 * the caller's follow them.
 */
export function issueError(message: string, caught: unknown): Error {
	let isError = false;
	try {
		isError = caught instanceof Error;
	} catch {
		isError = false;
	}
	if (isError) return caught as Error;
	return caught === undefined || caught === null
		? new Error(message)
		: new Error(message, { cause: caught });
}

/**
 * What groups an issue: the error's name and the log's message. Every event
 * of one log statement and one kind of error is one issue, whatever stack
 * it was thrown from and whatever its fields say.
 */
export function issueFingerprint(error: Error, message: string): string[] {
	let name = "Error";
	try {
		if (typeof error.name === "string" && error.name) name = error.name;
	} catch {
		name = "Error";
	}
	return [name, message];
}

/** The longest a tag's name may be, by Sentry's limit. */
const TAG_NAME_MAX = 32;

/** The longest a tag's value may be, by Sentry's limit. */
const TAG_VALUE_MAX = 200;

/**
 * The tag names the package sets on an issue itself: what raised it, whether
 * it was held before the SDK loaded, and the server's runtime. A field of
 * one of these names stays on the log line and is left off the issue, on
 * both sides, so a caller's field never replaces one.
 */
export const RESERVED_TAGS: readonly string[] = ["source", "early", "runtime"];

/**
 * The fields as an issue's tags: each value as words, cut to Sentry's
 * limit. A field whose name Sentry would refuse as a tag's (longer than 32
 * characters, or holding anything but letters, digits, and `_.:-`), or one
 * the package sets itself (`RESERVED_TAGS`), stays on the log line and is
 * left off the issue.
 */
export function issueTags(fields: Record<string, LogValue>): Record<string, string> {
	const tags: Record<string, string> = {};
	for (const [name, value] of Object.entries(fields)) {
		if (name.length > TAG_NAME_MAX || !/^[\w.:-]+$/.test(name)) continue;
		if (RESERVED_TAGS.includes(name)) continue;
		tags[name] = String(value).slice(0, TAG_VALUE_MAX);
	}
	return tags;
}
