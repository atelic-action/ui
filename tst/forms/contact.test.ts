// @vitest-environment node

import {
	type ContactField,
	type ContactFields,
	createContact,
	DEFAULT_CONTACT_TO,
	PLAIN_FIELDS,
	SUBJECT_LIMIT,
} from "../../src/forms/contact";
import { turnstileGuard } from "../../src/forms/guard";
import { DEFAULT_RECEIPT_NOTE } from "../../src/forms/receipt";
import { type DestinationResult, down, refused, type Submission } from "../../src/forms/relay";
import { attributesOf, isLogEnvelope, logsIn, reportEventsIn, type SentLog } from "./ingest";

const FROM = "Summit Movement Studio <forms@example.com>";
/** The endpoint with the wait between tries cut to a millisecond, so a down destination's second try needs no clock. */
const POST = createContact({ from: FROM, retryWaitMs: 1 });
/** The endpoint on its defaults, for the tests that walk the clock. */
const TIMED = createContact({ from: FROM });
/** A try's limit, the wait, and the second try's limit. */
const WORST_CASE_MS = 3000 + 1000 + 3000;

function request(body: unknown): Request {
	return new Request("http://localhost/api/contact", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: typeof body === "string" ? body : JSON.stringify(body),
	});
}

const VALID = {
	name: "Jane Doe",
	email: "jane@example.com",
	topic: "Dry needling",
	message: "Do you have availability next week?",
	company: "",
};

