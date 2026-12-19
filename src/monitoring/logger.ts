/**
 * The logger, in the browser (12.1.0): one call for anything a page has to
 * say to Sentry, in the shape the server's logger takes too (`logShape.ts`).
 *
 *   import { logger } from "@atelic-action/ui/monitoring";
 *   logger.error("The contact form did not send", { error, form: "contact", reason: "no-token" });
 *
 * Every level writes a structured log line to Sentry Logs, and `error` and
 * `fatal` also raise an issue. The message is a fixed sentence and every
 * detail is an attribute, so an issue's title never changes with its cause
 * and its details can be searched and counted.
 *
 * A log goes to the SDK once it has loaded and is held on the early catcher
 * before that, as an error is. A page where reporting was never started and
 * no inline catcher runs has nothing listening, so the log is let go
 * quietly. A no op where there is no window (a prerender). Nothing here
 * imports the SDK or touches `window` at module scope.
 */
import { type HeldLog, readCatcher } from "./catcher";
import {
	issueError,
	LOG_LEVELS,
	type LogAttributes,
	type Logger,
	type LogLevel,
	raisesIssue,
	splitAttributes,
} from "./logShape";

/** Hands one log to whatever is listening: the SDK, or the catcher's hold before it. */
function write(level: LogLevel, message: string, attributes?: LogAttributes): void {
	try {
		if (typeof window === "undefined") return;
		const catcher = readCatcher(window);
		if (!catcher) return;
		const { error, fields } = splitAttributes(attributes);
		const entry: HeldLog = {
			level,
			message,
			fields,
			...(raisesIssue(level) ? { error: issueError(message, error) } : {}),
			at: Date.now(),
		};
		if (catcher.log) {
			catcher.log(entry);
			return;
		}
		if (!catcher.logs) catcher.logs = [];
		if (catcher.logs.length < catcher.max) catcher.logs.push(entry);
		else catcher.dropped++;
	} catch {
		// A log never becomes a failure of its own.
	}
}

/**
 * The browser's logger: `logger.debug`, `.info`, `.warn`, `.error`, and
 * `.fatal`, each taking a message and its attributes (`Logger`).
 */
export const logger: Logger = Object.fromEntries(
	LOG_LEVELS.map((level) => [
		level,
		(message: string, attributes?: LogAttributes) => write(level, message, attributes),
	]),
) as unknown as Logger;
