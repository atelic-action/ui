/**
 * What the form tests read off the calls made to Sentry's ingest. Since
 * 10.15.0 every submission also sends one structured log there, through the
 * same envelope transport as a report, so a test counting reports sets the
 * logs aside, and a test of the log reads them alone.
 */

/** The item header of an envelope posted to the ingest. */
function itemHeader(init: RequestInit | undefined): { type?: string } {
	try {
		return JSON.parse(String(init?.body ?? "").split("\n")[1] ?? "{}");
	} catch {
		return {};
	}
}

/** Whether an envelope posted to the ingest is a structured log rather than a report. */
export function isLogEnvelope(init: RequestInit | undefined): boolean {
	return itemHeader(init).type === "log";
}

/** One log as the envelope carries it. */
export interface SentLog {
	level: string;
	body: string;
	trace_id: string;
	timestamp: number;
	attributes: Record<string, { value: string | number | boolean; type: string }>;
}

/** The logs among the envelopes posted to the ingest, each envelope's one log. */
export function logsIn(calls: [unknown, RequestInit | undefined][], ingest: string): SentLog[] {
	return calls
		.filter(([url, init]) => String(url).startsWith(ingest) && isLogEnvelope(init))
		.map(([, init]) => JSON.parse(String(init?.body).split("\n")[2] ?? "{}").items[0] as SentLog);
}

/** A log's attributes as plain values by name. */
export function attributesOf(log: SentLog): Record<string, string | number | boolean> {
	return Object.fromEntries(
		Object.entries(log.attributes).map(([name, { value }]) => [name, value]),
	);
}

/** The events of the reports among the envelopes posted to the ingest, logs set aside. */
export function reportEventsIn(
	calls: [unknown, RequestInit | undefined][],
	ingest: string,
): Record<string, unknown>[] {
	return calls
		.filter(([url, init]) => String(url).startsWith(ingest) && !isLogEnvelope(init))
		.map(([, init]) => JSON.parse(String(init?.body).split("\n")[2] ?? "{}"));
}