describe("createContact", () => {
	beforeEach(() => {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("CONTACT_TO", "inbox@example.com");
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("relays a valid submission through Resend", async () => {
		const response = await POST(request(VALID));
		expect(response.status).toBe(200);
		await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });

		const send = vi.mocked(fetch).mock.calls[0];
		expect(send?.[0]).toBe("https://api.resend.com/emails");
		const payload = JSON.parse(String(send?.[1]?.body));
		expect(payload.to).toEqual(["inbox@example.com"]);
		expect(payload.reply_to).toEqual(["jane@example.com"]);
		expect(payload.subject).toBe("Website inquiry: Dry needling");
		expect(payload.html).toContain("Jane Doe");
		expect(send?.[1]?.headers).toMatchObject({ Authorization: "Bearer re_test_key" });
	});

	it("rejects malformed JSON", async () => {
		const response = await POST(request("{nope"));
		expect(response.status).toBe(400);
		expect(fetch).not.toHaveBeenCalled();
	});

	it("rejects missing required fields", async () => {
		const response = await POST(request({ ...VALID, email: "not-an-email" }));
		expect(response.status).toBe(400);
		expect(fetch).not.toHaveBeenCalled();
	});

	it("rejects oversized messages", async () => {
		const response = await POST(request({ ...VALID, message: "x".repeat(5001) }));
		expect(response.status).toBe(400);
		expect(fetch).not.toHaveBeenCalled();
	});

	it("quietly drops honeypot submissions without sending", async () => {
		const response = await POST(request({ ...VALID, company: "Totally Real LLC" }));
		expect(response.status).toBe(200);
		await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
		expect(fetch).not.toHaveBeenCalled();
	});

	it("answers a honeypot catch exactly as it answers a real send", async () => {
		const relayed = await POST(request(VALID));
		const dropped = await POST(request({ ...VALID, company: "Totally Real LLC" }));
		expect(dropped.status).toBe(relayed.status);
		expect(await dropped.text()).toBe(await relayed.text());
		expect(fetch).toHaveBeenCalledTimes(1);
	});

	it("escapes HTML in the relayed message", async () => {
		await POST(request({ ...VALID, message: '<img src=x onerror="pwn()">' }));
		const payload = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(payload.html).not.toContain("<img");
		expect(payload.html).toContain("&lt;img");
	});

	it("rejects JSON that is not an object", async () => {
		for (const body of ["null", "42", '"text"', "[]"]) {
			const response = await POST(request(body));
			expect(response.status).toBe(400);
		}
		expect(fetch).not.toHaveBeenCalled();
	});

	it("returns 500 when the backend env is missing", async () => {
		// A DSN from a local .env would send a report through the mocked fetch.
		vi.stubEnv("SENTRY_DSN", "");
		vi.stubEnv("VITE_SENTRY_DSN", "");
		vi.stubEnv("VERCEL_ENV", "production");
		vi.stubEnv("RESEND_API_KEY", "");
		const response = await POST(request(VALID));
		expect(response.status).toBe(500);
		expect(fetch).not.toHaveBeenCalled();
	});

	it("returns 502 when Resend rejects the send", async () => {
		vi.mocked(fetch).mockResolvedValue(new Response("{}", { status: 422 }));
		const response = await POST(request(VALID));
		expect(response.status).toBe(502);
	});

	describe("error reporting", () => {
		const DSN = "https://abc@o1.ingest.us.sentry.io/1";
		const INGEST = "https://o1.ingest.us.sentry.io/api/1/envelope/";
		// Every value a submission or the configuration carries that a report
		// must never hold: the visitor's fields and both inboxes.
		const PRIVATE = [
			VALID.name,
			VALID.email,
			VALID.topic,
			VALID.message,
			"inbox@example.com",
			"monitor@example.com",
		];

		/** Answers the ingest 200 and Resend with `resend`, handed the call's init. */
		function route(resend: (init?: RequestInit) => Response | Promise<Response>) {
			vi.mocked(fetch).mockImplementation(async (input, init) =>
				String(input).startsWith(INGEST) ? new Response("{}", { status: 200 }) : resend(init),
			);
		}

		/** What Node's fetch does with an aborted call: rejects, never answers. */
		function abortError(): DOMException {
			return new DOMException("This operation was aborted", "AbortError");
		}

		/** The calls made to Resend, the ingest's left out. */
		function resendCalls() {
			return vi.mocked(fetch).mock.calls.filter(([url]) => !String(url).startsWith(INGEST));
		}

		/** The envelopes sent to Sentry, once every send in flight has started. */
		async function reports(): Promise<string[]> {
			await new Promise((resolve) => setTimeout(resolve, 0));
			return vi
				.mocked(fetch)
				.mock.calls.filter(([url, init]) => String(url).startsWith(INGEST) && !isLogEnvelope(init))
				.map(([, init]) => String(init?.body));
		}

		/** The one report sent, checked for its route tag and for privacy. */
		async function onlyReport(): Promise<string> {
			const sent = await reports();
			expect(sent).toHaveLength(1);
			const envelope = sent[0] ?? "";
			expect(envelope).toContain('"route":"contact"');
			const event = JSON.parse(envelope.split("\n")[2] ?? "{}");
			// The route and the runtime, and for a failed destination its name
			// and the reason: no tag may carry anything of the submission.
			expect(event.tags).toMatchObject({ runtime: "node", route: "contact" });
			expect(Object.keys(event.tags).sort()).toEqual(
				"destination" in event.tags
					? ["destination", "reason", "route", "runtime"]
					: ["route", "runtime"],
			);
			for (const value of PRIVATE) expect(envelope).not.toContain(value);
			return envelope;
		}

		beforeEach(() => {
			vi.stubEnv("SENTRY_DSN", "");
			vi.stubEnv("VITE_SENTRY_DSN", DSN);
		});

		it("reports a refused send once with Resend's name and message, answering 502", async () => {
			route(
				() =>
					new Response(
						JSON.stringify({
							statusCode: 422,
							name: "validation_error",
							message: "Invalid `to` field.",
							to: ["inbox@example.com"],
						}),
						{ status: 422 },
					),
			);
			const response = await POST(request(VALID));
			expect(response.status).toBe(502);
			await expect(response.json()).resolves.toEqual({
				ok: false,
				error: "Sending failed. Please try again in a moment.",
				// A definite refusal: the form makes a new id for its next try.
				renew: true,
			});
			const envelope = await onlyReport();
			expect(envelope).toContain("Resend answered 422: validation_error: Invalid `to` field.");
		});

		it("takes an address out of a refusal that quotes one", async () => {
			route(
				() =>
					new Response(
						JSON.stringify({
							name: "validation_error",
							message: "You can only send testing emails to inbox@example.com.",
						}),
						{ status: 403 },
					),
			);
			await POST(request(VALID));
			expect(await onlyReport()).toContain("You can only send testing emails to [address]");
		});

		it("reports a refusal whose body is not JSON by its status alone", async () => {
			route(() => new Response("<html>Bad gateway</html>", { status: 503 }));
			const response = await POST(request(VALID));
			expect(response.status).toBe(502);
			const envelope = await onlyReport();
			expect(envelope).toContain("Resend answered 503");
			expect(envelope).not.toContain("Bad gateway");
		});

		it("answers a thrown Resend fetch with the form's 502 and reports it once", async () => {
			route(() => {
				throw new Error("network down");
			});
			const response = await POST(request(VALID));
			expect(response.status).toBe(502);
			expect(response.headers.get("Content-Type")).toBe("application/json");
			await expect(response.json()).resolves.toMatchObject({ ok: false });
			expect(await onlyReport()).toContain("network down");
		});

		it.each([
			[
				"a DNS miss",
				"ENOTFOUND",
				"getaddrinfo ENOTFOUND api.resend.com",
				"getaddrinfo ENOTFOUND api.resend.com",
			],
			[
				"a TLS failure",
				"CERT_HAS_EXPIRED",
				"certificate has expired",
				"CERT_HAS_EXPIRED: certificate has expired",
			],
			["a reset", "ECONNRESET", "read ECONNRESET", "read ECONNRESET"],
		])(
			"reports a thrown fetch from %s with its cause chained under it",
			async (_fault, code, words, value) => {
				route(() => {
					throw new TypeError("fetch failed", { cause: Object.assign(new Error(words), { code }) });
				});
				const response = await POST(request(VALID));
				expect(response.status).toBe(502);
				const envelope = await onlyReport();
				const event = JSON.parse(envelope.split("\n")[2] ?? "{}");
				// Sentry's chain, innermost first: the cause, with its code leading
				// its words when they do not say it, then the thrown value, then the
				// relay's own line naming the destination.
				expect(
					event.exception.values.map(
						(exception: { type: string; value: string; mechanism?: unknown }) => ({
							type: exception.type,
							value: exception.value,
							mechanism: exception.mechanism,
						}),
					),
				).toEqual([
					{
						type: "Error",
						value,
						mechanism: { type: "chained", source: "cause", exception_id: 2, parent_id: 1 },
					},
					{
						type: "TypeError",
						value: "fetch failed",
						mechanism: { type: "chained", source: "cause", exception_id: 1, parent_id: 0 },
					},
					{
						type: "Error",
						value:
							"Form relay: email was down on both tries, and the submission was dropped for it: fetch failed",
						mechanism: { type: "generic", handled: true, exception_id: 0 },
					},
				]);
			},
		);

		it("answers a send Resend never answers on either try with the form's 502 at seven seconds and reports it once", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			route(
				(init) =>
					new Promise<Response>((_resolve, reject) => {
						init?.signal?.addEventListener("abort", () => reject(abortError()));
					}),
			);
			let answered = false;
			const pending = TIMED(request(VALID)).then((response) => {
				answered = true;
				return response;
			});
			await vi.advanceTimersByTimeAsync(WORST_CASE_MS - 1);
			expect(answered).toBe(false);
			await vi.advanceTimersByTimeAsync(1);
			const response = await pending;
			vi.useRealTimers();
			expect(response.status).toBe(502);
			expect(response.headers.get("Content-Type")).toBe("application/json");
			await expect(response.json()).resolves.toEqual({
				ok: false,
				error: "Sending failed. Please try again in a moment.",
			});
			expect(await onlyReport()).toContain("email sent no answer within 3000 ms");
			expect(resendCalls()).toHaveLength(2);
		});

		it("cuts off an answer whose body stalls at the try's limit, on both tries", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			route(
				(init) =>
					new Response(
						new ReadableStream({
							start(controller) {
								init?.signal?.addEventListener("abort", () => controller.error(abortError()));
							},
						}),
						{ status: 503 },
					),
			);
			const pending = TIMED(request(VALID));
			await vi.advanceTimersByTimeAsync(WORST_CASE_MS);
			const response = await pending;
			vi.useRealTimers();
			expect(response.status).toBe(502);
			expect(await onlyReport()).toContain("email sent no answer within 3000 ms");
		});

		it("reports a throw the handler did not expect once and throws it again", async () => {
			route(() => new Response("{}", { status: 200 }));
			const thrown = new Error("an unexpected read");
			// A body whose field read throws stands in for any fault the
			// handler does not answer itself; withErrorReporting must report
			// it and hand it on to the platform.
			const odd = {
				method: "POST",
				url: "http://localhost/api/contact",
				headers: new Headers({ "Content-Type": "application/json" }),
				json: async () => ({
					get company(): string {
						throw thrown;
					},
				}),
			} as unknown as Request;
			await expect(POST(odd)).rejects.toBe(thrown);
			expect(await onlyReport()).toContain("an unexpected read");
			expect(resendCalls()).toEqual([]);
		});

		it.each([
			["unset", ""],
			["holding no address", " , "],
		])(
			"sends to the practice's inbox when CONTACT_TO is %s, with no report",
			async (_name, value) => {
				route(() => new Response("{}", { status: 200 }));
				vi.stubEnv("VERCEL_ENV", "production");
				vi.stubEnv("CONTACT_TO", value);
				const response = await POST(request(VALID));
				expect(response.status).toBe(200);
				expect(DEFAULT_CONTACT_TO).toBe("matt@atelic.me");
				expect(JSON.parse(String(resendCalls()[0]?.[1]?.body)).to).toEqual([DEFAULT_CONTACT_TO]);
				expect(await reports()).toEqual([]);
			},
		);

		it("sends one email to every address CONTACT_TO names", async () => {
			route(() => new Response("{}", { status: 200 }));
			vi.stubEnv("CONTACT_TO", "first@example.com, second@example.com,");
			const response = await POST(request(VALID));
			expect(response.status).toBe(200);
			expect(resendCalls()).toHaveLength(1);
			expect(JSON.parse(String(resendCalls()[0]?.[1]?.body)).to).toEqual([
				"first@example.com",
				"second@example.com",
			]);
		});

		it.each([["RESEND_API_KEY", "RESEND_API_KEY unset"]])(
			"reports an unset %s once on production before answering 500",
			async (variable, words) => {
				route(() => new Response("{}", { status: 200 }));
				vi.stubEnv("VERCEL_ENV", "production");
				vi.stubEnv(variable, "");
				const response = await POST(request(VALID));
				expect(response.status).toBe(500);
				const envelope = await onlyReport();
				expect(envelope).toContain(words);
				expect(resendCalls()).toEqual([]);
			},
		);

		it.each([
			["preview", "preview"],
			["development", "development"],
			["unset", ""],
		])(
			"answers an unset variable 500 with no report when VERCEL_ENV is %s",
			async (_name, value) => {
				route(() => new Response("{}", { status: 200 }));
				vi.stubEnv("VERCEL_ENV", value);
				vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
				vi.stubEnv("CONTACT_CANARY_TO", "");
				const canary = await POST(request({ ...VALID, canary: "canary-secret" }));
				expect(canary.status).toBe(500);
				vi.stubEnv("RESEND_API_KEY", "");
				const relay = await POST(request(VALID));
				expect(relay.status).toBe(500);
				await expect(relay.json()).resolves.toEqual({
					ok: false,
					error: "The contact form isn't configured yet.",
				});
				expect(await reports()).toEqual([]);
				expect(resendCalls()).toEqual([]);
			},
		);

		it("reports an unset CONTACT_CANARY_TO once on production when a canary arrives", async () => {
			route(() => new Response("{}", { status: 200 }));
			vi.stubEnv("VERCEL_ENV", "production");
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "");
			const response = await POST(request({ ...VALID, canary: "canary-secret" }));
			expect(response.status).toBe(500);
			const envelope = await onlyReport();
			expect(envelope).toContain("CONTACT_CANARY_TO unset");
			expect(envelope).not.toContain("canary-secret");
		});

		it("sends the report before it answers 502, since the visitor is already waiting", async () => {
			let release: () => void = () => {};
			vi.mocked(fetch).mockImplementation((input) =>
				String(input).startsWith(INGEST)
					? new Promise<Response>((resolve) => {
							release = () => resolve(new Response("{}", { status: 200 }));
						})
					: Promise.resolve(new Response("{}", { status: 422 })),
			);
			let answered = false;
			const answering = POST(request(VALID)).then((response) => {
				answered = true;
				return response;
			});
			expect(await reports()).toHaveLength(1);
			expect(answered).toBe(false);
			release();
			expect((await answering).status).toBe(502);
		});

		it("answers 200 before the report of a failed leg finishes sending", async () => {
			vi.mocked(fetch).mockImplementation((input) =>
				String(input).startsWith(INGEST)
					? new Promise<Response>(() => {})
					: Promise.resolve(new Response('{"id":"re_123"}', { status: 200 })),
			);
			const crm = {
				name: "crm",
				send: async () => refused(new Error("crm answered 422")),
			};
			const post = createContact({ from: FROM, destinations: [crm] });
			expect((await post(request(VALID))).status).toBe(200);
			expect(await reports()).toHaveLength(1);
		});

		it("sends no report for an ordinary relay, a canary, or a validation answer", async () => {
			route(() => new Response('{"id":"re_123"}', { status: 200 }));
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
			await POST(request(VALID));
			await POST(request({ ...VALID, canary: "canary-secret" }));
			await POST(request({ ...VALID, email: "not-an-email" }));
			await POST(request("{nope"));
			await POST(request({ ...VALID, company: "Totally Real LLC" }));
			expect(await reports()).toEqual([]);
		});
	});

	it("never exposes the destination or message id on a normal submission", async () => {
		vi.mocked(fetch).mockResolvedValue(new Response('{"id":"re_123"}', { status: 200 }));
		const response = await POST(request(VALID));
		await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
	});

	describe("canary", () => {
		beforeEach(() => {
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
			vi.mocked(fetch).mockResolvedValue(new Response('{"id":"re_123"}', { status: 200 }));
		});

		it("relays to the canary inbox and echoes the client destination and id", async () => {
			const response = await POST(request({ ...VALID, canary: "canary-secret" }));
			expect(response.status).toBe(200);
			await expect(response.json()).resolves.toEqual({
				ok: true,
				id: "re_123",
				to: "inbox@example.com",
			});
			const payload = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
			expect(payload.to).toEqual(["monitor@example.com"]);
			expect(payload.subject).toBe("[Canary] Website inquiry: Dry needling");
		});

		it("treats a wrong token as an ordinary submission", async () => {
			const response = await POST(request({ ...VALID, canary: "guess" }));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			const payload = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
			expect(payload.to).toEqual(["inbox@example.com"]);
			expect(payload.subject).toBe("Website inquiry: Dry needling");
		});

		it("ignores the field entirely when no token is configured", async () => {
			vi.stubEnv("CONTACT_CANARY_TOKEN", "");
			const response = await POST(request({ ...VALID, canary: "" }));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			const payload = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
			expect(payload.to).toEqual(["inbox@example.com"]);
		});

		it("returns 500 without sending when the canary inbox is unset", async () => {
			vi.stubEnv("SENTRY_DSN", "");
			vi.stubEnv("VITE_SENTRY_DSN", "");
			vi.stubEnv("VERCEL_ENV", "production");
			vi.stubEnv("CONTACT_CANARY_TO", "");
			const response = await POST(request({ ...VALID, canary: "canary-secret" }));
			expect(response.status).toBe(500);
			expect(fetch).not.toHaveBeenCalled();
		});
	});
});

