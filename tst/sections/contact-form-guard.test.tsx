import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Source } from "../../src/forms/source";
import {
	INTERACTIVE_WAIT_MS,
	TOKEN_WAIT_MS,
	TURNSTILE_SCRIPT_URL,
	type TurnstileAPI,
	type TurnstileRenderOptions,
} from "../../src/lib/turnstile";
import { CATCHER_GLOBAL, type Catcher, type HeldLog } from "../../src/monitoring/catcher";
import { ContactForm, type ContactFormProps } from "../../src/sections/ContactForm";

const BASE: ContactFormProps = {
	endpoint: "/api/contact",
	successMessage: "Thank you.",
	errorMessage: "Sending failed.",
	onLead: vi.fn(),
};

const SOURCE: Source = {
	label: "How did you hear about us?",
	options: ["Google", "A friend", "Instagram"],
};

const GUARD = { siteKey: "1x00000000000000000000BB" };

const change = (label: string | RegExp, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });
const send = () => fireEvent.click(screen.getByRole("button", { name: /Send Message/ }));
const posted = (call = 0) => JSON.parse(String(vi.mocked(fetch).mock.calls[call]?.[1]?.body));

function fillIn() {
	change("Your name", "Robin Ash");
	change("Email", "robin@example.com");
	change("Message", "A round cake");
}

function answering(status: number, body: unknown = {}) {
	vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}

function scripts(): HTMLScriptElement[] {
	return Array.from(document.head.querySelectorAll(`script[src="${TURNSTILE_SCRIPT_URL}"]`));
}

/** A stand in for Turnstile's API, answering each run with the next token. */
function fakeTurnstile() {
	let options: TurnstileRenderOptions | undefined;
	let runs = 0;
	const api = {
		render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
			options = given;
			return "widget-1";
		}),
		execute: vi.fn(() => {
			runs += 1;
			options?.callback(`token-${runs}`);
		}),
		reset: vi.fn(),
		remove: vi.fn(),
	};
	window.turnstile = api as unknown as TurnstileAPI;
	return api;
}

/**
 * A catcher already wired to the SDK, so what the form logs lands in the
 * mock returned, one `HeldLog` a call.
 */
function listening() {
	const report = vi.fn<(entry: HeldLog) => void>();
	(window as unknown as Record<string, Catcher>)[CATCHER_GLOBAL] = {
		q: [],
		max: 20,
		dropped: 0,
		push: vi.fn(),
		onError: vi.fn(),
		onRejection: vi.fn(),
		log: report,
	};
	return report;
}

/** The log the form wrote, as the catcher was handed it. */
const said = (report: ReturnType<typeof listening>, call = 0) =>
	report.mock.calls[call]?.[0] as HeldLog;

/** What the report's cause said, in its own words. */
const causeOf = (entry: HeldLog) => String((entry.error as Error | undefined)?.cause);

/**
 * Every word a report could send: the log's message and fields, and the
 * error's name, message, stack, and attributes with its cause's, none of
 * which `JSON.stringify` shows of an Error.
 */
const wordsOf = (entry: HeldLog) => {
	const error = entry.error as (Error & { attributes?: unknown }) | undefined;
	const cause = error?.cause as Error | undefined;
	return JSON.stringify([
		entry.message,
		entry.fields,
		error?.name,
		error?.message,
		error?.stack,
		error?.attributes,
		cause?.name,
		cause?.message,
		cause?.stack,
		String(cause),
	]);
};

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	delete window.turnstile;
	delete (window as unknown as Record<string, unknown>)[CATCHER_GLOBAL];
	for (const script of scripts()) script.remove();
});

