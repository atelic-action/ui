/**
 * Error reporting for a site, in the browser: the early catcher, the start
 * function, and the logger. The server side is its own built entry,
 * `@atelic-action/ui/monitoring/server`, since a Vercel function imports it
 * uncompiled. README.md, Error Reporting, has the wiring.
 */
export {
	CATCHER_CAP,
	CATCHER_GLOBAL,
	type Catcher,
	type CaughtError,
	type CaughtKind,
	errorCatcherScript,
	type HeldLog,
	installCatcher,
	readCatcher,
	reportError,
} from "./catcher";
export { ErrorCatcherScript, type ErrorCatcherScriptProps } from "./ErrorCatcherScript";
export { logger } from "./logger";
export type { LogAttributes, Logger, LogLevel, LogValue } from "./logShape";
export {
	afterFirstPaint,
	type ErrorReportingOptions,
	LAUNCH_CHECK_MESSAGE,
	startErrorReporting,
	throwLaunchCheck,
} from "./start";