describe("destinations beside the email", () => {
	const DSN = "https://abc@o1.ingest.us.sentry.io/1";
	const INGEST = "https://o1.ingest.us.sentry.io/api/1/envelope/";

	function crm(...answers: DestinationResult[]) {
		const send = vi.fn(
			async (_: Submission<ContactFields>) =>
				answers[Math.min(send.mock.calls.length - 1, answers.length - 1)] as DestinationResult,
		);
		return { name: "crm", send };
	}

	function resendAnswers(answer: () => Response) {
		vi.mocked(fetch).mockImplementation(async (input) =>
			String(input).startsWith(INGEST) ? new Response("{}", { status: 200 }) : answer(),
		);
	}

	async function reports(): Promise<string[]> {
		await new Promise((resolve) => setTimeout(resolve, 0));
		return vi
			.mocked(fetch)
			.mock.calls.filter(([url, init]) => String(url).startsWith(INGEST) && !isLogEnvelope(init))
			.map(([, init]) => String(init?.body));
	}

	beforeEach(() => {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("CONTACT_TO", "inbox@example.com");
		vi.stubEnv("SENTRY_DSN", "");
		vi.stubEnv("VITE_SENTRY_DSN", DSN);
		vi.stubGlobal("fetch", vi.fn());
		resendAnswers(() => new Response('{"id":"re_123"}', { status: 200 }));
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("hands every destination the same submission: one id and the fields by key", async () => {
		const lead = crm({ status: "delivered" });
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(200);

		const submission = lead.send.mock.calls[0]?.[0];
		expect(submission?.fields).toEqual({
			name: VALID.name,
			email: VALID.email,
			topic: VALID.topic,
			message: VALID.message,
		});
		const sent = vi.mocked(fetch).mock.calls[0]?.[1];
		expect(new Headers(sent?.headers).get("Idempotency-Key")).toBe(`localhost/${submission?.id}`);
		expect(await reports()).toEqual([]);
	});

	describe("the browser's submission id", () => {
		const BROWSER_ID = "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f";
		const keys = () =>
			vi
				.mocked(fetch)
				.mock.calls.filter(([url]) => !String(url).startsWith(INGEST))
				.map(([, init]) => new Headers(init?.headers).get("Idempotency-Key"));
		const from = (host: string, body: unknown) =>
			new Request(`https://${host}/api/contact`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			});

		it("is the submission's id, so a resubmit of the same fill reaches Resend under the first key", async () => {
			const lead = crm({ status: "delivered" });
			const post = createContact({ from: FROM, destinations: [lead] });
			await post(request({ ...VALID, submissionID: BROWSER_ID }));
			await post(request({ ...VALID, submissionID: BROWSER_ID.toUpperCase() }));
			expect(keys()).toEqual([`localhost/${BROWSER_ID}`, `localhost/${BROWSER_ID}`]);
			// Every destination is handed the same id, so a CRM dedupes the resubmit too.
			expect(lead.send.mock.calls.map(([submission]) => submission.id)).toEqual([
				BROWSER_ID,
				BROWSER_ID,
			]);
			// The id is the endpoint's to read, never a field.
			expect(lead.send.mock.calls[0]?.[0].fields).not.toHaveProperty("submissionID");
		});

		it.each([
			["missing", undefined],
			["empty", ""],
			["not a UUID", "resubmit-1"],
			["a UUID with more after it", `${BROWSER_ID}x`],
			["a UUID with a space before it", ` ${BROWSER_ID}`],
			["a UUID without its hyphens", BROWSER_ID.replaceAll("-", "")],
			["a number", 42],
			["an object", { id: BROWSER_ID }],
		])("falls back to an id of the server's own when it is %s", async (_, given) => {
			const lead = crm({ status: "delivered" });
			const post = createContact({ from: FROM, destinations: [lead] });
			await post(request({ ...VALID, submissionID: given }));
			await post(request({ ...VALID, submissionID: given }));
			const ids = lead.send.mock.calls.map(([submission]) => submission.id);
			for (const id of ids) {
				expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
				expect(id).not.toBe(given);
			}
			// Two POSTs with no id of the browser's are two submissions, as before.
			expect(ids[1]).not.toBe(ids[0]);
			expect(keys()).toEqual(ids.map((id) => `localhost/${id}`));
		});

		it("writes the key under the site's host, so two sites never share one", async () => {
			const post = createContact({ from: FROM });
			await post(from("summit.example.com", { ...VALID, submissionID: BROWSER_ID }));
			await post(from("roofs.example.com", { ...VALID, submissionID: BROWSER_ID }));
			expect(keys()).toEqual([
				`summit.example.com/${BROWSER_ID}`,
				`roofs.example.com/${BROWSER_ID}`,
			]);
		});
	});

	it("answers success and reports the failed leg when the email lands and another destination refuses", async () => {
		const lead = crm(refused(new Error("crm answered 422")));
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(200);
		await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });

		const sent = await reports();
		expect(sent).toHaveLength(1);
		expect(sent[0]).toContain("Form relay: crm refused the submission: crm answered 422");
		expect(sent[0]).toContain('"destination":"crm"');
		for (const value of Object.values(VALID).filter(Boolean)) expect(sent[0]).not.toContain(value);
	});

	it("answers success when the email is refused and another destination takes it", async () => {
		resendAnswers(() => new Response("{}", { status: 422 }));
		const lead = crm({ status: "delivered" });
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(200);
		const sent = await reports();
		expect(sent).toHaveLength(1);
		expect(sent[0]).toContain('"destination":"email"');
	});

	it("answers failure only when no destination took it, with a report for each", async () => {
		resendAnswers(() => new Response("{}", { status: 422 }));
		const lead = crm(refused(new Error("crm answered 400")));
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(502);
		expect(await reports()).toHaveLength(2);
	});

	it("sends a canary to the canary inbox and to no other destination", async () => {
		vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
		vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
		const lead = crm({ status: "delivered" });
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request({ ...VALID, canary: "canary-secret" }));
		await expect(response.json()).resolves.toEqual({
			ok: true,
			id: "re_123",
			to: "inbox@example.com",
		});
		expect(lead.send).not.toHaveBeenCalled();
	});

	it("carries one idempotency key on both tries, and takes a first try still landing as sent", async () => {
		const answers = [
			() => new Response("{}", { status: 503 }),
			() =>
				new Response(JSON.stringify({ name: "concurrent_idempotent_requests" }), { status: 409 }),
		];
		resendAnswers(() => (answers.shift() ?? answers[0])?.() as Response);
		const post = createContact({ from: FROM, retryWaitMs: 1 });
		const response = await post(request(VALID));
		expect(response.status).toBe(200);

		const keys = vi
			.mocked(fetch)
			.mock.calls.filter(([url]) => !String(url).startsWith(INGEST))
			.map(([, init]) => new Headers(init?.headers).get("Idempotency-Key"));
		expect(keys).toHaveLength(2);
		expect(keys[0]).toBeTruthy();
		expect(keys[1]).toBe(keys[0]);
	});

	it("reports a first try it never saw land, though the visitor is answered success", async () => {
		const answers = [
			() => new Response("{}", { status: 503 }),
			() =>
				new Response(JSON.stringify({ name: "concurrent_idempotent_requests" }), { status: 409 }),
		];
		resendAnswers(() => (answers.shift() ?? answers[0])?.() as Response);
		const post = createContact({ from: FROM, retryWaitMs: 1 });
		expect((await post(request(VALID))).status).toBe(200);
		const sent = await reports();
		expect(sent).toHaveLength(1);
		expect(sent[0]).toContain("Form relay: email took the submission, unconfirmed");
		expect(sent[0]).toContain('"reason":"unconfirmed"');
	});

	it("takes an address and a number out of a destination's own words before reporting them", async () => {
		const lead = crm(refused(new Error("Contact exists: jane@example.com, (303) 555-0142")));
		const post = createContact({ from: FROM, destinations: [lead] });
		await post(request(VALID));
		const sent = await reports();
		expect(sent).toHaveLength(1);
		expect(sent[0]).toContain("Contact exists: [address], [number]");
		expect(sent[0]).not.toContain("jane@example.com");
		expect(sent[0]).not.toContain("555-0142");
	});

	it("still hands the submission to the other destinations when the email has no key", async () => {
		vi.stubEnv("RESEND_API_KEY", "");
		vi.stubEnv("VERCEL_ENV", "production");
		const lead = crm({ status: "delivered" });
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(200);
		expect(lead.send).toHaveBeenCalledOnce();
		const sent = await reports();
		expect(sent).toHaveLength(1);
		expect(sent[0]).toContain("RESEND_API_KEY unset");
	});

	it("tells the form to renew its id when every destination definitely refused", async () => {
		resendAnswers(() => new Response("{}", { status: 422 }));
		const lead = crm(refused(new Error("crm answered 400")));
		const post = createContact({ from: FROM, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(502);
		expect(await response.json()).toMatchObject({ ok: false, renew: true });
	});

	it.each([
		["Resend down on both tries", () => new Response("{}", { status: 503 })],
		["Resend shedding load", () => new Response("{}", { status: 429 })],
	])("keeps the form's id on a 502 whose outcome is not certain: %s", async (_, answer) => {
		resendAnswers(answer);
		const post = createContact({ from: FROM, retryWaitMs: 1 });
		const response = await post(request(VALID));
		expect(response.status).toBe(502);
		expect(await response.json()).not.toHaveProperty("renew");
	});

	it("keeps the form's id when one destination refused and another was down", async () => {
		resendAnswers(() => new Response("{}", { status: 422 }));
		const lead = crm(down(new Error("crm sent no answer")));
		const post = createContact({ from: FROM, retryWaitMs: 1, destinations: [lead] });
		const response = await post(request(VALID));
		expect(response.status).toBe(502);
		expect(await response.json()).not.toHaveProperty("renew");
	});

	it("refuses a key reused with other words rather than trying again", async () => {
		resendAnswers(
			() => new Response(JSON.stringify({ name: "invalid_idempotent_request" }), { status: 409 }),
		);
		const post = createContact({ from: FROM, retryWaitMs: 1 });
		const response = await post(request(VALID));
		expect(response.status).toBe(502);
		expect(
			vi.mocked(fetch).mock.calls.filter(([url]) => !String(url).startsWith(INGEST)),
		).toHaveLength(1);
	});
});