describe("ContactForm with a Source Selector", () => {
	beforeEach(() => answering(200, { ok: true, receipt: false }));

	it("draws the question after the topic and before the message, with an empty first row", () => {
		render(<ContactForm {...BASE} topics={["Orders"]} source={SOURCE} />);
		const select = screen.getByLabelText(/How did you hear about us\?/) as HTMLSelectElement;
		const fields = Array.from(document.querySelectorAll("select, textarea"));
		expect(fields.indexOf(select)).toBeGreaterThan(
			fields.indexOf(screen.getByLabelText("What can we help with?")),
		);
		expect(fields.indexOf(select)).toBeLessThan(fields.indexOf(screen.getByLabelText("Message")));
		expect(Array.from(select.options).map((option) => option.text)).toEqual([
			"Choose one",
			"Google",
			"A friend",
			"Instagram",
		]);
		expect(screen.getByText("(optional)")).toBeInTheDocument();
	});

	it("posts the chosen answer as source", async () => {
		render(<ContactForm {...BASE} source={SOURCE} />);
		fillIn();
		change(/How did you hear about us\?/, "A friend");
		send();
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(posted().source).toBe("A friend");
	});

	it("posts an empty source when none was chosen, and no source key without the prop", async () => {
		const { unmount } = render(<ContactForm {...BASE} source={SOURCE} />);
		fillIn();
		send();
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(posted().source).toBe("");
		unmount();
		render(<ContactForm {...BASE} />);
		fillIn();
		send();
		await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
		expect(posted(1)).not.toHaveProperty("source");
	});

	it("refuses a required question left unanswered, in the site's words, and sends nothing", () => {
		render(
			<ContactForm
				{...BASE}
				source={{ ...SOURCE, required: true }}
				errorText={{ source: "Tell us how you found us." }}
			/>,
		);
		fillIn();
		send();
		const select = screen.getByLabelText("How did you hear about us?");
		expect(fetch).not.toHaveBeenCalled();
		expect(select).toHaveAttribute("aria-invalid", "true");
		expect(select).toHaveAccessibleDescription("Tell us how you found us.");
		expect(select).toHaveFocus();
		expect(screen.queryByText("(optional)")).toBeNull();
	});

	it("says a required question needs an answer in neutral words by default", () => {
		render(<ContactForm {...BASE} source={{ ...SOURCE, required: true }} />);
		fillIn();
		send();
		expect(screen.getByText("Please choose an answer.")).toBeInTheDocument();
	});

	it("clears the answer once the message is sent", async () => {
		render(<ContactForm {...BASE} source={SOURCE} />);
		fillIn();
		change(/How did you hear about us\?/, "Google");
		send();
		await screen.findByText("Thank you.");
		expect(screen.getByLabelText(/How did you hear about us\?/)).toHaveValue("");
	});
});

