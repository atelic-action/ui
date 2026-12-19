import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ScheduleConfig } from "../../src/forms/scheduleConfig";
import {
	TOKEN_WAIT_MS,
	TURNSTILE_SCRIPT_URL,
	type TurnstileAPI,
	type TurnstileRenderOptions,
} from "../../src/lib/turnstile";
import { CATCHER_GLOBAL, type Catcher, type HeldLog } from "../../src/monitoring/catcher";
import { ScheduleRequestForm } from "../../src/sections/ScheduleRequestForm";

const CONFIG: ScheduleConfig = {
	kinds: [
		{ id: "repair", label: "A repair", materials: true, visit: 30, call: 20 },
		{ id: "storm", label: "Storm damage", visit: 30, note: "This one starts with a visit." },
		{ id: "remodel", label: "A remodel", visit: 60, call: 30 },
	],
	materials: [
		{ id: "shingle", label: "Shingle" },
		{ id: "tile", label: "Tile", only: "call", note: "A tile roof starts with a call." },
	],
	materialLabel: "Roof material",
	hours: { open: "08:00", close: "17:00" },
	timeZone: "America/Denver",
	phone: { display: "(555) 555-0100", e164: "+15555550100" },
	source: {
		label: "How did you hear about us?",
		options: ["Google", { label: "Other", detail: { label: "Where did you hear?" } }],
	},
};

const TODAY = "2026-11-25";

function renderForm(props: Partial<Parameters<typeof ScheduleRequestForm>[0]> = {}) {
	return render(
		<ScheduleRequestForm
			config={CONFIG}
			endpoint="/api/schedule"
			today={TODAY}
			onLead={() => {}}
			{...props}
		/>,
	);
}

/** The step's own button beside the step; the phone's bar holds its twin. */
const continueButton = (name: RegExp | string = "Continue") =>
	screen.getAllByRole("button", { name })[0] as HTMLElement;

function chooseWhat(kind = "repair", mode = "At your property") {
	fireEvent.change(screen.getByLabelText("What do you need help with?"), {
		target: { value: kind },
	});
	if (mode) fireEvent.click(screen.getByLabelText(new RegExp(mode)));
	fireEvent.click(continueButton());
}

function chooseWhen(day = "Wednesday, December 2", time = "09:00") {
	// The calendar opens on the week of the first day, Monday, November 30.
	fireEvent.click(screen.getByRole("button", { name: "Later month" }));
	fireEvent.click(screen.getByRole("button", { name: day }));
	fireEvent.change(screen.getByLabelText("What time?"), { target: { value: time } });
	fireEvent.click(continueButton());
}

function fillWho() {
	fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Dana" } });
	fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Whitfield" } });
	fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "(555) 555-0142" } });
	fireEvent.change(screen.getByLabelText("Email"), { target: { value: "dana@example.com" } });
	fireEvent.change(screen.getByLabelText("Street address"), {
		target: { value: "418 Alder Street" },
	});
}