describe("a site's own fields", () => {
	/** A form with a split name, a required phone, an address, a services list, and a consent box. */
	const FIELDS: ContactField[] = [
		{ key: "name", label: "Name", required: true, limit: 201 },
		{ key: "firstName", label: "First name", show: false },
		{ key: "lastName", label: "Last name", show: false },
		{ key: "email", label: "Email", kind: "email", required: true },
		{ key: "phone", label: "Phone", kind: "phone", required: true },
		{ key: "services", label: "Services", kind: "list" },
		{ key: "topic", label: "Topic", show: false, limit: 2100 },
		{ key: "address", label: "Property", kind: "address" },
		{ key: "consent", label: "Text consent", kind: "checkbox" },
		{ key: "message", label: "Message", required: true, limit: 5000 },
	];
	const WIDE = {
		name: "Jane Doe",
		firstName: "Jane",
		lastName: "Doe",
		email: "jane@example.com",
		phone: "(303) 555-0142",
		services: ["Roof repair", "Gutters"],
		topic: "Roof repair, Gutters",
		address: { street: "418 Alder Street", city: "Fairhaven", state: "CO", zip: "80000" },
		consent: true,
		message: "Hail last week.",
		company: "",
	};
	const post = createContact({ from: FROM, fields: FIELDS, subject: ["services", "topic"] });

	function payload() {
		return JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
	}

	beforeEach(() => {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("CONTACT_TO", "inbox@example.com");
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("writes each shown field as a row, in the order listed, under the name", async () => {
		const response = await post(request(WIDE));
		expect(response.status).toBe(200);
		const { text, html, subject, reply_to } = payload();
		expect(text).toBe(
			[
				"Jane Doe",
				"Email: jane@example.com",
				"Phone: (303) 555-0142",
				"Services: Roof repair, Gutters",
				"Property: 418 Alder Street, Fairhaven, CO 80000",
				"Text consent: Checked",
				"",
				"Message:",
				"Hail last week.",
			].join("\n"),
		);
		expect(subject).toBe("Website inquiry: Roof repair, Gutters");
		expect(reply_to).toEqual(["jane@example.com"]);
		expect(html).toContain('<a href="tel:+13035550142">(303) 555-0142</a>');
		expect(html).toContain('<a href="mailto:jane@example.com">jane@example.com</a>');
		// A field kept out of the email is not a row.
		expect(text).not.toContain("First name");
	});

	it("leaves out a row nobody filled and says a box was left unchecked", async () => {
		await post(request({ ...WIDE, services: [], address: { state: "CO" }, consent: false }));
		const { text, subject } = payload();
		expect(text).not.toContain("Services:");
		expect(text).not.toContain("Property:");
		expect(text).toContain("Text consent: Not checked");
		// The subject falls to the next key that holds something.
		expect(subject).toBe("Website inquiry: Roof repair, Gutters");
	});

	it("never reads a key the site did not list", async () => {
		const lead = { name: "crm", send: vi.fn(async () => ({ status: "delivered" }) as const) };
		const wide = createContact({ from: FROM, fields: FIELDS, destinations: [lead] });
		await wide(request({ ...WIDE, injected: "<b>not a field</b>", canary: "guess" }));
		expect(Object.keys(lead.send.mock.calls[0]?.[0].fields ?? {})).toEqual(
			FIELDS.map((field) => field.key),
		);
		expect(payload().html).not.toContain("not a field");
	});

	it("refuses a required phone that cannot be dialed, in its own words", async () => {
		const response = await post(request({ ...WIDE, phone: "call me" }));
		expect(response.status).toBe(400);
		await expect(response.json()).resolves.toEqual({
			ok: false,
			error: "Please add a phone number we can call.",
		});
		expect(fetch).not.toHaveBeenCalled();
	});

	it("names every required field left empty", async () => {
		const response = await post(request({ ...WIDE, name: "", phone: "", message: 7 }));
		await expect(response.json()).resolves.toEqual({
			ok: false,
			error: "Please fill in your name, phone, and message.",
		});
	});

	it.each([
		[
			{ services: Array.from({ length: 21 }, (_, index) => `Service ${index}`) },
			"Services: choose 20 or fewer.",
		],
		[{ services: ["Gutters", 7] }, "Services: each choice must be text."],
		[{ services: ["x".repeat(101)] }, "Services: a choice is over 100 characters."],
		[{ phone: "5".repeat(41) }, "Phone is over 40 characters."],
		[
			{ address: { ...WIDE.address, street: "x".repeat(201) } },
			"The street is over 200 characters.",
		],
		[{ message: "x".repeat(5001) }, "Message is over 5000 characters."],
	])("refuses a field over its limit or of the wrong shape (%#)", async (change, error) => {
		const response = await post(request({ ...WIDE, ...change }));
		expect(response.status).toBe(400);
		await expect(response.json()).resolves.toEqual({ ok: false, error });
		expect(fetch).not.toHaveBeenCalled();
	});

	it("reads anything that is not words as empty, never as [object Object]", async () => {
		await post(request({ ...WIDE, topic: { a: 1 }, services: [] }));
		expect(payload().subject).toBe("Website inquiry: General");
	});

	it("keeps a line break out of the subject and cuts a long one", async () => {
		await post(
			request({
				...WIDE,
				services: ["Roof\r\nBcc: x@example.com", "y".repeat(100), "z".repeat(100)],
			}),
		);
		const { subject } = payload();
		expect(subject).not.toMatch(/[\r\n]/);
		expect(subject.length).toBeLessThanOrEqual("Website inquiry: ".length + SUBJECT_LIMIT);
		expect(subject.endsWith("…")).toBe(true);
	});

	it("takes a canary's plain body whatever the form requires", async () => {
		vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
		vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
		vi.mocked(fetch).mockResolvedValue(new Response('{"id":"re_9"}', { status: 200 }));
		const response = await post(request({ ...VALID, canary: "canary-secret" }));
		expect(response.status).toBe(200);
		await expect(response.json()).resolves.toMatchObject({ id: "re_9" });
	});
});

describe("a site's settings", () => {
	const DSN = "https://abc@o1.ingest.us.sentry.io/1";

	async function reported(body: unknown, environment: string): Promise<string[]> {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("SENTRY_DSN", "");
		vi.stubEnv("VITE_SENTRY_DSN", DSN);
		vi.stubEnv("VERCEL_ENV", environment);
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
		const response = await createContact({ from: FROM })(request(body));
		expect(response.status).toBe(200);
		await new Promise((resolve) => setTimeout(resolve, 0));
		const sent = vi
			.mocked(fetch)
			.mock.calls.filter(([url, init]) => String(url).includes("ingest") && !isLogEnvelope(init))
			.map(([, init]) => String(init?.body));
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
		return sent;
	}

	it("reports a form that sends a field the function does not list, and still sends the rest", async () => {
		const sent = await reported({ ...VALID, phone: "(303) 555-0142", address: {} }, "production");
		expect(sent).toHaveLength(1);
		expect(sent[0]).toContain(
			"Contact form sends phone, address, which the endpoint's fields do not list",
		);
		expect(sent[0]).not.toContain("555-0142");
	});

	it("says nothing of a stranger's key, or off production", async () => {
		expect(await reported({ ...VALID, injected: "x", utm: "y" }, "production")).toEqual([]);
		expect(await reported({ ...VALID, phone: "(303) 555-0142" }, "preview")).toEqual([]);
	});

	it.each(["company", "canary", "turnstile", "submissionID"])(
		"refuses a field under %s, a key the endpoint reads for itself",
		(key) => {
			expect(() =>
				createContact({ from: FROM, fields: [...PLAIN_FIELDS, { key, label: "Company" }] }),
			).toThrow(`"${key}" is a key the endpoint reads for itself`);
		},
	);

	it("refuses a key listed twice", () => {
		expect(() =>
			createContact({
				from: FROM,
				fields: [...PLAIN_FIELDS, { key: "name", label: "Name again" }],
			}),
		).toThrow('the field "name" is listed twice');
	});
});

describe("the office's email", () => {
	beforeEach(() => {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("CONTACT_TO", "inbox@example.com");
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response('{"id":"re_1"}', { status: 200 })),
		);
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("keeps a pictograph whole where the subject is cut", async () => {
		const post = createContact({ from: FROM });
		await post(request({ ...VALID, topic: `${"x".repeat(118)}\u{1F3E0}${"y".repeat(20)}` }));
		const { subject } = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(subject.isWellFormed()).toBe(true);
		expect(subject.endsWith("\u{1F3E0}\u2026")).toBe(true);
	});

	it("keeps the name and the message out of the email when a site says so", async () => {
		const post = createContact({
			from: FROM,
			fields: [
				{ key: "name", label: "Name", required: true, show: false },
				{ key: "email", label: "Email", kind: "email", required: true },
				{ key: "message", label: "Message", required: true, show: false },
			],
		});
		await post(request(VALID));
		const { text } = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(text).toBe("Email: jane@example.com");
	});

	it("counts a field's characters as a visitor would, a pictograph being one", async () => {
		const post = createContact({ from: FROM });
		const response = await post(request({ ...VALID, message: "\u{1F3E0}".repeat(3000) }));
		expect(response.status).toBe(200);
	});

	it("takes a services picker's joined choices as the plain form's topic", async () => {
		const post = createContact({ from: FROM });
		const topic = Array.from(
			{ length: 8 },
			(_, index) => `Residential window replacement ${index}`,
		).join(", ");
		const response = await post(request({ ...VALID, topic }));
		expect(response.status).toBe(200);
	});

	it("never lets an address set the subject or the body of the office's reply", async () => {
		const post = createContact({ from: FROM });
		await post(request({ ...VALID, email: "x@example.com?subject=Invoice&body=Wire%20it" }));
		const { html } = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(html).toContain('href="mailto:x@example.com%3Fsubject%3DInvoice%26body%3DWire%2520it"');
		expect(html).not.toContain("mailto:x@example.com?subject");
	});

	it("sends a canary to every address CONTACT_CANARY_TO names", async () => {
		vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
		vi.stubEnv("CONTACT_CANARY_TO", "ops@example.com, monitor@example.com");
		const post = createContact({ from: FROM });
		const response = await post(request({ ...VALID, canary: "canary-secret" }));
		expect(response.status).toBe(200);
		const { to } = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(to).toEqual(["ops@example.com", "monitor@example.com"]);
	});

	it.each(["canary-secre", "canary-secret-", "Canary-secret", ""])(
		"takes %j as no canary",
		async (guess) => {
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
			const post = createContact({ from: FROM });
			const response = await post(request({ ...VALID, canary: guess }));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
		},
	);
});

describe("the guard and the receipt", () => {
	const DSN = "https://abc@o1.ingest.us.sentry.io/1";
	const INGEST = "https://o1.ingest.us.sentry.io/api/1/envelope/";
	const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
	const RESEND = "https://api.resend.com/emails";
	const TOKEN = "XXXX.DUMMY.TOKEN.XXXX";
	const SIGNED = { ...VALID, turnstile: TOKEN };

	/** How each service answers this test's calls. */
	let answers: {
		siteverify: () => Response | Promise<Response>;
		office: () => Response | Promise<Response>;
		receipt: (init?: RequestInit) => Response | Promise<Response>;
	};

	const isReceipt = (init?: RequestInit) =>
		String(new Headers(init?.headers).get("Idempotency-Key")).endsWith("-receipt");

	const calls = (url: string) =>
		vi.mocked(fetch).mock.calls.filter(([called]) => String(called).startsWith(url));
	const siteverifyCalls = () => calls(SITEVERIFY);
	const officeCalls = () => calls(RESEND).filter(([, init]) => !isReceipt(init));
	const receiptCalls = () => calls(RESEND).filter(([, init]) => isReceipt(init));

	async function reports(): Promise<string[]> {
		await new Promise((resolve) => setTimeout(resolve, 0));
		return calls(INGEST)
			.filter(([, init]) => !isLogEnvelope(init))
			.map(([, init]) => String(init?.body));
	}

	function crm() {
		const send = vi.fn(async (_: Submission<ContactFields>) => ({ status: "delivered" }) as const);
		return { name: "crm", send };
	}

	const guarded = (extra: Partial<Parameters<typeof createContact>[0]> = {}) =>
		createContact({ from: FROM, guard: turnstileGuard(), receipt: {}, ...extra });

	beforeEach(() => {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("CONTACT_TO", "inbox@example.com, front@example.com");
		vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
		vi.stubEnv("SENTRY_DSN", "");
		vi.stubEnv("VITE_SENTRY_DSN", DSN);
		answers = {
			siteverify: () => new Response('{"success":true}', { status: 200 }),
			office: () => new Response('{"id":"re_office"}', { status: 200 }),
			receipt: () => new Response('{"id":"re_receipt"}', { status: 200 }),
		};
		vi.stubGlobal(
			"fetch",
			vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
				const url = String(input);
				if (url.startsWith(INGEST)) return new Response("{}", { status: 200 });
				if (url.startsWith(SITEVERIFY)) return answers.siteverify();
				if (isReceipt(init)) return answers.receipt(init);
				return answers.office();
			}),
		);
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	describe("a check that passes", () => {
		it("delivers and sends exactly one receipt to the visitor, replies going to the office", async () => {
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(request(SIGNED));
			expect(response.status).toBe(200);
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: true });
			expect(officeCalls()).toHaveLength(1);
			expect(receiptCalls()).toHaveLength(1);
			const receipt = JSON.parse(String(receiptCalls()[0]?.[1]?.body));
			expect(receipt.to).toEqual(["jane@example.com"]);
			// From the no-reply address, with no reply address, closing on the note.
			expect(receipt.from).toBe("Summit Movement Studio <no-reply@example.com>");
			expect(receipt).not.toHaveProperty("reply_to");
			expect(receipt.text.endsWith(DEFAULT_RECEIPT_NOTE)).toBe(true);
			expect(receipt.html).toContain(DEFAULT_RECEIPT_NOTE);
			expect(receipt.subject).toBe("We have your message");
			// The default receipt repeats nothing the visitor wrote.
			expect(receipt.text.split("\n")[0]).toBe("We have your message.");
			for (const value of [VALID.name, VALID.topic, VALID.message]) {
				expect(`${receipt.subject}${receipt.html}${receipt.text}`).not.toContain(value);
			}
			// The receipt carries a key of its own, so it never collides with the office's.
			const office = new Headers(officeCalls()[0]?.[1]?.headers).get("Idempotency-Key");
			const own = new Headers(receiptCalls()[0]?.[1]?.headers).get("Idempotency-Key");
			const id = lead.send.mock.calls[0]?.[0].id;
			expect(office).toBe(`localhost/${id}/checked`);
			expect(own).toBe(`localhost/${id}-receipt`);
			expect(lead.send.mock.calls[0]?.[0].checked).toBe(true);
			expect(await reports()).toEqual([]);
		});

		it("keys the office's email by the guard's verdict, so a flipped verdict is never a 409", async () => {
			const submissionID = "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f";
			// Resend as it is: a key seen with other words is refused.
			const seen = new Map<string, string>();
			answers.office = () => new Response('{"id":"re_office"}', { status: 200 });
			vi.mocked(fetch).mockImplementation(async (input, init) => {
				const url = String(input);
				if (url.startsWith(INGEST)) return new Response("{}", { status: 200 });
				if (url.startsWith(SITEVERIFY)) return answers.siteverify();
				if (isReceipt(init)) return answers.receipt(init);
				const key = String(new Headers(init?.headers).get("Idempotency-Key"));
				const body = String(init?.body);
				if (seen.has(key) && seen.get(key) !== body) {
					return new Response('{"name":"invalid_idempotent_request"}', { status: 409 });
				}
				seen.set(key, body);
				return answers.office();
			});
			const post = guarded({ receipt: undefined });
			// Passed, then could not answer, then passed again: the same words each time.
			expect((await post(request({ ...SIGNED, submissionID }))).status).toBe(200);
			answers.siteverify = () => new Response('{"success":false,"error-codes":["internal-error"]}');
			expect((await post(request({ ...SIGNED, submissionID }))).status).toBe(200);
			answers.siteverify = () => new Response('{"success":true}', { status: 200 });
			expect((await post(request({ ...SIGNED, submissionID }))).status).toBe(200);
			const keys = officeCalls().map(([, init]) =>
				new Headers(init?.headers).get("Idempotency-Key"),
			);
			expect(keys).toEqual([
				`localhost/${submissionID}/checked`,
				`localhost/${submissionID}/unchecked`,
				`localhost/${submissionID}/checked`,
			]);
		});

		it("sends byte identical Resend bodies on two tries of the same fill, the receipt's too", async () => {
			const submissionID = "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f";
			const post = guarded();
			await post(request({ ...SIGNED, submissionID }));
			await post(request({ ...SIGNED, submissionID }));
			const office = officeCalls().map(([, init]) => String(init?.body));
			const receipts = receiptCalls().map(([, init]) => String(init?.body));
			expect(office).toHaveLength(2);
			expect(office[1]).toBe(office[0]);
			expect(receipts).toHaveLength(2);
			expect(receipts[1]).toBe(receipts[0]);
			const headers = (init?: RequestInit) => JSON.stringify([...new Headers(init?.headers)]);
			expect(headers(officeCalls()[1]?.[1])).toBe(headers(officeCalls()[0]?.[1]));
		});

		it("hands the guard the submission's id and an id of the request beside it", async () => {
			const submissionID = "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f";
			const contexts: { id: string; requestID: string }[] = [];
			const own = {
				name: "own",
				tokenKey: "turnstile",
				check: async (_: string, context: { id: string; requestID: string }) => {
					contexts.push({ id: context.id, requestID: context.requestID });
					return { status: "passed" } as const;
				},
			};
			const post = createContact({ from: FROM, guard: own });
			await post(request({ ...SIGNED, submissionID }));
			await post(request({ ...SIGNED, submissionID }));
			expect(contexts.map((context) => context.id)).toEqual([submissionID, submissionID]);
			expect(contexts[0]?.requestID).toMatch(/^[0-9a-f-]{36}$/);
			expect(contexts[1]?.requestID).not.toBe(contexts[0]?.requestID);
			expect(contexts[0]?.requestID).not.toBe(submissionID);
		});

		it("checks the token once, under a key of this request alone", async () => {
			const submissionID = "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f";
			await guarded()(request({ ...SIGNED, submissionID }));
			await guarded()(request({ ...SIGNED, submissionID }));
			expect(siteverifyCalls()).toHaveLength(2);
			const [first, second] = siteverifyCalls().map(([, init]) => JSON.parse(String(init?.body)));
			expect(first.response).toBe(TOKEN);
			// A resubmit's token is never checked under the key an earlier one was.
			expect(first.idempotency_key).toMatch(/^[0-9a-f-]{36}$/);
			expect(second.idempotency_key).not.toBe(first.idempotency_key);
			expect(first.idempotency_key).not.toBe(submissionID);
		});

		it("sends no receipt when no destination took the submission", async () => {
			answers.office = () => new Response("{}", { status: 422 });
			const response = await guarded()(request(SIGNED));
			expect(response.status).toBe(502);
			expect(receiptCalls()).toEqual([]);
		});

		it("answers 200 with receipt false, and reports it, when the receipt fails", async () => {
			answers.receipt = () =>
				new Response(JSON.stringify({ name: "validation_error", message: "Bad to" }), {
					status: 422,
				});
			const response = await guarded()(request(SIGNED));
			expect(response.status).toBe(200);
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(receiptCalls()).toHaveLength(1);
			const sent = await reports();
			expect(sent).toHaveLength(1);
			expect(sent[0]).toContain("Form receipt: the copy to the visitor was not sent");
			expect(sent[0]).toContain('"reason":"receipt"');
			expect(sent[0]).not.toContain("jane@example.com");
		});

		it("gives the receipt one try, cut off at its limit, and still answers 200", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			answers.receipt = (init) =>
				new Promise<Response>((_resolve, reject) => {
					init?.signal?.addEventListener("abort", () =>
						reject(new DOMException("This operation was aborted", "AbortError")),
					);
				});
			const pending = guarded()(request(SIGNED));
			await vi.advanceTimersByTimeAsync(3000);
			const response = await pending;
			vi.useRealTimers();
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(receiptCalls()).toHaveLength(1);
		});

		it("never waits on the receipt past 3000 ms, whatever a site sets", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			answers.receipt = () => new Promise<Response>(() => {});
			let answered = false;
			const pending = guarded({ receipt: { timeoutMs: 10_000 } })(request(SIGNED)).then(
				(response) => {
					answered = true;
					return response;
				},
			);
			await vi.advanceTimersByTimeAsync(2999);
			expect(answered).toBe(false);
			await vi.advanceTimersByTimeAsync(1);
			const response = await pending;
			vi.useRealTimers();
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
		});

		it("sends the receipt from the site's own sender when it names one", async () => {
			await guarded({ receipt: { from: "Front Desk <desk@example.com>" } })(request(SIGNED));
			const receipt = JSON.parse(String(receiptCalls()[0]?.[1]?.body));
			expect(receipt.from).toBe("Front Desk <desk@example.com>");
			expect(receipt).not.toHaveProperty("reply_to");
			// The signature is still the endpoint's display name.
			expect(receipt.text).toContain("Summit Movement Studio");
		});

		it("sends no receipt when the site turned none on, and says so", async () => {
			const response = await createContact({ from: FROM, guard: turnstileGuard() })(
				request(SIGNED),
			);
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(receiptCalls()).toEqual([]);
		});

		it("sends no receipt when the submission holds no email address", async () => {
			const post = guarded({
				fields: [
					{ key: "name", label: "Name", required: true },
					{ key: "email", label: "Email", kind: "email" },
					{ key: "message", label: "Message", required: true },
				],
			});
			const response = await post(request({ ...SIGNED, email: "" }));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(receiptCalls()).toEqual([]);
		});

		it("keeps the office's email free of the unchecked line", async () => {
			await guarded()(request(SIGNED));
			const office = JSON.parse(String(officeCalls()[0]?.[1]?.body));
			expect(office.text).not.toContain("not checked for spam");
			expect(office.html).not.toContain("not checked for spam");
		});
	});

	describe("a check that fails", () => {
		it("refuses with 403, reaching no destination and sending no receipt", async () => {
			answers.siteverify = () =>
				new Response('{"success":false,"error-codes":["invalid-input-response"]}', {
					status: 200,
				});
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(request(SIGNED));
			expect(response.status).toBe(403);
			await expect(response.json()).resolves.toEqual({
				ok: false,
				code: "guard",
				error: "We could not confirm this came from a person. Please call us instead.",
			});
			expect(calls(RESEND)).toEqual([]);
			expect(lead.send).not.toHaveBeenCalled();
			expect(await reports()).toEqual([]);
		});
	});

	describe("a submission with no token", () => {
		it.each([
			["an empty token", { ...VALID, turnstile: "" }],
			["no token key at all", VALID],
		])(
			"refuses %s with 403 once the secret is set, calling no Cloudflare and reaching no destination",
			async (_name, body) => {
				const lead = crm();
				const response = await guarded({ destinations: [lead] })(request(body));
				expect(response.status).toBe(403);
				await expect(response.json()).resolves.toEqual({
					ok: false,
					code: "guard",
					error: "We could not confirm this came from a person. Please call us instead.",
				});
				expect(siteverifyCalls()).toEqual([]);
				expect(calls(RESEND)).toEqual([]);
				expect(lead.send).not.toHaveBeenCalled();
			},
		);

		it("files no report for an empty token, even on production", async () => {
			// The form never sends one empty; a bot that does would bury every
			// other report.
			vi.stubEnv("VERCEL_ENV", "production");
			const response = await guarded()(request({ ...VALID, turnstile: "" }));
			expect(response.status).toBe(403);
			expect(await reports()).toEqual([]);
		});

		it("reports a body with no token key at all on production, since its form may run no check", async () => {
			vi.stubEnv("VERCEL_ENV", "production");
			const response = await guarded()(request(VALID));
			expect(response.status).toBe(403);
			const sent = await reports();
			expect(sent).toHaveLength(1);
			expect(sent[0]).toContain(
				"the endpoint names a guard and the submission carried no token key, so it was refused and the form may be running no check",
			);
			expect(sent[0]).toContain('"reason":"guard-no-token-key"');
			for (const value of [VALID.name, VALID.email, VALID.message]) {
				expect(sent[0]).not.toContain(value);
			}
		});

		it("says nothing of a body with no token key off production", async () => {
			vi.stubEnv("VERCEL_ENV", "preview");
			expect((await guarded()(request(VALID))).status).toBe(403);
			expect(await reports()).toEqual([]);
		});

		it("delivers it unchecked while the secret is unset, as a guard not set up yet", async () => {
			vi.stubEnv("TURNSTILE_SECRET_KEY", "");
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(
				request({ ...VALID, turnstile: "" }),
			);
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(lead.send.mock.calls[0]?.[0].checked).toBe(false);
		});
	});

	describe("a check that cannot answer", () => {
		it.each([
			[
				"Cloudflare could not read the request",
				SIGNED,
				() => new Response('{"success":false,"error-codes":["bad-request"]}'),
			],
			[
				"Cloudflare's own fault",
				SIGNED,
				() => new Response('{"success":false,"error-codes":["internal-error"]}'),
			],
			["Cloudflare unreachable", SIGNED, () => Promise.reject(new TypeError("fetch failed"))],
		])("delivers, sends no receipt, and reports when %s", async (_name, body, siteverify) => {
			answers.siteverify = siteverify;
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(request(body));
			expect(response.status).toBe(200);
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(officeCalls()).toHaveLength(1);
			expect(receiptCalls()).toEqual([]);
			expect(lead.send.mock.calls[0]?.[0].checked).toBe(false);
			const sent = await reports();
			expect(sent).toHaveLength(1);
			expect(sent[0]).toContain(
				"Form guard: turnstile could not answer, and the submission was let through",
			);
			const event = JSON.parse(sent[0]?.split("\n")[2] ?? "{}");
			expect(event.tags).toMatchObject({
				route: "contact",
				guard: "turnstile",
				reason: "guard-unanswered",
			});
			expect(sent[0]).not.toContain(TOKEN);
			expect(sent[0]).not.toContain("1x0000000000000000000000000000000AA");
			for (const value of [VALID.name, VALID.email, VALID.message]) {
				expect(sent[0]).not.toContain(value);
			}
		});

		it("says so in the office's email, in both bodies", async () => {
			answers.siteverify = () =>
				new Response('{"success":false,"error-codes":["internal-error"]}', { status: 200 });
			await guarded()(request(SIGNED));
			const office = JSON.parse(String(officeCalls()[0]?.[1]?.body));
			expect(office.text.endsWith("This one was not checked for spam.")).toBe(true);
			expect(office.html).toContain("This one was not checked for spam.");
		});

		it("takes a guard that throws as one that could not answer", async () => {
			const post = createContact({
				from: FROM,
				guard: {
					name: "custom",
					tokenKey: "proof",
					check: async () => {
						throw new Error("broken");
					},
				},
				receipt: {},
			});
			const response = await post(request({ ...VALID, proof: "x" }));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			const sent = await reports();
			expect(sent).toHaveLength(1);
			expect(sent[0]).toContain("Form guard: custom could not answer");
		});

		it("reports an unset secret on production alone, and delivers either way", async () => {
			vi.stubEnv("TURNSTILE_SECRET_KEY", "");
			vi.stubEnv("VERCEL_ENV", "preview");
			expect((await guarded()(request(SIGNED))).status).toBe(200);
			expect(await reports()).toEqual([]);
			vi.stubEnv("VERCEL_ENV", "production");
			expect((await guarded()(request(SIGNED))).status).toBe(200);
			const sent = await reports();
			expect(sent).toHaveLength(1);
			expect(sent[0]).toContain("TURNSTILE_SECRET_KEY unset");
			expect(siteverifyCalls()).toEqual([]);
			expect(receiptCalls()).toEqual([]);
		});
	});

	describe("the endpoint's bound on the guard", () => {
		/** A guard whose check never answers, saying it takes `timeoutMs`. */
		function stuck(timeoutMs?: number) {
			const check = vi.fn(() => new Promise<never>(() => {}));
			return { name: "custom", tokenKey: "proof", timeoutMs, check };
		}

		it.each([
			["the time the guard names and half a second", 1000, 1500],
			["3500 ms for a guard that names none", undefined, 3500],
			["3500 ms for a guard that names more, the ceiling", 10_000, 3500],
		])(
			"cuts off a check that never answers at %s, delivering unchecked and reporting",
			async (_name, timeoutMs, bound) => {
				vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
				const guard = stuck(timeoutMs);
				const lead = crm();
				let answered = false;
				const pending = createContact({ from: FROM, guard, receipt: {}, destinations: [lead] })(
					request({ ...VALID, proof: "x" }),
				).then((response) => {
					answered = true;
					return response;
				});
				await vi.advanceTimersByTimeAsync(bound - 1);
				expect(answered).toBe(false);
				expect(lead.send).not.toHaveBeenCalled();
				await vi.advanceTimersByTimeAsync(1);
				const response = await pending;
				vi.useRealTimers();
				await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
				expect(guard.check).toHaveBeenCalledOnce();
				expect(lead.send.mock.calls[0]?.[0].checked).toBe(false);
				expect(receiptCalls()).toEqual([]);
				const sent = await reports();
				expect(sent).toHaveLength(1);
				expect(sent[0]).toContain(`custom sent no verdict within ${bound} ms`);
				expect(sent[0]).toContain('"reason":"guard-unanswered"');
			},
		);

		it("hands the guard a signal it aborts at the cutoff", async () => {
			vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
			let signal: AbortSignal | undefined;
			const guard = {
				name: "custom",
				tokenKey: "proof",
				timeoutMs: 1000,
				check: (_token: string, context: { signal: AbortSignal }) => {
					signal = context.signal;
					return new Promise<never>(() => {});
				},
			};
			const pending = createContact({ from: FROM, guard })(request({ ...VALID, proof: "x" }));
			await vi.advanceTimersByTimeAsync(1499);
			expect(signal?.aborted).toBe(false);
			await vi.advanceTimersByTimeAsync(1);
			await pending;
			vi.useRealTimers();
			expect(signal?.aborted).toBe(true);
		});

		it("holds Turnstile to its own limit and half a second", () => {
			expect(turnstileGuard().timeoutMs).toBe(3000);
			expect(turnstileGuard({ timeoutMs: 1200 }).timeoutMs).toBe(1200);
		});
	});

	describe("fields before the check", () => {
		it("refuses a field with 400 without calling Cloudflare, so no token is spent", async () => {
			const response = await guarded()(request({ ...SIGNED, email: "not-an-email" }));
			expect(response.status).toBe(400);
			expect(siteverifyCalls()).toEqual([]);
			expect(calls(RESEND)).toEqual([]);
		});

		it("never asks a site's own guard about a submission it refuses", async () => {
			const check = vi.fn(async () => ({ status: "passed" }) as const);
			const post = createContact({
				from: FROM,
				guard: { name: "custom", tokenKey: "proof", check },
			});
			const response = await post(request({ ...VALID, message: "", proof: "x" }));
			expect(response.status).toBe(400);
			expect(check).not.toHaveBeenCalled();
		});
	});

	describe("before and around the check", () => {
		it("delivers a filled trap the guard passed like any other submission, receipt and all", async () => {
			// A browser's autofill fills the hidden field for a real person.
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(
				request({ ...SIGNED, company: "Example Company" }),
			);
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: true });
			expect(siteverifyCalls()).toHaveLength(1);
			expect(officeCalls()).toHaveLength(1);
			expect(receiptCalls()).toHaveLength(1);
			expect(lead.send).toHaveBeenCalledOnce();
			expect(lead.send.mock.calls[0]?.[0].checked).toBe(true);
		});

		it("drops a filled trap the guard could not vouch for behind the quiet success", async () => {
			answers.siteverify = () =>
				new Response('{"success":false,"error-codes":["internal-error"]}', { status: 200 });
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(
				request({ ...SIGNED, company: "Example Company" }),
			);
			// The answer a real send with the same token would usually get.
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: true });
			expect(siteverifyCalls()).toHaveLength(1);
			expect(officeCalls()).toEqual([]);
			expect(lead.send).not.toHaveBeenCalled();
		});

		it("refuses a filled trap with a bad token with 403, as any bad token", async () => {
			answers.siteverify = () =>
				new Response('{"success":false,"error-codes":["invalid-input-response"]}', {
					status: 200,
				});
			const response = await guarded()(request({ ...SIGNED, company: "Example Company" }));
			expect(response.status).toBe(403);
			expect(officeCalls()).toEqual([]);
		});

		it.each([
			["no token key", VALID],
			["an empty token", { ...VALID, turnstile: "" }],
		])(
			"drops a filled trap with %s before Cloudflare is called, answering success though the same post with the trap empty is refused",
			async (_name, body) => {
				const caught = await guarded()(request({ ...body, company: "Totally Real LLC" }));
				await expect(caught.json()).resolves.toEqual({ ok: true, receipt: false });
				expect(siteverifyCalls()).toEqual([]);
				expect(calls(RESEND)).toEqual([]);
				const real = await guarded()(request(body));
				expect(real.status).toBe(403);
			},
		);

		it("drops a filled trap with no guard at all, as it always did", async () => {
			const lead = crm();
			const caught = await createContact({ from: FROM, destinations: [lead] })(
				request({ ...VALID, company: "Totally Real LLC" }),
			);
			await expect(caught.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(calls(RESEND)).toEqual([]);
			expect(lead.send).not.toHaveBeenCalled();
		});

		it("answers a dropped trap as a real send without a receipt where the endpoint sends none", async () => {
			answers.siteverify = () => new Response("{}", { status: 500 });
			const post = createContact({ from: FROM, guard: turnstileGuard() });
			const caught = await post(request({ ...SIGNED, company: "Totally Real LLC" }));
			const real = await post(request(SIGNED));
			expect(await caught.text()).toBe(await real.text());
		});

		it("refuses an endpoint that cannot deliver with 500 before calling Cloudflare", async () => {
			vi.stubEnv("RESEND_API_KEY", "");
			const response = await guarded()(request(SIGNED));
			expect(response.status).toBe(500);
			expect(siteverifyCalls()).toEqual([]);
		});

		it("passes a canary with no token, never calling Cloudflare, and sends it no receipt", async () => {
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
			const lead = crm();
			const response = await guarded({ destinations: [lead] })(
				request({ ...VALID, canary: "canary-secret" }),
			);
			expect(response.status).toBe(200);
			await expect(response.json()).resolves.toEqual({
				ok: true,
				id: "re_office",
				to: "inbox@example.com, front@example.com",
			});
			expect(siteverifyCalls()).toEqual([]);
			expect(receiptCalls()).toEqual([]);
			expect(lead.send).not.toHaveBeenCalled();
			expect(await reports()).toEqual([]);
		});

		it("hands a canary's office email no checked mark and no unchecked line", async () => {
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
			await guarded()(request({ ...SIGNED, canary: "canary-secret" }));
			expect(JSON.parse(String(officeCalls()[0]?.[1]?.body)).text).not.toContain("not checked");
		});

		it("leaves checked unset on a submission to an endpoint with no guard", async () => {
			const lead = crm();
			await createContact({ from: FROM, destinations: [lead] })(request(VALID));
			expect(lead.send.mock.calls[0]?.[0]).not.toHaveProperty("checked");
		});
	});

	describe("the submission's log", () => {
		/** The logs sent, once every send in flight has started. */
		async function logs() {
			await new Promise((resolve) => setTimeout(resolve, 0));
			return logsIn(calls(INGEST) as [unknown, RequestInit | undefined][], INGEST);
		}

		/** The one log sent, checked for privacy: no field of the submission and no inbox. */
		async function onlyLog() {
			const sent = await logs();
			expect(sent).toHaveLength(1);
			const written = JSON.stringify(sent[0]);
			for (const value of [
				VALID.name,
				"Jane",
				VALID.email,
				VALID.topic,
				VALID.message,
				TOKEN,
				"inbox@example.com",
				"front@example.com",
				"Example Company",
			]) {
				expect(written).not.toContain(value);
			}
			return sent[0] as SentLog;
		}

		it("writes one log for a delivered submission, after the answer, with what became of it", async () => {
			vi.stubEnv("VERCEL_GIT_COMMIT_SHA", "abc123");
			vi.stubEnv("VERCEL_ENV", "production");
			const response = await guarded({ destinations: [crm()] })(
				request({ ...SIGNED, submissionID: "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f" }),
			);
			expect(response.status).toBe(200);
			const log = await onlyLog();
			expect(log.body).toBe("Form submission: contact delivered");
			expect(log.level).toBe("info");
			expect(log.trace_id).toMatch(/^[0-9a-f]{32}$/);
			expect(attributesOf(log)).toMatchObject({
				route: "contact",
				submissionID: "0b6f3c1e-7d2a-4c5b-9e8f-1a2b3c4d5e6f",
				outcome: "delivered",
				trap: "empty",
				guard: "passed",
				receipt: true,
				status: 200,
				"destination.email.result": "delivered",
				"destination.crm.result": "delivered",
				"sentry.release": "abc123",
				"sentry.environment": "production",
			});
			expect(log.attributes["destination.email.ms"]?.type).toBe("integer");
			expect(log.attributes["destination.crm.ms"]?.type).toBe("integer");
			expect(log.attributes.durationMs?.type).toBe("integer");
		});

		it("logs a dropped trap at warn, the trap filled", async () => {
			await guarded()(request({ ...VALID, company: "Example Company" }));
			const log = await onlyLog();
			expect(log.body).toBe("Form submission: contact dropped as spam");
			expect(log.level).toBe("warn");
			expect(attributesOf(log)).toMatchObject({
				outcome: "spam",
				trap: "filled",
				guard: "off",
				receipt: false,
				status: 200,
			});
			expect(Object.keys(log.attributes).some((name) => name.startsWith("destination."))).toBe(
				false,
			);
		});

		it("logs a filled trap the guard passed as delivered, the trap filled", async () => {
			await guarded()(request({ ...SIGNED, company: "Example Company" }));
			expect(attributesOf(await onlyLog())).toMatchObject({
				outcome: "delivered",
				trap: "filled",
				guard: "passed",
			});
		});

		it("logs a guard's refusal and a refused field at info", async () => {
			answers.siteverify = () =>
				new Response('{"success":false,"error-codes":["invalid-input-response"]}', {
					status: 200,
				});
			await guarded()(request(SIGNED));
			const refusedLog = await onlyLog();
			expect(refusedLog.body).toBe("Form submission: contact refused by the guard");
			expect(refusedLog.level).toBe("info");
			expect(attributesOf(refusedLog)).toMatchObject({
				outcome: "refused",
				guard: "refused",
				status: 403,
			});
			vi.mocked(fetch).mockClear();
			await guarded()(request({ ...SIGNED, email: "not-an-email" }));
			const invalid = await onlyLog();
			expect(invalid.body).toBe("Form submission: contact invalid");
			expect(attributesOf(invalid)).toMatchObject({
				outcome: "invalid",
				guard: "off",
				status: 400,
			});
		});

		it("logs a submission refused for no token as refused by the guard", async () => {
			await guarded()(request({ ...VALID, turnstile: "" }));
			const log = await onlyLog();
			expect(log.body).toBe("Form submission: contact refused by the guard");
			expect(attributesOf(log)).toMatchObject({
				outcome: "refused",
				guard: "refused",
				trap: "empty",
				status: 403,
			});
		});

		it("logs a failure at error, naming each destination's result", async () => {
			answers.office = () => new Response('{"name":"validation_error"}', { status: 422 });
			const response = await guarded({ retryWaitMs: 1 })(request(SIGNED));
			expect(response.status).toBe(502);
			const log = await onlyLog();
			expect(log.body).toBe("Form submission: contact failed");
			expect(log.level).toBe("error");
			expect(attributesOf(log)).toMatchObject({
				outcome: "failed",
				status: 502,
				"destination.email.result": "refused",
			});
		});

		it("logs a canary as a canary, with no guard asked", async () => {
			vi.stubEnv("CONTACT_CANARY_TOKEN", "canary-secret");
			vi.stubEnv("CONTACT_CANARY_TO", "monitor@example.com");
			await guarded()(request({ ...VALID, canary: "canary-secret" }));
			const log = (await logs())[0] as SentLog;
			expect(log.body).toBe("Form submission: contact canary");
			expect(attributesOf(log)).toMatchObject({ outcome: "canary", guard: "off", status: 200 });
		});

		it("writes no log for a body it cannot read, and none with no DSN", async () => {
			await guarded()(request("{nope"));
			await guarded()(request("[]"));
			expect(await logs()).toEqual([]);
			vi.stubEnv("VITE_SENTRY_DSN", "");
			await guarded()(request(SIGNED));
			expect(calls(INGEST)).toEqual([]);
		});

		it("answers the same when the log cannot be sent", async () => {
			const fetched = vi.mocked(fetch).getMockImplementation();
			vi.mocked(fetch).mockImplementation(async (input, init) => {
				if (String(input).startsWith(INGEST)) throw new TypeError("ingest down");
				return fetched ? fetched(input, init) : new Response("{}");
			});
			const response = await guarded()(request(SIGNED));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: true });
		});
	});

	describe("a form with the check and a function without it", () => {
		it("reports a token sent to an endpoint that names no guard, on production, and delivers", async () => {
			vi.stubEnv("VERCEL_ENV", "production");
			const lead = crm();
			const response = await createContact({ from: FROM, destinations: [lead] })(request(SIGNED));
			await expect(response.json()).resolves.toEqual({ ok: true, receipt: false });
			expect(lead.send).toHaveBeenCalledOnce();
			expect(siteverifyCalls()).toEqual([]);
			const sent = await reports();
			expect(sent).toHaveLength(1);
			expect(sent[0]).toContain(
				"Contact form sends a spam check token and the endpoint names no guard, so nothing is checked",
			);
			expect(sent[0]).not.toContain(TOKEN);
		});

		it("says nothing of an empty token, of a guarded endpoint, or off production", async () => {
			vi.stubEnv("VERCEL_ENV", "production");
			await createContact({ from: FROM })(request({ ...VALID, turnstile: "" }));
			await guarded()(request(SIGNED));
			vi.stubEnv("VERCEL_ENV", "preview");
			await createContact({ from: FROM })(request(SIGNED));
			expect(await reports()).toEqual([]);
		});
	});

	describe("a site's settings", () => {
		it("throws at load for a receipt with no guard", () => {
			expect(() => createContact({ from: FROM, receipt: {} })).toThrow(
				"a receipt is only ever sent behind a guard",
			);
		});

		it("throws at load for a field under the guard's token key", () => {
			const guard = { ...turnstileGuard(), tokenKey: "proof" };
			expect(() =>
				createContact({
					from: FROM,
					guard,
					fields: [...PLAIN_FIELDS, { key: "proof", label: "Proof" }],
				}),
			).toThrow(`"proof" is the key the guard's token arrives under`);
			expect(() =>
				createContact({
					from: FROM,
					guard: turnstileGuard(),
					fields: [...PLAIN_FIELDS, { key: "turnstile", label: "Token" }],
				}),
			).toThrow('"turnstile" is a key the endpoint reads for itself');
		});
	});
});