describe("ContactForm with the guard", () => {
	beforeEach(() => answering(200, { ok: true, receipt: false }));

	it("loads nothing at render, and the script on the first focus inside the form", () => {
		render(<ContactForm {...BASE} guard={GUARD} />);
		expect(scripts()).toHaveLength(0);
		fireEvent.focus(screen.getByLabelText("Your name"));
		expect(scripts()).toHaveLength(1);
	});

	it("does nothing with the mail handoff alone: no script, no widget, no wait", () => {
		const { container } = render(
			<ContactForm successMessage="Thank you." toEmail="hello@example.com" guard={GUARD} />,
		);
		fireEvent.focus(screen.getByLabelText("Your name"));
		expect(scripts()).toHaveLength(0);
		expect(container.querySelector(".contact-guard")).toBeNull();
		fillIn();
		send();
		expect(scripts()).toHaveLength(0);
		expect(screen.getByText("Thank you.")).toBeInTheDocument();
	});

	it("loads nothing on focus without a guard", () => {
		render(<ContactForm {...BASE} />);
		fireEvent.focus(screen.getByLabelText("Your name"));
		expect(scripts()).toHaveLength(0);
	});

	it("counts the lead of a trap autofill filled when a token went with it, the guard's to judge", async () => {
		fakeTurnstile();
		const onLead = vi.fn();
		render(<ContactForm {...BASE} onLead={onLead} guard={GUARD} />);
		fillIn();
		change("Leave this empty", "Example Company");
		send();
		await screen.findByText("Thank you.");
		expect(posted()).toMatchObject({ company: "Example Company", turnstile: "token-1" });
		expect(onLead).toHaveBeenCalledOnce();
	});

	it("skips the lead of a filled trap sent with no token, which the endpoint drops", async () => {
		const onLead = vi.fn();
		render(<ContactForm {...BASE} onLead={onLead} />);
		fillIn();
		change("Leave this empty", "Example Company");
		send();
		await screen.findByText("Thank you.");
		expect(posted().company).toBe("Example Company");
		expect(onLead).not.toHaveBeenCalled();
	});

	it("posts the challenge's token as turnstile, and spends it after every submit", async () => {
		const api = fakeTurnstile();
		render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await screen.findByText("Thank you.");
		expect(posted().turnstile).toBe("token-1");
		expect(api.render.mock.calls[0]?.[1]).toMatchObject({
			sitekey: GUARD.siteKey,
			execution: "execute",
			appearance: "interaction-only",
		});
		await waitFor(() => expect(api.reset).toHaveBeenCalledWith("widget-1"));
	});

	it("hands the widget the theme the site sets beside its key, and auto when it sets none", async () => {
		const api = fakeTurnstile();
		const { unmount } = render(<ContactForm {...BASE} guard={{ ...GUARD, theme: "light" }} />);
		fillIn();
		send();
		await screen.findByText("Thank you.");
		expect(api.render.mock.calls[0]?.[1].theme).toBe("light");
		unmount();
		render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await waitFor(() => expect(api.render).toHaveBeenCalledTimes(2));
		expect(api.render.mock.calls[1]?.[1].theme).toBe("auto");
	});

	it("gets a token promptly on a send after the thanks, from a widget in the new form", async () => {
		// Like the real one, a widget answers only while its container is on the page.
		const containers: HTMLElement[] = [];
		const callbacks: TurnstileRenderOptions[] = [];
		const api = {
			render: vi.fn((container: HTMLElement, options: TurnstileRenderOptions) => {
				containers.push(container);
				callbacks.push(options);
				return `widget-${containers.length}`;
			}),
			execute: vi.fn((id: string) => {
				const at = Number(id.split("-")[1]) - 1;
				if (containers[at]?.isConnected) callbacks[at]?.callback(`token-${at + 1}`);
			}),
			reset: vi.fn(),
			remove: vi.fn(),
		};
		window.turnstile = api as unknown as TurnstileAPI;
		render(<ContactForm {...BASE} guard={GUARD} thanks={{ title: "Sent" }} />);
		fillIn();
		send();
		await screen.findByRole("button", { name: "Send another message" });
		expect(posted().turnstile).toBe("token-1");

		fireEvent.click(screen.getByRole("button", { name: "Send another message" }));
		fillIn();
		send();
		// Well inside the twenty seconds a stranded widget would cost.
		await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2), { timeout: 1000 });
		expect(posted(1).turnstile).toBe("token-2");
		expect(api.render).toHaveBeenCalledTimes(2);
		// The second widget went into the new form's own container; token-2
		// arriving at all says that container was on the page when it ran.
		expect(containers[1]).not.toBe(containers[0]);
		await waitFor(() => expect(api.remove).toHaveBeenCalledWith("widget-1"));
	});

	it("posts no turnstile key without a guard", async () => {
		render(<ContactForm {...BASE} />);
		fillIn();
		send();
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(posted()).not.toHaveProperty("turnstile");
	});

	it("posts nothing when the script fails to load, and reports it once as no answer", async () => {
		const report = listening();
		const onError = vi.fn();
		render(<ContactForm {...BASE} onError={onError} guard={GUARD} />);
		fillIn();
		send();
		await waitFor(() => expect(scripts()).toHaveLength(1));
		scripts()[0]?.dispatchEvent(new Event("error"));
		await screen.findByText(BLOCKED);
		expect(fetch).not.toHaveBeenCalled();
		expect(onError).toHaveBeenCalledWith(undefined, { blocked: true });
		expect(report).toHaveBeenCalledOnce();
		const entry = said(report);
		expect(entry.level).toBe("error");
		expect(entry.message).toBe("The contact form did not send");
		expect(entry.fields).toEqual({ form: "contact", reason: "script-failed" });
		expect(entry.error?.name).toBe("SpamCheckUnanswered");
		expect(entry.error?.message).toBe("The contact form did not send");
		expect(causeOf(entry)).toContain("The Turnstile script did not load");
		expect(wordsOf(entry)).not.toContain("robin@example.com");
	});

	it("posts nothing when no token arrives within twenty seconds", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const report = listening();
		const api = fakeTurnstile();
		api.execute.mockImplementation(() => {});
		render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS - 1);
		expect(report).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);
		vi.useRealTimers();
		await screen.findByText(BLOCKED);
		expect(fetch).not.toHaveBeenCalled();
		expect(report).toHaveBeenCalledOnce();
		expect(said(report).fields).toEqual({ form: "contact", reason: "no-token" });
		expect(causeOf(said(report))).toContain("no token within");
	});

	it("reports nothing, and posts nothing, for a send left waiting when the visitor leaves the page", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const report = listening();
		const api = fakeTurnstile();
		api.execute.mockImplementation(() => {});
		const { unmount } = render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await vi.advanceTimersByTimeAsync(0);
		expect(api.execute).toHaveBeenCalledOnce();
		unmount();
		await vi.advanceTimersByTimeAsync(INTERACTIVE_WAIT_MS * 2);
		expect(report).not.toHaveBeenCalled();
		expect(fetch).not.toHaveBeenCalled();
	});
});