describe("ScheduleRequestForm", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("keeps the request's id across a resubmit, and makes a new one once a field changes", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockImplementation(async () => new Response("{}", { status: 502 })),
		);
		renderForm();
		chooseWhat();
		chooseWhen();
		fillWho();
		const idOf = (call: number) =>
			JSON.parse(String(vi.mocked(fetch).mock.calls[call]?.[1]?.body)).submissionID as string;
		const send = async (calls: number) => {
			fireEvent.click(continueButton(/Send Request/));
			await waitFor(() => expect(fetch).toHaveBeenCalledTimes(calls));
			await waitFor(() => expect(continueButton(/Send Request/)).not.toBeDisabled());
		};
		await send(1);
		await send(2);
		expect(idOf(0)).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
		expect(idOf(1)).toBe(idOf(0));
		fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Dane" } });
		await send(3);
		expect(idOf(2)).not.toBe(idOf(0));
	});

	it("makes a new id after a 502 that says to renew, and keeps it after one that does not", async () => {
		const answers = [
			new Response(JSON.stringify({ ok: false, renew: true }), { status: 502 }),
			new Response(JSON.stringify({ ok: false }), { status: 502 }),
			new Response(JSON.stringify({ ok: false }), { status: 502 }),
		];
		vi.stubGlobal(
			"fetch",
			vi.fn().mockImplementation(async () => answers.shift()),
		);
		renderForm();
		chooseWhat();
		chooseWhen();
		fillWho();
		const idOf = (call: number) =>
			JSON.parse(String(vi.mocked(fetch).mock.calls[call]?.[1]?.body)).submissionID as string;
		const send = async (calls: number) => {
			fireEvent.click(continueButton(/Send Request/));
			await waitFor(() => expect(fetch).toHaveBeenCalledTimes(calls));
			await waitFor(() => expect(continueButton(/Send Request/)).not.toBeDisabled());
		};
		await send(1);
		await send(2);
		await send(3);
		expect(idOf(1)).not.toBe(idOf(0));
		expect(idOf(2)).toBe(idOf(1));
	});

	it("has focus on the done screen in the same commit that draws it", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })),
		);
		renderForm();
		chooseWhat();
		chooseWhen();
		fillWho();
		let focusedOnArrival: Element | null | undefined;
		const watch = new MutationObserver(() => {
			const done = screen.queryByRole("heading", { name: "We have your request, Dana." });
			if (done && focusedOnArrival === undefined) focusedOnArrival = document.activeElement;
		});
		watch.observe(document.body, { childList: true, subtree: true });
		fireEvent.click(continueButton(/Send Request/));
		await screen.findByRole("heading", { name: "We have your request, Dana." });
		watch.disconnect();
		expect(focusedOnArrival).not.toBe(document.body);
		expect(focusedOnArrival).toBe(document.activeElement);
	});

	it("offers a visit or a call as cards, with each one's length", () => {
		renderForm();
		fireEvent.change(screen.getByLabelText("What do you need help with?"), {
			target: { value: "remodel" },
		});
		const group = screen.getByRole("group", { name: "How would you like to meet?" });
		expect(within(group).getAllByRole("radio")).toHaveLength(2);
		expect(group).toHaveTextContent("About 1 hour. We come out and take a look.");
		expect(group).toHaveTextContent("About 30 minutes. We call you and talk it through.");
	});

	it("shows one way as a line, never a choice, for a kind or a material that allows one", () => {
		renderForm();
		fireEvent.change(screen.getByLabelText("What do you need help with?"), {
			target: { value: "storm" },
		});
		expect(screen.queryByRole("radio")).toBeNull();
		expect(screen.getByText("This one starts with a visit.")).toBeInTheDocument();

		fireEvent.change(screen.getByLabelText("What do you need help with?"), {
			target: { value: "repair" },
		});
		fireEvent.change(screen.getByLabelText(/Roof material/), { target: { value: "tile" } });
		expect(screen.queryByRole("radio")).toBeNull();
		expect(screen.getByText("A tile roof starts with a call.")).toBeInTheDocument();
	});

	it("refuses to go on without a kind and a way, and says what to fix", () => {
		renderForm();
		fireEvent.click(continueButton());
		expect(screen.getByRole("alert")).toHaveTextContent(
			"One thing needs fixing before you can go on.",
		);
		expect(screen.getByLabelText("What do you need help with?")).toHaveAttribute(
			"aria-invalid",
			"true",
		);
		expect(screen.getByLabelText("What do you need help with?")).toHaveFocus();
	});

	it("offers no weekend, holiday, or too soon day, and times that finish by closing", () => {
		renderForm();
		chooseWhat("remodel");
		// The first month opens on the first day's week: no row of nothing to pick.
		expect(screen.getByRole("heading", { name: "When works for you?" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: /November 26/ })).toBeNull();
		expect(
			screen.getByRole("button", { name: "Sunday, November 29, not available" }),
		).toBeDisabled();
		expect(screen.getByRole("button", { name: "Monday, November 30" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Earlier month" })).toBeDisabled();
		fireEvent.click(screen.getByRole("button", { name: "Later month" }));
		expect(
			screen.getByRole("button", { name: "Saturday, December 5, not available" }),
		).toBeDisabled();
		expect(
			screen.getByRole("button", { name: "Friday, December 25, not available" }),
		).toBeDisabled();
		expect(screen.getByRole("button", { name: "Thursday, December 24" })).toBeEnabled();
		expect(
			screen.getByText(/The first day you can ask for is Monday, November 30/),
		).toBeInTheDocument();
		const times = within(screen.getByLabelText("What time?")).getAllByRole("option");
		// A remodel visit takes an hour: 08:00 through 16:00, after the empty row.
		expect(times[1]).toHaveValue("08:00");
		expect(times.at(-1)).toHaveValue("16:00");
	});

	it("needs the address for a visit and not for a call", () => {
		renderForm();
		chooseWhat("repair", "By phone");
		chooseWhen();
		expect(screen.getByLabelText(/Street address/)).not.toHaveAttribute("aria-invalid");
		fireEvent.click(continueButton(/Send Request/));
		expect(screen.getByLabelText("First name")).toHaveFocus();
		expect(screen.getByRole("alert")).toHaveTextContent(
			"4 things need fixing before we can send this.",
		);
	});

	it("sends the request, then says it was received and never booked", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(
					new Response(JSON.stringify({ ok: true, receipt: true }), { status: 200 }),
				),
		);
		const onLead = vi.fn();
		renderForm({ onLead });
		chooseWhat();
		chooseWhen();
		fillWho();
		fireEvent.change(screen.getByLabelText(/How did you hear about us/), {
			target: { value: "Other" },
		});
		fireEvent.change(screen.getByLabelText(/Where did you hear/), {
			target: { value: "The fall fair" },
		});
		fireEvent.click(continueButton(/Send Request/));

		await waitFor(() =>
			expect(
				screen.getByRole("heading", { name: "We have your request, Dana." }),
			).toBeInTheDocument(),
		);
		const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(body).toMatchObject({
			kind: "repair",
			mode: "visit",
			day: "2026-12-02",
			time: "09:00",
			firstName: "Dana",
			address: { street: "418 Alder Street" },
			source: "Other",
			sourceDetail: "The fall fair",
			company: "",
		});
		expect(
			screen.getByText(
				/This is a request, not a booked appointment yet\. A copy is on its way to your email address\./,
			),
		).toBeInTheDocument();
		expect(
			screen.getByText("Our office confirms your time within 2 business days, by phone or text."),
		).toBeInTheDocument();
		expect(document.body).not.toHaveTextContent(/is booked|your appointment is/i);
		expect(onLead).toHaveBeenCalledOnce();
	});

	it("draws the spam trap so autofill skips it, posts it as company, and counts no lead it drops", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })),
		);
		const onLead = vi.fn();
		renderForm({ onLead });
		chooseWhat();
		chooseWhen();
		fillWho();
		expect(document.querySelector('input[name="company"]')).toBeNull();
		const trap = document.querySelector('input[name="leave-empty"]');
		expect(trap).toHaveAttribute("autocomplete", "off");
		expect(trap).toHaveAttribute("tabindex", "-1");
		expect(trap).toHaveAttribute("aria-hidden", "true");
		expect(trap).toHaveAttribute("data-1p-ignore");
		expect(trap).toHaveAttribute("data-lpignore", "true");
		expect(trap).toHaveAttribute("data-form-type", "other");
		fireEvent.change(screen.getByLabelText("Leave this empty"), {
			target: { value: "Example Company" },
		});
		fireEvent.click(continueButton(/Send Request/));
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
		expect(body.company).toBe("Example Company");
		await waitFor(() =>
			expect(screen.getByRole("heading", { name: /We have your request/ })).toBeInTheDocument(),
		);
		expect(onLead).not.toHaveBeenCalled();
	});

	it("says no copy is coming when the endpoint sent none", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(
					new Response(JSON.stringify({ ok: true, receipt: false }), { status: 200 }),
				),
		);
		renderForm();
		chooseWhat();
		chooseWhen();
		fillWho();
		fireEvent.click(continueButton(/Send Request/));
		await waitFor(() =>
			expect(
				screen.getByText("This is a request, not a booked appointment yet."),
			).toBeInTheDocument(),
		);
		expect(screen.queryByText(/You get an email with a copy/)).toBeNull();
	});

	it("goes back to When with the endpoint's words when it refuses the day", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response(
					JSON.stringify({
						ok: false,
						code: "when",
						error: "Our office is closed that day. Please pick another day.",
					}),
					{
						status: 400,
					},
				),
			),
		);
		renderForm();
		chooseWhat();
		chooseWhen();
		fillWho();
		fireEvent.click(continueButton(/Send Request/));
		await waitFor(() =>
			expect(screen.getByRole("alert")).toHaveTextContent("Our office is closed that day."),
		);
		expect(screen.getByRole("heading", { name: "When works for you?" })).toBeInTheDocument();
	});

	it("leaves the failure on screen, not the form's top, when a send is turned back to an earlier step", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(
					new Response(
						JSON.stringify({ ok: false, code: "when", error: "Our office is closed that day." }),
						{ status: 400 },
					),
				),
		);
		const scrolled: Element[] = [];
		// jsdom draws nothing and has no scrollIntoView, so the test lends one.
		HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
			scrolled.push(this);
		};
		try {
			renderForm();
			chooseWhat();
			chooseWhen();
			fillWho();
			// Above the screen, where the page was before it moved.
			vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
				top: -500,
				bottom: -440,
				height: 60,
			} as DOMRect);
			scrolled.length = 0;
			fireEvent.click(continueButton(/Send Request/));
			const failure = await screen.findByRole("alert");
			await waitFor(() => expect(scrolled).toContain(failure));
			expect(screen.getByRole("heading", { name: "When works for you?" })).toHaveFocus();
			expect(scrolled.some((node) => node.classList.contains("step-form"))).toBe(false);
			// A step the visitor moves to on their own still brings the form's top into view.
			scrolled.length = 0;
			fireEvent.click(screen.getByRole("button", { name: "Back to What" }));
			expect(scrolled.some((node) => node.classList.contains("step-form"))).toBe(true);
		} finally {
			vi.restoreAllMocks();
			delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
		}
	});

	it("moves focus to each new step's heading, and a finished step is a button back", () => {
		renderForm();
		chooseWhat();
		expect(screen.getByRole("heading", { name: "When works for you?" })).toHaveFocus();
		fireEvent.click(screen.getByRole("button", { name: "Back to What" }));
		expect(screen.getByRole("heading", { name: "What can we help with?" })).toHaveFocus();
		expect(screen.getByLabelText(/At your property/)).toBeChecked();
	});
});