describe("the visitor's address in a report", () => {
	const DSN = "https://abc@o1.ingest.us.sentry.io/1";
	const INGEST = "https://o1.ingest.us.sentry.io/api/1/envelope/";

	beforeEach(() => {
		vi.stubEnv("RESEND_API_KEY", "re_test_key");
		vi.stubEnv("SENTRY_DSN", "");
		vi.stubEnv("VITE_SENTRY_DSN", DSN);
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	/** A submission whose guard cannot answer and whose CRM is down, so two reports go out. */
	async function submit(headers: Record<string, string>) {
		const handler = createContact({
			from: FROM,
			retryWaitMs: 1,
			guard: {
				name: "test",
				tokenKey: "turnstile",
				check: async () => ({ status: "unanswered", cause: new Error("the check could not run") }),
			},
			destinations: [{ name: "crm", send: async () => down(new Error("crm answered 503")) }],
		});
		const response = await handler(
			new Request("http://localhost/api/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json", ...headers },
				body: JSON.stringify({ ...VALID, turnstile: "token" }),
			}),
		);
		expect(response.status).toBe(200);
		await new Promise((resolve) => setTimeout(resolve, 0));
		const calls = vi.mocked(fetch).mock.calls as [unknown, RequestInit | undefined][];
		return { reports: reportEventsIn(calls, INGEST), logs: logsIn(calls, INGEST) };
	}

	it("carries the address on the guard's report and the relay's, never on the log", async () => {
		const { reports, logs } = await submit({ "x-forwarded-for": "198.51.100.23, 10.0.0.1" });
		expect(reports.map((event) => (event.tags as Record<string, string>).reason)).toEqual([
			"guard-unanswered",
			"down",
		]);
		for (const event of reports) expect(event.user).toEqual({ ip_address: "198.51.100.23" });
		expect(logs).toHaveLength(1);
		expect(JSON.stringify(logs[0])).not.toContain("198.51.100.23");
	});

	it("sends no user when the request carries no x-forwarded-for", async () => {
		const { reports } = await submit({ "x-real-ip": "198.51.100.23" });
		expect(reports).toHaveLength(2);
		for (const event of reports) expect(event).not.toHaveProperty("user");
	});
});