describe("ContactForm when Cloudflare asks the visitor to act", () => {
	beforeEach(() => answering(200, { ok: true, receipt: false }));

	/** A widget that asks the visitor to act at every run, and answers only when the test says. */
	function asking() {
		const api = fakeTurnstile();
		api.execute.mockImplementation(() => {
			api.render.mock.calls[0]?.[1]["before-interactive-callback"]();
		});
		const options = () => api.render.mock.calls[0]?.[1] as TurnstileRenderOptions;
		return { api, options };
	}

	it("stops the twenty second clock, makes room for the checkbox, and sends once the visitor answers", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const report = listening();
		const { options } = asking();
		const { container } = render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await act(() => vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS * 3));
		expect(fetch).not.toHaveBeenCalled();
		expect(report).not.toHaveBeenCalled();
		expect(screen.getByRole("button", { name: /Sending/ })).toBeInTheDocument();
		expect(container.querySelector(".contact-guard")).toHaveClass("is-asking");
		options()["after-interactive-callback"]();
		options().callback("token-clicked");
		vi.useRealTimers();
		await screen.findByText("Thank you.");
		expect(posted().turnstile).toBe("token-clicked");
		expect(container.querySelector(".contact-guard")).not.toHaveClass("is-asking");
	});

	it("gives up at the ceiling, posting nothing, reported as no answer", async () => {
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		const report = listening();
		asking();
		const { container } = render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await vi.advanceTimersByTimeAsync(INTERACTIVE_WAIT_MS - 1);
		expect(report).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);
		vi.useRealTimers();
		await screen.findByText(BLOCKED);
		expect(fetch).not.toHaveBeenCalled();
		expect(said(report).error?.name).toBe("SpamCheckUnanswered");
		expect(said(report).fields).toEqual({ form: "contact", reason: "visitor-timeout" });
		expect(causeOf(said(report))).toContain("did not answer");
		expect(container.querySelector(".contact-guard")).not.toHaveClass("is-asking");
	});

	it.each([
		["Turnstile's own timeout", "timeout-callback", "did not answer", "visitor-timeout"],
		["a token that expired", "expired-callback", "expired", "token-expired"],
	] as const)(
		"posts nothing on %s, reported as no answer",
		async (_name, callback, words, reason) => {
			const report = listening();
			const { options } = asking();
			render(<ContactForm {...BASE} guard={GUARD} />);
			fillIn();
			send();
			await waitFor(() => expect(options()).toBeDefined());
			await waitFor(() => expect(screen.getByRole("button", { name: /Sending/ })).toBeVisible());
			options()[callback]();
			await screen.findByText(BLOCKED);
			expect(fetch).not.toHaveBeenCalled();
			expect(report).toHaveBeenCalledOnce();
			expect(said(report).error?.name).toBe("SpamCheckUnanswered");
			expect(said(report).fields).toEqual({ form: "contact", reason });
			expect(causeOf(said(report))).toContain(words);
		},
	);
});

