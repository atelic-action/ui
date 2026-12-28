/**
 * The Sentry browser SDK, set up for errors alone, in the one module
 * `startErrorReporting` imports dynamically, so a page downloads it only
 * after first paint and only when a DSN is configured.
 *
 * Built from the SDK's parts rather than `init()`: `init()` pulls in every
 * default integration (sessions, the browser API wrappers) even when told
 * not to use them, where a client given its integrations by name bundles
 * only those. No tracing and no replay. Of the breadcrumbs, the trail an
 * event carries of what led up to it, only the requests the page made and
 * the pages it moved between are kept, each cut by `scrubBreadcrumb`: an
 * error the browser raises with no stack (a request cut off mid flight) can
 * be read from nothing else. What a reader clicked or typed and the SDK's
 * own events are never collected.
 *
 * What it weighs (8.1.0): measured alone with esbuild, this chunk is 69.9 KB
 * raw, 24.6 KB gzipped, and 22.3 KB in brotli, where the `@sentry/react`
 * chunk with browser tracing it replaced, measured the same way, was
 * 136.2 KB, 47.0 KB, and 41.5 KB. A site's own build bundles it with what it
 * shares, so its figures differ (a real site's new chunk measured 81 KB raw
 * and 28 KB gzipped, replacing one of 425 KB raw and 141 KB gzipped). The
 * trail (12.5.0) took the chunk, measured alone the same way, from 75.5 KB
 * raw, 26.8 KB gzipped, and 24.2 KB in brotli to 87.4 KB, 30.8 KB, and
 * 27.7 KB. The package carries `@sentry/browser`, so a site needs no Sentry
 * dependency of its own.
 */
import {
	type Breadcrumb,
	BrowserClient,
	breadcrumbsIntegration,
	captureException,
	dedupeIntegration,
	defaultStackParser,
	eventFiltersIntegration,
	functionToStringIntegration,
	globalHandlersIntegration,
	httpContextIntegration,
	linkedErrorsIntegration,
	makeFetchTransport,
	logger as sentryLogger,
	setCurrentClient,
} from "@sentry/browser";
import type { CaughtKind, HeldLog } from "./catcher";
import { issueFingerprint, issueTags, raisesIssue } from "./logShape";

/**
 * Noise the reports leave out, kept short on purpose. An error whose top
 * frame is a browser extension's script is the extension's, not the site's.
 * The three messages are the bridges in app webviews (an email app's or a
 * social app's built in browser) failing between the page and the app: two
 * on Android, and on iOS the app's own injected script reaching for
 * `window.webkit.messageHandlers` where the app has not set it up, as the
 * Facebook app's browser does.
 */
export const DENY_URLS = [
	/^chrome-extension:\/\//,
	/^moz-extension:\/\//,
	/^safari-(web-)?extension:\/\//,
];
export const IGNORE_ERRORS = [
	/Java object is gone/,
	/Error invoking postMessage/,
	/evaluating 'window\.webkit\.messageHandlers'\)/,
];

/**
 * What an event may carry of its request, matching the server reporter: the
 * URL with no query string or fragment, and the user agent. The SDK's own
 * request integration attaches the full URL and the referrer, and a link can
 * carry a reader's personal parameters in either, so they are cut here, the
 * last step before an event leaves the page.
 */
export function scrubRequest<
	T extends {
		request?: { url?: string; headers?: Record<string, string> };
		exception?: { values?: { stacktrace?: { frames?: { filename?: string }[] } }[] };
	},