describe("ScheduleRequestForm with the guard", () => {
	const GUARD = { siteKey: "1x00000000000000000000BB" };
	const BLOCKED = "We could not send this from your browser. Please call us instead.";
	const posted = () => JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
	const scripts = () =>
		Array.from(document.head.querySelectorAll(`script[src="${TURNSTILE_SCRIPT_URL}"]`));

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

	/** A stand in whose widgets answer as the test says, one answer per widget. */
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

	function toTheSend(onLead = vi.fn()) {
		renderForm({ guard: GUARD, onLead });
		chooseWhat();
		chooseWhen();
		fillWho();
		return onLead;
	}

	const sendRequest = () => fireEvent.click(continueButton(/Send Request/));

	beforeEach(() => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })),
		);
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
		delete window.turnstile;
		delete (window as unknown as Record<string, unknown>)[CATCHER_GLOBAL];
		for (const script of scripts()) script.remove();
	});

	it("posts nothing on a challenge Cloudflare failed, shows the blocked message, and reports it once", async () => {
		const report = listening();
		widgets([(o) => o["error-callback"]("600010")]);
		const onLead = toTheSend();
		sendRequest();
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		expect(fetch).not.toHaveBeenCalled();
		expect(onLead).not.toHaveBeenCalled();
		expect(continueButton(/Send Request/)).not.toBeDisabled();
		expect(report).toHaveBeenCalledOnce();
		const entry = report.mock.calls[0]?.[0] as HeldLog;
		expect(entry.level).toBe("error");
		expect(entry.message).toBe("The schedule form did not send");
		expect(entry.fields).toEqual({
			form: "schedule",
			reason: "challenge-failed",
			turnstileCode: "600010",
		});
		expect(entry.error?.name).toBe("SpamCheckRefusal");
		expect(String(entry.error?.cause)).toContain("The Turnstile challenge failed (600010)");
	});

	it("sends on the next press, from a fresh widget", async () => {
		listening();
		const api = widgets([(o) => o["error-callback"]("600010"), (o) => o.callback("token-ok")]);
		toTheSend();
		sendRequest();
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		sendRequest();
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(posted().turnstile).toBe("token-ok");
		expect(api.render).toHaveBeenCalledTimes(2);
	});

	it("hands the widget the theme the site sets beside its key", async () => {
		const api = widgets([(o) => o.callback("token-ok")]);
		renderForm({ guard: { ...GUARD, theme: "dark" } });
		chooseWhat();
		chooseWhen();
		fillWho();
		sendRequest();
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(api.rendered[0]?.theme).toBe("dark");
	});

	it("draws a send's failure under the fields, right over the step's button, and the count of fields to fix over the step", async () => {
		listening();
		widgets([(o) => o["error-callback"]("600010")]);
		toTheSend();
		sendRequest();
		const failure = await screen.findByRole("alert");
		expect(failure).toHaveTextContent(BLOCKED);
		const fields = screen.getByLabelText("First name").closest("form") as HTMLElement;
		const button = continueButton(/Send Request/);
		expect(fields.compareDocumentPosition(failure) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(failure.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		// A field left empty: its count goes over the step's heading, not over the button.
		fireEvent.change(screen.getByLabelText("First name"), { target: { value: "" } });
		sendRequest();
		const count = await screen.findByRole("alert");
		expect(
			count.compareDocumentPosition(
				screen.getByRole("heading", { name: /Who should we contact/ }),
			) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("brings the failure into view when it lands out of view", async () => {
		listening();
		widgets([(o) => o["error-callback"]("600010")]);
		const into = vi.fn();
		// jsdom draws nothing and has no scrollIntoView, so the test lends one.
		HTMLElement.prototype.scrollIntoView = into;
		toTheSend();
		into.mockClear();
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
			top: -164,
			bottom: -100,
		} as DOMRect);
		sendRequest();
		await screen.findByRole("alert");
		await waitFor(() =>
			expect(
				into.mock.instances.some((node) => (node as HTMLElement).textContent === BLOCKED),
			).toBe(true),
		);
		vi.restoreAllMocks();
		delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
	});

	it("posts nothing on a challenge failed before the send", async () => {
		const report = listening();
		const api = widgets([]);
		toTheSend();
		fireEvent.focus(screen.getByLabelText("First name"));
		await waitFor(() => expect(api.render).toHaveBeenCalledOnce());
		api.rendered[0]?.["error-callback"]("600010");
		sendRequest();
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		expect(fetch).not.toHaveBeenCalled();
		expect(api.execute).not.toHaveBeenCalled();
		expect(report).toHaveBeenCalledOnce();
		expect(report.mock.calls[0]?.[0].error?.name).toBe("SpamCheckRefusal");
		expect(report.mock.calls[0]?.[0].fields).toMatchObject({ reason: "challenge-failed" });
	});

	/**
	 * Whether a report is the no answer report: its fixed words, its name,
	 * why as its fields say it, and the cause's own words.
	 */
	function expectNoAnswer(
		report: ReturnType<typeof listening>,
		words: string,
		why: Record<string, string>,
	) {
		expect(report).toHaveBeenCalledOnce();
		const entry = report.mock.calls[0]?.[0] as HeldLog;
		expect(entry.level).toBe("error");
		expect(entry.message).toBe("The schedule form did not send");
		expect(entry.error?.name).toBe("SpamCheckUnanswered");
		expect(entry.fields).toEqual({ form: "schedule", ...why });
		expect(String(entry.error?.cause)).toContain(words);
	}

	it.each([
		[
			"a code outside the failed family",
			(o: TurnstileRenderOptions) => o["error-callback"]("110200"),
			"(110200)",
			{ reason: "widget-error", turnstileCode: "110200" },
		],
		[
			"a browser that cannot run it",
			(o: TurnstileRenderOptions) => o["unsupported-callback"](),
			"cannot run",
			{ reason: "unsupported" },
		],
	])("posts nothing on %s, reported as no answer", async (_name, answer, words, why) => {
		const report = listening();
		widgets([answer]);
		const onLead = toTheSend();
		sendRequest();
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		expect(fetch).not.toHaveBeenCalled();
		expect(onLead).not.toHaveBeenCalled();
		expectNoAnswer(report, words, why);
	});

	it("posts nothing when the script fails to load", async () => {
		const report = listening();
		toTheSend();
		sendRequest();
		await waitFor(() => expect(scripts()).toHaveLength(1));
		scripts()[0]?.dispatchEvent(new Event("error"));
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		expect(fetch).not.toHaveBeenCalled();
		expectNoAnswer(report, "did not load", { reason: "script-failed" });
	});

	it("posts nothing when no token arrives in time", async () => {
		const report = listening();
		widgets([() => {}]);
		toTheSend();
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		sendRequest();
		await vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS);
		vi.useRealTimers();
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		expect(fetch).not.toHaveBeenCalled();
		expectNoAnswer(report, "no token within", { reason: "no-token" });
	});

	it("waits on a visitor Cloudflare asks to act, past twenty seconds, and sends once they answer", async () => {
		const report = listening();
		const api = widgets([(o) => o["before-interactive-callback"]()]);
		toTheSend();
		vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
		sendRequest();
		await act(() => vi.advanceTimersByTimeAsync(TOKEN_WAIT_MS * 3));
		expect(fetch).not.toHaveBeenCalled();
		expect(report).not.toHaveBeenCalled();
		expect(document.querySelector(".contact-guard")).toHaveClass("is-asking");
		api.rendered[0]?.callback("token-clicked");
		vi.useRealTimers();
		await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(posted().turnstile).toBe("token-clicked");
	});

	it("posts nothing when the visitor never answers before Turnstile's own timeout", async () => {
		const report = listening();
		const api = widgets([(o) => o["before-interactive-callback"]()]);
		toTheSend();
		sendRequest();
		await waitFor(() => expect(api.execute).toHaveBeenCalledOnce());
		api.rendered[0]?.["timeout-callback"]();
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(BLOCKED));
		expect(fetch).not.toHaveBeenCalled();
		expectNoAnswer(report, "did not answer", { reason: "visitor-timeout" });
	});
});