/** A stand in whose widgets fail or pass the challenge as the test says, one answer per widget. */
function widgets(answers: ((options: TurnstileRenderOptions) => void)[]) {
	const rendered: TurnstileRenderOptions[] = [];
	const api = {
		render: vi.fn((_container: HTMLElement, given: TurnstileRenderOptions) => {
			rendered.push(given);
			return `widget-${rendered.length}`;
		}),
		execute: vi.fn((id: string) => {
			const at = Number(id.split("-")[1]) - 1;
			const options = rendered[at];
			if (options) answers[at]?.(options);
		}),
		reset: vi.fn(),
		remove: vi.fn(),
		rendered,
	};
	window.turnstile = api as unknown as TurnstileAPI;
	return api;
}

const failChallenge = (options: TurnstileRenderOptions) => options["error-callback"]("600010");
const passChallenge = (options: TurnstileRenderOptions) => options.callback("token-ok");
const BLOCKED = "We could not send this from your browser. Please call us instead.";

describe("ContactForm on a challenge Cloudflare failed", () => {
	beforeEach(() => answering(200, { ok: true, receipt: false }));

	it("posts nothing, shows the blocked message, counts no lead, and reports it once in its own words", async () => {
		const report = listening();
		widgets([failChallenge]);
		const onLead = vi.fn();
		const onError = vi.fn();
		render(<ContactForm {...BASE} onLead={onLead} onError={onError} guard={GUARD} />);
		fillIn();
		send();
		await screen.findByText(BLOCKED);
		expect(fetch).not.toHaveBeenCalled();
		expect(screen.queryByText("Sending failed.")).toBeNull();
		expect(onLead).not.toHaveBeenCalled();
		expect(onError).toHaveBeenCalledWith(undefined, { blocked: true });
		expect(report).toHaveBeenCalledOnce();
		const entry = said(report);
		expect(entry.level).toBe("error");
		expect(entry.message).toBe("The contact form did not send");
		expect(entry.fields).toEqual({
			form: "contact",
			reason: "challenge-failed",
			turnstileCode: "600010",
		});
		expect(entry.error?.name).toBe("SpamCheckRefusal");
		expect(causeOf(entry)).toContain("The Turnstile challenge failed (600010)");
		expect(wordsOf(entry)).not.toContain("robin@example.com");
	});

	it("stays usable, so a second press runs a fresh widget and sends", async () => {
		listening();
		const api = widgets([failChallenge, passChallenge]);
		render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await screen.findByText(BLOCKED);
		expect(screen.getByRole("button", { name: /Send Message/ })).not.toBeDisabled();
		send();
		await screen.findByText("Thank you.");
		expect(fetch).toHaveBeenCalledOnce();
		expect(posted().turnstile).toBe("token-ok");
		expect(api.render).toHaveBeenCalledTimes(2);
		expect(screen.queryByText(BLOCKED)).toBeNull();
	});

	it("posts nothing on a challenge failed before the submit", async () => {
		const report = listening();
		const api = widgets([]);
		render(<ContactForm {...BASE} guard={GUARD} />);
		fireEvent.focus(screen.getByLabelText("Your name"));
		await waitFor(() => expect(api.render).toHaveBeenCalledOnce());
		api.rendered[0]?.["error-callback"]("600010");
		fillIn();
		send();
		await screen.findByText(BLOCKED);
		expect(fetch).not.toHaveBeenCalled();
		expect(api.execute).not.toHaveBeenCalled();
		expect(report).toHaveBeenCalledOnce();
		expect(said(report).error?.name).toBe("SpamCheckRefusal");
		expect(said(report).fields).toEqual({
			form: "contact",
			reason: "challenge-failed",
			turnstileCode: "600010",
		});
	});

	it.each([
		[
			"a code outside the failed family",
			(o: TurnstileRenderOptions) => o["error-callback"]("110200"),
			"(110200)",
			{ reason: "widget-error", turnstileCode: "110200" },
		],
		[
			"a site key Cloudflare refuses",
			(o: TurnstileRenderOptions) => o["error-callback"]("400020"),
			"(400020)",
			{ reason: "widget-error", turnstileCode: "400020" },
		],
		[
			"a browser that cannot run it",
			(o: TurnstileRenderOptions) => o["unsupported-callback"](),
			"cannot run",
			{ reason: "unsupported" },
		],
	])(
		"posts nothing on %s, reported as no answer under its own name",
		async (_name, answer, words, why) => {
			const report = listening();
			widgets([answer]);
			const onLead = vi.fn();
			const onError = vi.fn();
			render(<ContactForm {...BASE} onLead={onLead} onError={onError} guard={GUARD} />);
			fillIn();
			send();
			await screen.findByText(BLOCKED);
			expect(fetch).not.toHaveBeenCalled();
			expect(onLead).not.toHaveBeenCalled();
			expect(onError).toHaveBeenCalledWith(undefined, { blocked: true });
			expect(report).toHaveBeenCalledOnce();
			const entry = said(report);
			expect(entry.message).toBe("The contact form did not send");
			expect(entry.fields).toEqual({ form: "contact", ...why });
			expect(causeOf(entry)).toContain(words);
			expect(entry.error?.name).toBe("SpamCheckUnanswered");
		},
	);

	it("stays usable after no answer, so a second press runs a fresh widget and sends", async () => {
		listening();
		const api = widgets([(o) => o["error-callback"]("110200"), passChallenge]);
		render(<ContactForm {...BASE} guard={GUARD} />);
		fillIn();
		send();
		await screen.findByText(BLOCKED);
		send();
		await screen.findByText("Thank you.");
		expect(fetch).toHaveBeenCalledOnce();
		expect(posted().turnstile).toBe("token-ok");
		expect(api.render).toHaveBeenCalledTimes(2);
	});
});