>(event: T): T {
	// A frame's file is the page itself for an inline script, query and all.
	for (const value of event.exception?.values ?? []) {
		for (const frame of value.stacktrace?.frames ?? []) {
			if (frame.filename) frame.filename = frame.filename.replace(/[?#].*$/, "");
		}
	}
	const request = event.request;
	if (!request) return event;
	if (request.url) {
		try {
			const parsed = new URL(request.url);
			request.url = `${parsed.origin}${parsed.pathname}`;
		} catch {
			delete request.url;
		}
	}
	const agent = request.headers?.["User-Agent"];
	if (agent) request.headers = { "User-Agent": agent };
	else delete request.headers;
	return event;
}

/**
 * An address with no query string, fragment, or user and password, or nothing
 * when it is not text. A `data:` address is all payload, so only its scheme
 * stays.
 */
function bareAddress(address: unknown): string | undefined {
	if (typeof address !== "string") return undefined;
	if (/^data:/i.test(address)) return "data:";
	return address.replace(/[?#].*$/, "").replace(/^([a-z][\w+.-]*:)?\/\/[^/]*@/i, "$1//");
}

/** How many steps of the trail an event carries: the newest, the ones nearest the error. */
export const TRAIL_LENGTH = 30;

/**
 * What the trail may hold of one step, the SDK's last stop before it is
 * kept. A request keeps its method, its address with no query string or
 * fragment, and its status, and a failed one keeps the `error` level the
 * SDK gave it. A move between pages keeps where it left and where it went,
 * cut the same way. Each is built again from those alone, so a field a
 * later SDK adds never rides along, and any other kind of step is dropped.
 */
export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
	const { category, type, level, timestamp, data = {} } = breadcrumb;
	const kept = { category, type, level, timestamp };
	if (category === "fetch" || category === "xhr") {
		return {
			...kept,
			data: {
				method: data.method,
				url: bareAddress(data.url),
				status_code: data.status_code,
			},
		};
	}
	if (category === "navigation") {
		return { ...kept, data: { from: bareAddress(data.from), to: bareAddress(data.to) } };
	}
	return null;
}

export interface SDKOptions {
	dsn: string;
	release?: string;
	environment?: string;
}

/** How an error and a log each reach the SDK, once it is up. */
export interface SentryHandles {
	/** Reports an error, tagged with what raised it. */
	capture: (error: unknown, kind: CaughtKind, early?: boolean, dropped?: number) => void;
	/**
	 * Sends one log the logger wrote (12.1.0): its line to Sentry Logs, with
	 * its fields as attributes, and at `error` or `fatal` its issue as well,
	 * raised from the log's error under the `handled` kind, at the log's
	 * level, with the fields as tags, grouped by the error's name and the
	 * message. `early` marks a log held before the SDK loaded, and `dropped`
	 * is how many logs the catcher let go past its cap, carried on each
	 * replayed line, and on its issue, as `earlyDropped`.
	 */
	log: (entry: HeldLog, early?: boolean, dropped?: number) => void;
}

/** Starts the client and returns how an error and a log each reach it. */
export function initSentry({ dsn, release, environment }: SDKOptions): SentryHandles {
	const client = new BrowserClient({
		dsn,
		release,
		environment,
		transport: makeFetchTransport,
		stackParser: defaultStackParser,
		denyUrls: DENY_URLS,
		ignoreErrors: IGNORE_ERRORS,
		beforeSend: scrubRequest,
		beforeBreadcrumb: scrubBreadcrumb,
		maxBreadcrumbs: TRAIL_LENGTH,
		// The trail wraps fetch, and the wrapper by default adds the host to a
		// failed fetch's message, which the page's own code reads and may show.
		enhanceFetchErrorMessages: false,
		integrations: [
			breadcrumbsIntegration({ dom: false, sentry: false }),
			eventFiltersIntegration(),
			functionToStringIntegration(),
			globalHandlersIntegration(),
			linkedErrorsIntegration(),
			dedupeIntegration(),
			httpContextIntegration(),
		],
	});
	setCurrentClient(client);
	client.init();
	return {
		capture: (error, kind, early = false, dropped = 0) => {
			captureException(error, {
				tags: { source: kind, ...(early ? { early: "true" } : {}) },
				// How many errors the early catcher let go past its cap, on each
				// replayed one, so a burst before the SDK arrived is still visible.
				...(dropped > 0 ? { extra: { earlyDropped: dropped } } : {}),
			});
		},
		log: (entry, early = false, dropped = 0) => {
			sentryLogger[entry.level](entry.message, {
				...entry.fields,
				...(early ? { early: true } : {}),
				...(dropped > 0 ? { earlyDropped: dropped } : {}),
			});
			if (!raisesIssue(entry.level) || !entry.error) return;
			captureException(entry.error, {
				level: entry.level,
				tags: {
					...issueTags(entry.fields),
					source: "handled",
					...(early ? { early: "true" } : {}),
				},
				fingerprint: issueFingerprint(entry.error, entry.message),
				...(dropped > 0 ? { extra: { earlyDropped: dropped } } : {}),
			});
		},
	};
}