describe("ContactForm stopped as a bot's", () => {
	it.each([
		["a 403 from the guard", 403, { ok: false, code: "guard", error: "x" }],
		["a rate limit's 429", 429, {}],
	])("shows the blocked message on %s, posting nothing further", async (_name, status, body) => {
		answering(status, body);
		const onError = vi.fn();
		render(<ContactForm {...BASE} onError={onError} />);
		fillIn();
		send();
		await screen.findByText("We could not send this from your browser. Please call us instead.");
		expect(screen.queryByText("Sending failed.")).toBeNull();
		expect(fetch).toHaveBeenCalledOnce();
		expect(onError).toHaveBeenCalledOnce();
		// A site showing failures itself can tell a blocked send from the rest.
		expect(onError).toHaveBeenCalledWith(undefined, { blocked: true });
		// In the region over the send button, the thanks' region left empty.
		expect(screen.getAllByRole("status")[1]).toHaveTextContent("call us instead");
		expect(screen.getAllByRole("status")[0]).toBeEmptyDOMElement();
	});

	it("brings the failure into view when it lands out of view, and leaves the page still when it is in view", async () => {
		const into = vi.fn();
		// jsdom draws nothing and has no scrollIntoView, so the test lends one.
		HTMLElement.prototype.scrollIntoView = into;
		const out = vi
			.spyOn(HTMLElement.prototype, "getBoundingClientRect")
			.mockReturnValue({ top: -927, bottom: -860 } as DOMRect);
		answering(429);
		render(<ContactForm {...BASE} />);
		fillIn();
		send();
		await screen.findByText(/call us instead/);
		await waitFor(() => expect(into).toHaveBeenCalledOnce());
		expect(into.mock.instances[0]).toHaveTextContent("call us instead");
		expect(into).toHaveBeenCalledWith(expect.objectContaining({ block: "nearest" }));
		// In view, the next failure moves nothing.
		out.mockReturnValue({ top: 300, bottom: 360 } as DOMRect);
		send();
		await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
		await screen.findByText(/call us instead/);
		expect(into).toHaveBeenCalledOnce();
		vi.restoreAllMocks();
		delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
	});

	it("shows the site's own words, a phone link among them", async () => {
		answering(403, { ok: false, code: "guard" });
		render(
			<ContactForm
				{...BASE}
				blockedMessage={
					<>
						Please call us at <a href="tel:+15555550142">(555) 555-0142</a>.
					</>
				}
			/>,
		);
		fillIn();
		send();
		expect(await screen.findByRole("link", { name: "(555) 555-0142" })).toHaveAttribute(
			"href",
			"tel:+15555550142",
		);
	});

	it("keeps the general message for a 403 that is not the guard's, and says it was not blocked", async () => {
		answering(403, { ok: false });
		const onError = vi.fn();
		render(<ContactForm {...BASE} onError={onError} />);
		fillIn();
		send();
		expect(await screen.findByText("Sending failed.")).toBeInTheDocument();
		expect(onError).toHaveBeenCalledWith(undefined, { blocked: false });
	});

	it("leaves the blocked message to the site when inlineError is off", async () => {
		answering(429);
		const onError = vi.fn();
		render(<ContactForm {...BASE} onError={onError} inlineError={false} />);
		fillIn();
		send();
		await waitFor(() => expect(onError).toHaveBeenCalledOnce());
		expect(screen.queryByText(/call us instead/)).toBeNull();
	});

	it("clears the blocked message on the next send that works", async () => {
		answering(429);
		render(<ContactForm {...BASE} />);
		fillIn();
		send();
		await screen.findByText(/call us instead/);
		answering(200, { ok: true });
		send();
		await screen.findByText("Thank you.");
		expect(screen.queryByText(/call us instead/)).toBeNull();
	});
});

describe("ContactForm's thanks and the receipt", () => {
	it.each([
		[true, "A copy is on its way to robin@example.com."],
		[false, "We have it."],
	])("hands the thanks whether a receipt went (%s)", async (receipt, words) => {
		answering(200, { ok: true, receipt });
		const lead = vi.fn((values: { email: string }, sent: { receipt: boolean }) =>
			sent.receipt ? `A copy is on its way to ${values.email}.` : "We have it.",
		);
		const title = vi.fn((_values: unknown, sent: { receipt: boolean }) =>
			sent.receipt ? "Sent, with a copy" : "Sent",
		);
		render(<ContactForm {...BASE} thanks={{ title, lead }} />);
		fillIn();
		send();
		expect(await screen.findByText(words)).toBeInTheDocument();
		expect(screen.getByRole("heading")).toHaveTextContent(receipt ? "Sent, with a copy" : "Sent");
		expect(lead.mock.calls.at(-1)?.[1]).toEqual({ receipt });
	});

	it("draws no lead at all when the lead's function answers none", async () => {
		answering(200, { ok: true, receipt: false });
		const { container } = render(
			<ContactForm
				{...BASE}
				thanks={{
					title: "Sent",
					lead: (_values, sent) => (sent.receipt ? "A copy is on its way." : null),
				}}
			/>,
		);
		fillIn();
		send();
		expect(await screen.findByRole("heading")).toHaveTextContent("Sent");
		expect(container.querySelector(".form-thanks-lead")).toBeNull();
		expect(container.querySelector(".form-thanks-band .callout-body")).toBeNull();
	});

	it("reads an answer with no receipt flag as no receipt", async () => {
		answering(200, {});
		const lead = vi.fn((_values: unknown, sent: { receipt: boolean }) => String(sent.receipt));
		render(<ContactForm {...BASE} thanks={{ title: "Sent", lead }} />);
		fillIn();
		send();
		expect(await screen.findByText("false")).toBeInTheDocument();
	});
});
