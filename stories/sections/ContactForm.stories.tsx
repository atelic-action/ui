import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, fn, type Mock, spyOn, waitFor, within } from "storybook/test";
import { ContactForm, type ContactFormProps } from "../../src/sections";
import { exampleProvider } from "../fixtures/primitives";
import { resolvedColor } from "../support/color";
import { expectNoSidewaysScroll } from "../support/geometry";
import { layerOpened, settled } from "../support/settle";
import { askingOnce, failingOnce, unansweredOnce } from "../support/turnstile";
import { pin } from "../support/viewports";

/*
 * Every send goes to a mock: `window.fetch` is replaced for the story by a
 * `fn` that answers the way a site's relay would, so no story makes a real
 * request. Each story says how the relay answers.
 */
let relay: Mock<typeof fetch>;

const answering = (respond: () => Promise<Response>) => () => {
	relay = fn(respond) as unknown as Mock<typeof fetch>;
	const spy = spyOn(window, "fetch").mockImplementation(relay);
	return () => spy.mockRestore();
};

const accepted = () => Promise.resolve(new Response("{}", { status: 200 }));

/** What the form sent, as the relay received it. */
const sent = (call = 0) => {
	const init = relay.mock.calls[call]?.[1] as RequestInit | undefined;
	return JSON.parse(String(init?.body));
};

const onLead = fn();

/**
 * Lets a visitor send the business a message; use it for a plain request, and
 * `ScheduleRequestForm` when they ask for a time. The contact form: a name, an
 * email, a topic, and a message, checked in the browser and sent to the site's
 * relay, with a honeypot no person sees.
 */
const meta = {
	title: "Sections/ContactForm",
	component: ContactForm,
	args: {
		endpoint: "/api/contact",
		topics: ["An order", "A cake", "Wholesale", "Something else"],
		successMessage: "Thank you. We answer within a day, from seven to three.",
		footnote: "We never share your address.",
		onLead,
	},
	beforeEach: () => {
		onLead.mockClear();
		return answering(accepted)();
	},
	decorators: [
		(Story) => (
			<section className="section">
				<div className="wrap" style={{ maxWidth: 560 }}>
					<h2>Send us a note</h2>
					<Story />
				</div>
			</section>
		),
	],
	globals: pin("desktop"),
} satisfies Meta<typeof ContactForm>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = Parameters<NonNullable<Story["play"]>>[0]["canvas"];
type User = Parameters<NonNullable<Story["play"]>>[0]["userEvent"];

async function fillIn(canvas: Canvas, userEvent: User) {
	await userEvent.type(canvas.getByLabelText("Your name"), "Robin Ash");
	await userEvent.type(canvas.getByLabelText("Email"), "robin@example.com");
	await userEvent.selectOptions(canvas.getByLabelText("What can we help with?"), "A cake");
	await userEvent.type(canvas.getByLabelText("Message"), "A round cake for Saturday, please.");
}

const send = (canvas: Canvas) => canvas.getByRole("button", { name: /Send Message/ });

/**
 * The form's two announced regions: the thanks at its top, and a send's
 * failure right over the send button, where the visitor is looking (11.0.0).
 */
const thanksRegion = (canvas: Canvas) => canvas.getAllByRole("status")[0] as HTMLElement;
const failureRegion = (canvas: Canvas) => canvas.getAllByRole("status")[1] as HTMLElement;
/** The failure as drawn, inside its region, which also holds its margin. */
const failureBox = (canvas: Canvas) =>
	(failureRegion(canvas).firstElementChild as HTMLElement).getBoundingClientRect();

/**
 * A human's send: the relay gets the fields and an empty honeypot, the thank
 * you shows, the form clears, and one lead is counted.
 */
export const SendsAndThanks: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("empty status regions wait on the page before anything is sent", async () => {
			await expect(thanksRegion(canvas)).toBeEmptyDOMElement();
			await expect(failureRegion(canvas)).toBeEmptyDOMElement();
		});
		await step("filled in and sent", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
		});
		await step("the relay got one POST of the fields, the honeypot empty", async () => {
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			const [url, init] = relay.mock.calls[0] as [string, RequestInit];
			await expect(url).toBe("/api/contact");
			await expect(init.method).toBe("POST");
			await expect(sent()).toEqual({
				name: "Robin Ash",
				email: "robin@example.com",
				topic: "A cake",
				message: "A round cake for Saturday, please.",
				company: "",
				// The fill's own id, kept across a resubmit of the same words (9.7.0).
				submissionID: expect.stringMatching(
					/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
				),
			});
		});
		await step("the thank you shows, the form clears, one lead counted", async () => {
			await expect(await canvas.findByText(/Thank you. We answer within a day/)).toBeVisible();
			await expect(canvas.getByLabelText("Your name")).toHaveValue("");
			await expect(onLead).toHaveBeenCalledOnce();
			await expect(onLead).toHaveBeenCalledWith();
		});
		// The thank you lands in a status region that was on the page, empty,
		// before the send, so a screen reader watching it announces it once.
		await step("the thank you is announced", async () => {
			await expect(thanksRegion(canvas)).toHaveTextContent(/Thank you/);
		});
	},
};

/**
 * Sent empty: each required field says what it needs, is marked invalid and
 * described by its message, focus goes to the first of them, and nothing is
 * sent. Then fixed one at a time, each message leaves with its fix.
 */
export const Validation: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("before a send, no field complains", async () => {
			await expect(canvas.getByText("Please enter your name.")).not.toBeVisible();
		});
		await step("sent empty, every required field complains and nothing is sent", async () => {
			await userEvent.click(send(canvas));
			await expect(canvas.getByText("Please enter your name.")).toBeVisible();
			await expect(canvas.getByText("Please enter a valid email.")).toBeVisible();
			await expect(canvas.getByText("Please add a short message.")).toBeVisible();
			await expect(relay).not.toHaveBeenCalled();
			await expect(onLead).not.toHaveBeenCalled();
		});
		await step("focus moves to the first refused field", async () => {
			await expect(canvas.getByLabelText("Your name")).toHaveFocus();
			await expect(canvas.getByLabelText("Your name")).toHaveAccessibleDescription(
				"Please enter your name.",
			);
		});
		await step("an address with no domain is still refused", async () => {
			await userEvent.type(canvas.getByLabelText("Your name"), "Robin Ash");
			await userEvent.type(canvas.getByLabelText("Email"), "robin@");
			await userEvent.click(send(canvas));
			await expect(canvas.getByText("Please enter your name.")).not.toBeVisible();
			await expect(canvas.getByText("Please enter a valid email.")).toBeVisible();
		});
		await step(
			"a refused field is marked invalid and names its message; a fixed one is not",
			async () => {
				const email = canvas.getByLabelText("Email");
				await expect(email).toHaveAttribute("aria-invalid", "true");
				await expect(email).toHaveAccessibleDescription("Please enter a valid email.");
				await expect(email).toHaveFocus();
				await expect(canvas.getByLabelText("Your name")).not.toHaveAttribute("aria-invalid");
			},
		);
		await step("whitespace alone is not a name or a message", async () => {
			await userEvent.clear(canvas.getByLabelText("Your name"));
			await userEvent.type(canvas.getByLabelText("Your name"), "   ");
			await userEvent.clear(canvas.getByLabelText("Email"));
			await userEvent.type(canvas.getByLabelText("Email"), "robin@example.com");
			await userEvent.type(canvas.getByLabelText("Message"), "  ");
			await userEvent.click(send(canvas));
			await expect(canvas.getByText("Please enter your name.")).toBeVisible();
			await expect(canvas.getByText("Please add a short message.")).toBeVisible();
			await expect(canvas.getByText("Please enter a valid email.")).not.toBeVisible();
			await expect(relay).not.toHaveBeenCalled();
		});
	},
};

/**
 * The honeypot is out of a person's reach: hidden from a screen reader,
 * skipped by Tab, and empty on every human send.
 */
export const HoneypotStaysEmpty: Story = {
	play: async ({ canvas, userEvent, step }) => {
		await step("Tab walks the four fields and the button, never the honeypot", async () => {
			const order = ["Your name", "Email", "What can we help with?", "Message"];
			for (const label of order) {
				await userEvent.tab();
				await expect(canvas.getByLabelText(label)).toHaveFocus();
			}
			await userEvent.tab();
			await expect(send(canvas)).toHaveFocus();
		});
		await step("a screen reader finds no trap field", async () => {
			await expect(canvas.queryByRole("textbox", { name: "Leave this empty" })).toBeNull();
		});
		await step("a human send carries it empty", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			await expect(sent().company).toBe("");
		});
	},
};

/**
 * A bot fills the trap with no guard token: the relay still gets it (and
 * answers with the same quiet success), the bot sees the thank you, and no
 * lead is counted.
 */
export const HoneypotCatchesABot: Story = {
	play: async ({ canvas, userEvent }) => {
		await fillIn(canvas, userEvent);
		const company = canvas.getByLabelText("Leave this empty", { selector: "input" });
		await userEvent.type(company, "Spam Co");
		await userEvent.click(send(canvas));
		await waitFor(() => expect(relay).toHaveBeenCalledOnce());
		await expect(sent().company).toBe("Spam Co");
		await expect(await canvas.findByText(/Thank you/)).toBeVisible();
		await expect(onLead).not.toHaveBeenCalled();
	},
};

/** The relay refuses: the error is announced, what was written stays, and no lead is counted. */
export const RelayRefuses: Story = {
	beforeEach: answering(() => Promise.resolve(new Response("{}", { status: 500 }))),
	args: { errorMessage: "That did not go through. Call us at (555) 555-0142 instead." },
	play: async ({ canvas, userEvent }) => {
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		await expect(await canvas.findByText(/That did not go through/)).toBeVisible();
		await expect(failureRegion(canvas)).toHaveTextContent(/That did not go through/);
		await expect(canvas.getByLabelText("Message")).toHaveValue(
			"A round cake for Saturday, please.",
		);
		await expect(canvas.queryByText(/Thank you/)).toBeNull();
		await expect(onLead).not.toHaveBeenCalled();
	},
};

const onError = fn();

/**
 * A site that shows a failure its own way, in a toast: `onError` hands the
 * failure up, and `inlineError` off keeps the form's own message away, so
 * the visitor is told once. What was written stays.
 */
export const FailureHandedUp: Story = {
	beforeEach: answering(() => Promise.resolve(new Response("{}", { status: 502 }))),
	args: { onError, inlineError: false, errorMessage: "That did not go through." },
	play: async ({ canvas, userEvent }) => {
		onError.mockClear();
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		await waitFor(() => expect(onError).toHaveBeenCalledOnce());
		await expect(canvas.queryByText(/That did not go through/)).toBeNull();
		await expect(canvas.getByLabelText("Message")).toHaveValue(
			"A round cake for Saturday, please.",
		);
		await expect(onLead).not.toHaveBeenCalled();
	},
};

/** The network fails outright: the default error, and a second try that works clears it. */
export const NetworkFailsThenRetries: Story = {
	beforeEach: answering(() => Promise.reject(new TypeError("Failed to fetch"))),
	play: async ({ canvas, userEvent, step }) => {
		await step("the send fails with the default words", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
			await expect(
				await canvas.findByText(/Something went wrong sending your message/),
			).toBeVisible();
		});
		await step("a second try that the relay accepts shows the thank you instead", async () => {
			relay.mockImplementation(accepted);
			await userEvent.click(send(canvas));
			await expect(await canvas.findByText(/Thank you/)).toBeVisible();
			await expect(canvas.queryByText(/Something went wrong/)).toBeNull();
			await expect(onLead).toHaveBeenCalledOnce();
		});
	},
};

const heard = {
	label: "How did you hear about us?",
	options: ["Google", "A friend", "Instagram", "Walked past the bakery"],
};

/**
 * With a Source Selector: the question sits after the topic and before the
 * message, optional, and the answer chosen is posted as `source`.
 */
export const WithSource: Story = {
	args: { source: heard },
	play: async ({ canvas, userEvent, step }) => {
		await step("the question sits after the topic, marked optional", async () => {
			const fields = canvas.getAllByRole("combobox");
			await expect(fields.map((field) => field.getAttribute("name"))).toEqual(["topic", "source"]);
			await expect(canvas.getByLabelText(/How did you hear about us\?/)).toHaveAccessibleName(
				/\(optional\)/,
			);
		});
		await step("the answer chosen is posted as source", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.selectOptions(
				canvas.getByLabelText(/How did you hear about us\?/),
				"Walked past the bakery",
			);
			await userEvent.click(send(canvas));
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			await expect(sent().source).toBe("Walked past the bakery");
		});
		await step("the form clears the answer with the rest", async () => {
			await expect(await canvas.findByText(/Thank you. We answer within a day/)).toBeVisible();
			await expect(canvas.getByLabelText(/How did you hear about us\?/)).toHaveValue("");
		});
	},
};

/**
 * A required question left unanswered: it complains in the site's words,
 * marked invalid and described by them, focus goes to it, and nothing is
 * sent until it is answered.
 */
export const RequiredSourceInError: Story = {
	args: {
		source: { ...heard, required: true },
		errorText: { source: "Tell us how you found the bakery." },
	},
	play: async ({ canvas, userEvent, step }) => {
		const question = () => canvas.getByLabelText("How did you hear about us?");
		await step("sent unanswered, the question complains and nothing is sent", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
			await expect(canvas.getByText("Tell us how you found the bakery.")).toBeVisible();
			await expect(question()).toHaveAttribute("aria-invalid", "true");
			await expect(question()).toHaveAccessibleDescription("Tell us how you found the bakery.");
			await expect(question()).toHaveFocus();
			await expect(relay).not.toHaveBeenCalled();
		});
		await step("answered, it sends", async () => {
			await userEvent.selectOptions(question(), "A friend");
			await userEvent.click(send(canvas));
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			await expect(sent().source).toBe("A friend");
		});
	},
};

/**
 * Stopped as a bot's: the endpoint's guard refused the send (a 403 naming
 * the guard). The site's blocked message shows in place of the failure,
 * with its phone link, announced once, and nothing more is posted.
 */
export const Blocked: Story = {
	beforeEach: answering(() =>
		Promise.resolve(
			new Response(JSON.stringify({ ok: false, code: "guard", error: "Stopped." }), {
				status: 403,
			}),
		),
	),
	args: {
		blockedMessage: (
			<>
				We could not send this from your browser. Please call us at{" "}
				<a href="tel:+15555550147">(555) 555-0147</a>.
			</>
		),
	},
	play: async ({ canvas, userEvent, step }) => {
		await step("sent, the blocked message shows with the way to call", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
			await expect(await canvas.findByText(/Please call us at/)).toBeVisible();
			await expect(canvas.getByRole("link", { name: "(555) 555-0147" })).toHaveAttribute(
				"href",
				"tel:+15555550147",
			);
		});
		await step("it is announced, the general failure is not, and no lead counts", async () => {
			await expect(failureRegion(canvas)).toHaveTextContent(/Please call us at/);
			await expect(canvas.queryByText(/Something went wrong/)).toBeNull();
			await expect(relay).toHaveBeenCalledOnce();
			await expect(onLead).not.toHaveBeenCalled();
		});
	},
};

/** Refused with the blocked message, sent from a button at the screen's bottom edge. */
const failsAtTheButton: Story["play"] = async ({ canvas, userEvent, step }) => {
	await step("filled in, the send button at the bottom edge of the screen, and sent", async () => {
		await fillIn(canvas, userEvent);
		// At once, not with the page's smooth scroll, so the button is at the edge when pressed.
		send(canvas).scrollIntoView({ block: "end", behavior: "instant" });
		await userEvent.click(send(canvas));
		await expect(await canvas.findByText(/Please call us at/)).toBeVisible();
	});
	await step("the failure sits right over the send button, in a live region", async () => {
		const box = failureBox(canvas);
		const button = send(canvas).getBoundingClientRect();
		await expect(failureRegion(canvas)).toHaveTextContent(/Please call us at/);
		await expect(box.bottom).toBeLessThanOrEqual(button.top);
		await expect(button.top - box.bottom).toBeLessThanOrEqual(24);
		await expect(thanksRegion(canvas)).toBeEmptyDOMElement();
	});
	await step("it is brought fully into view, the send button under it with it", async () => {
		await waitFor(() => {
			const box = failureBox(canvas);
			expect(box.top).toBeGreaterThanOrEqual(0);
			expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
			// The two fit on the screen here, so the visitor can press again.
			expect(send(canvas).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
		});
	});
	await step("its phone link reads as a link: underlined", async () => {
		const link = canvas.getByRole("link", { name: "(555) 555-0147" });
		await expect(getComputedStyle(link).textDecorationLine).toContain("underline");
		await expectNoSidewaysScroll();
	});
};

/** A page tall enough that the form can sit anywhere on the screen. */
const roomAround: NonNullable<Story["decorators"]> = [
	(Story) => (
		<>
			<div style={{ height: "100vh" }} />
			<Story />
			<div style={{ height: "100vh" }} />
		</>
	),
];

/**
 * A send's failure shows directly over the send button, where the visitor
 * pressed, and is scrolled fully into view when it lands partly off screen.
 * A link inside it is underlined.
 */
export const FailureOverTheButton: Story = {
	beforeEach: Blocked.beforeEach,
	args: Blocked.args,
	decorators: roomAround,
	play: failsAtTheButton,
};

/** The same on the narrowest phone. */
export const FailureOverTheButtonSmallPhone: Story = {
	beforeEach: Blocked.beforeEach,
	args: Blocked.args,
	decorators: roomAround,
	globals: pin("smallPhone"),
	play: failsAtTheButton,
};

/**
 * Cloudflare failed the spam check's challenge (a `300***` or `600***` code, as a
 * headless browser gets): nothing is posted, the default blocked message
 * shows, and no lead counts. The form stays usable, and the next press runs
 * a fresh challenge, which a person passes, and sends.
 */
export const ChallengeFailed: Story = {
	beforeEach: failingOnce,
	args: { guard: { siteKey: "1x00000000000000000000BB" } },
	play: async ({ canvas, userEvent, step }) => {
		await step("sent, the blocked message shows and nothing is posted", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
			await expect(
				await canvas.findByText(
					"We could not send this from your browser. Please call us instead.",
				),
			).toBeVisible();
			await expect(failureRegion(canvas)).toHaveTextContent("Please call us instead.");
			await expect(relay).not.toHaveBeenCalled();
			await expect(onLead).not.toHaveBeenCalled();
		});
		await step("the form stays usable, and the next press sends with a token", async () => {
			await expect(send(canvas)).toBeEnabled();
			await userEvent.click(send(canvas));
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			await expect(sent().turnstile).toBe("token-2");
			await expect(await canvas.findByText(/Thank you\./)).toBeVisible();
			await expect(onLead).toHaveBeenCalledOnce();
		});
	},
};

/**
 * The spam check gave no answer (here Cloudflare refused the widget with a
 * code that is no failed challenge): no token, no send. Nothing is posted,
 * the default blocked message shows, and no lead counts. The next press runs
 * a fresh widget, which answers, and sends.
 */
export const CheckUnanswered: Story = {
	beforeEach: unansweredOnce,
	args: { guard: { siteKey: "1x00000000000000000000BB" } },
	play: async ({ canvas, userEvent, step }) => {
		await step("sent, the blocked message shows and nothing is posted", async () => {
			await fillIn(canvas, userEvent);
			await userEvent.click(send(canvas));
			await expect(failureRegion(canvas)).toHaveTextContent(
				"We could not send this from your browser. Please call us instead.",
			);
			await expect(relay).not.toHaveBeenCalled();
			await expect(onLead).not.toHaveBeenCalled();
		});
		await step("the next press sends with a token", async () => {
			await userEvent.click(send(canvas));
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			await expect(sent().turnstile).toBe("token-2");
			await expect(await canvas.findByText(/Thank you\./)).toBeVisible();
			await expect(onLead).toHaveBeenCalledOnce();
		});
	},
};

/** Asks the visitor to act, then sends once they do. */
const asksThenSends: Story["play"] = async ({ canvas, userEvent, step }) => {
	await step("sent, Cloudflare asks: its checkbox shows over the send button", async () => {
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		const tick = await canvas.findByRole("checkbox", { name: "Verify you are human" });
		await expect(tick).toBeVisible();
		const button = canvas.getByRole("button", { name: /Sending/ });
		await expect(tick.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			button.getBoundingClientRect().top,
		);
		await expectNoSidewaysScroll();
	});
	await step("the form waits in its sending state and posts nothing yet", async () => {
		await new Promise((resolve) => setTimeout(resolve, 300));
		await expect(canvas.getByRole("button", { name: /Sending/ })).toBeVisible();
		await expect(relay).not.toHaveBeenCalled();
	});
	await step("ticked, the message goes with its token and the box leaves", async () => {
		await userEvent.click(canvas.getByRole("checkbox", { name: "Verify you are human" }));
		await waitFor(() => expect(relay).toHaveBeenCalledOnce());
		await expect(sent().turnstile).toBe("token-1");
		await expect(await canvas.findByText(/Thank you\./)).toBeVisible();
		await expect(canvas.queryByRole("checkbox", { name: "Verify you are human" })).toBeNull();
		await expect(onLead).toHaveBeenCalledOnce();
	});
};

/**
 * Cloudflare doubts the visitor, so the managed widget asks them to act: its
 * checkbox shows right over the send button while the form waits in its
 * sending state, and once it is ticked the message goes with its token.
 */
export const AskingToAct: Story = {
	beforeEach: askingOnce,
	args: { guard: { siteKey: "1x00000000000000000000BB" } },
	play: asksThenSends,
};

/**
 * The same on the narrowest phone: the widget, wider than the column, keeps
 * its checkbox in view and never pushes the page sideways.
 */
export const AskingToActSmallPhone: Story = {
	beforeEach: askingOnce,
	args: { guard: { siteKey: "1x00000000000000000000BB" } },
	globals: pin("smallPhone"),
	play: asksThenSends,
};

/** Sent with Enter from a field while the send button is below the screen, Cloudflare asks there. */
const asksBelowTheScreen: Story["play"] = async ({ canvas, userEvent, step }) => {
	await step(
		"filled in, and sent with Enter from the email field, the button out of sight",
		async () => {
			await fillIn(canvas, userEvent);
			const email = canvas.getByLabelText("Email");
			email.scrollIntoView({ block: "end", behavior: "instant" });
			email.focus({ preventScroll: true });
			await expect(send(canvas).getBoundingClientRect().top).toBeGreaterThan(window.innerHeight);
			await userEvent.keyboard("{Enter}");
		},
	);
	await step("Cloudflare asks, and its checkbox is brought fully into view", async () => {
		const tick = await canvas.findByRole("checkbox", { name: "Verify you are human" });
		const container = tick.closest(".contact-guard") as HTMLElement;
		await waitFor(() => {
			const box = container.getBoundingClientRect();
			expect(box.height).toBeGreaterThan(0);
			expect(box.top).toBeGreaterThanOrEqual(0);
			expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
		});
		await expect(relay).not.toHaveBeenCalled();
		await expectNoSidewaysScroll();
	});
	await step("ticked, the message goes with its token", async () => {
		await userEvent.click(canvas.getByRole("checkbox", { name: "Verify you are human" }));
		await waitFor(() => expect(relay).toHaveBeenCalledOnce());
		await expect(sent().turnstile).toBe("token-1");
	});
};

/**
 * A visitor sends with Enter while the send button, and the widget over it,
 * are below the screen, and Cloudflare asks them to act: the form brings the
 * widget into view once it has its height, so the visitor sees the checkbox
 * the wait is on.
 */
export const AskingBelowTheScreen: Story = {
	beforeEach: askingOnce,
	args: { guard: { siteKey: "1x00000000000000000000BB" } },
	decorators: roomAround,
	play: asksBelowTheScreen,
};

/** The same on the narrowest phone. */
export const AskingBelowTheScreenSmallPhone: Story = {
	beforeEach: askingOnce,
	args: { guard: { siteKey: "1x00000000000000000000BB" } },
	decorators: roomAround,
	globals: pin("smallPhone"),
	play: asksBelowTheScreen,
};

/**
 * The thanks, told by the endpoint that a copy went back to the visitor,
 * says so, with the address it went to.
 */
export const ThanksWithReceipt: Story = {
	beforeEach: answering(() =>
		Promise.resolve(new Response(JSON.stringify({ ok: true, receipt: true }), { status: 200 })),
	),
	args: {
		thanks: {
			title: "Thank you",
			lead: (values, { receipt }) =>
				receipt
					? `A copy is on its way to ${values.email}.`
					: "We have your note and answer within a day.",
		},
	},
	play: async ({ canvas, userEvent }) => {
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		await expect(
			await canvas.findByText("A copy is on its way to robin@example.com."),
		).toBeVisible();
	},
};

/** Lets a held relay answer, in the story that holds it. */
let releaseRelay = () => {};

/** While the relay answers, the button says so and a second press sends nothing. */
export const SendingOnce: Story = {
	beforeEach: () => {
		let release: (response: Response) => void = () => {};
		const restore = answering(
			() =>
				new Promise<Response>((resolve) => {
					release = resolve;
				}),
		)();
		releaseRelay = () => release(new Response("{}", { status: 200 }));
		return () => {
			releaseRelay = () => {};
			restore();
		};
	},
	play: async ({ canvas, userEvent }) => {
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		const sending = await canvas.findByRole("button", { name: /Sending/ });
		await userEvent.click(sending);
		await expect(relay).toHaveBeenCalledOnce();
		releaseRelay();
		await expect(await canvas.findByText(/Thank you/)).toBeVisible();
		await expect(send(canvas)).toBeVisible();
	},
};

/** No endpoint and no inbox: a send fails rather than vanishing. */
export const NowhereToSend: Story = {
	args: { endpoint: undefined, toEmail: undefined },
	play: async ({ canvas, userEvent }) => {
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		await expect(await canvas.findByText(/Something went wrong/)).toBeVisible();
		await expect(relay).not.toHaveBeenCalled();
	},
};

/**
 * No endpoint, an inbox instead: the form hands off to the reader's mail
 * app. The handoff navigates the page, which a story cannot follow, so this
 * shows the form as it stands (stories/findings/sections.md, Checker Limits).
 */
export const MailHandoff: Story = {
	args: { endpoint: undefined, toEmail: "hello@kestrelhollow.example.com", footnote: undefined },
};

/**
 * Two forms on one page keep apart: every label names its own form's
 * field, every id is unique, and a refusal in one marks nothing in the other.
 */
export const TwoForms: Story = {
	render: (args) => (
		<>
			<ContactForm {...args} />
			<h2>Or ask about wholesale</h2>
			<ContactForm {...args} />
		</>
	),
	play: async ({ canvas, userEvent, step }) => {
		const forms = canvas
			.getAllByRole("button", { name: /Send Message/ })
			.map((button) => within(button.closest("form") as HTMLElement));
		const [first, second] = forms as [ReturnType<typeof within>, ReturnType<typeof within>];
		await step("each label names its own form's field", async () => {
			await expect(first.getByLabelText("Your name")).not.toBe(second.getByLabelText("Your name"));
			const ids = Array.from(document.querySelectorAll("form [id]"), (element) => element.id);
			await expect(new Set(ids).size).toBe(ids.length);
		});
		await step("a refusal in the second form marks only the second", async () => {
			await userEvent.click(second.getByRole("button", { name: /Send Message/ }));
			await expect(second.getByLabelText("Your name")).toHaveAttribute("aria-invalid", "true");
			await expect(second.getByLabelText("Your name")).toHaveFocus();
			await expect(first.getByLabelText("Your name")).not.toHaveAttribute("aria-invalid");
		});
	},
};

/** On a phone the form fills the column, the button as wide as the fields. */
export const Phone: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const field = canvas.getByLabelText("Message").getBoundingClientRect();
		const button = send(canvas).getBoundingClientRect();
		await expect(Math.round(button.width)).toBe(Math.round(field.width));
		await expectNoSidewaysScroll();
	},
};

/** A long topic name in the menu, on a phone. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: {
		topics: [
			"A standing wholesale order for a cafe, a grocer, or a restaurant kitchen",
			"Something else",
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

// ---- A service business's shape (8.5.0) ----

const consentText =
	"By checking this box, you agree that Kestrel Hollow Bakehouse may text you about this order: when it is ready, a change to its pickup time, and nothing else. We never share your number for marketing. You can opt out at any time by replying STOP. Message and data rates may apply. Consent is not a condition of any order.";

/** Every opt in prop on, in the bakery's own words. */
const serviceShape = {
	splitName: true,
	phone: "required" as const,
	address: {
		provider: exampleProvider(),
		attribution: "Suggestions by Example Maps",
		states: ["CO", "WY", "NM"],
	},
	services: ["Sandwich loaves", "Celebration cakes", "Wholesale", "Catering"],
	consent: {
		text: consentText,
		links: [
			{ label: "Terms", href: "/terms" },
			{ label: "Privacy policy", href: "/privacy" },
		],
	},
	labels: {
		addressSearch: "Delivery address",
		services: "What can we bake for you?",
		servicesHint: "(check all that apply)",
		servicesCount: (count) => `${count} kinds chosen`,
		message: "Tell us about the order",
	},
	placeholders: { addressSearch: "Start typing your address", services: "Choose any" },
	errorSummary: (count) =>
		count === 1
			? "One thing needs fixing before we can send this."
			: `${count} things need fixing before we can send this.`,
	footnote: (
		<>
			Need it today? <a href="tel:+15555550142">Call (555) 555-0142</a>
		</>
	),
	topics: undefined,
} satisfies Partial<ContactFormProps>;

const thanks: ContactFormProps["thanks"] = {
	title: (values) => `We have your order, ${values.firstName}.`,
	lead: (values) => `A copy is on its way to ${values.email}.`,
	summary: { address: "Deliver to", contact: "Reach you" },
	stepsHeading: "What happens next",
	steps: ["You get an email with a copy of the order.", "We call within a day to settle the date."],
};

async function fillService(canvas: Canvas, userEvent: User) {
	await userEvent.type(canvas.getByLabelText("First name"), "Robin");
	await userEvent.type(canvas.getByLabelText("Last name"), "Ash");
	await userEvent.type(canvas.getByLabelText("Phone"), "(555) 555-0199");
	await userEvent.type(canvas.getByLabelText("Email"), "robin@example.com");
	await userEvent.type(canvas.getByLabelText("Tell us about the order"), "Two tiers, lemon.");
}

/**
 * The whole shape: a split name, a phone beside the email, the address
 * search over the four address fields, the services picker, and the
 * consent line. A pick fills the fields, and the relay gets every new key
 * beside the five it always got.
 */
export const ServiceBusiness: Story = {
	args: serviceShape,
	play: async ({ canvas, userEvent, step }) => {
		await step("the names share a line, as do the phone and the email", async () => {
			const first = canvas.getByLabelText("First name").getBoundingClientRect();
			const last = canvas.getByLabelText("Last name").getBoundingClientRect();
			await expect(Math.round(first.top)).toBe(Math.round(last.top));
			const phone = canvas.getByLabelText("Phone").getBoundingClientRect();
			const email = canvas.getByLabelText("Email").getBoundingClientRect();
			await expect(Math.round(phone.top)).toBe(Math.round(email.top));
		});
		await step("filled in", async () => {
			await fillService(canvas, userEvent);
		});
		await step("a picked address fills street, city, state, and ZIP", async () => {
			await userEvent.type(canvas.getByRole("combobox", { name: /Delivery address/ }), "Cedar");
			await userEvent.click(await canvas.findByRole("option", { name: /4180 Cedar Hollow Road/ }));
			await waitFor(() =>
				expect(canvas.getByLabelText("Street address")).toHaveValue("4180 Cedar Hollow Road"),
			);
			await expect(canvas.getByLabelText("City")).toHaveValue("Fairhaven");
			await expect(canvas.getByLabelText("State")).toHaveValue("WY");
			await expect(canvas.getByLabelText("ZIP")).toHaveValue("82000");
		});
		await step("two services chosen, and the consent ticked", async () => {
			await userEvent.click(canvas.getByRole("button", { name: /What can we bake/ }));
			await layerOpened(() => canvas.getByRole("dialog", { name: /What can we bake/ }));
			await userEvent.click(canvas.getByRole("checkbox", { name: "Celebration cakes" }));
			await userEvent.click(canvas.getByRole("checkbox", { name: "Catering" }));
			await userEvent.keyboard("{Escape}");
			await userEvent.click(canvas.getByRole("checkbox", { name: /By checking this box/ }));
		});
		await step("sent: the relay gets the five keys and every new one", async () => {
			await userEvent.click(send(canvas));
			await waitFor(() => expect(relay).toHaveBeenCalledOnce());
			await expect(sent()).toEqual({
				name: "Robin Ash",
				email: "robin@example.com",
				topic: "Celebration cakes, Catering",
				message: "Two tiers, lemon.",
				company: "",
				firstName: "Robin",
				lastName: "Ash",
				phone: "(555) 555-0199",
				address: { street: "4180 Cedar Hollow Road", city: "Fairhaven", state: "WY", zip: "82000" },
				services: ["Celebration cakes", "Catering"],
				consent: true,
				submissionID: expect.any(String),
			});
			await expect(onLead).toHaveBeenCalledOnce();
		});
		await step("by default the thanks shows over the cleared form", async () => {
			await expect(await canvas.findByText(/Thank you. We answer within a day/)).toBeVisible();
			await expect(canvas.getByLabelText("Street address")).toHaveValue("");
			await expect(canvas.getByRole("button", { name: /What can we bake/ })).toHaveTextContent(
				"Choose any",
			);
		});
	},
};

/**
 * Sent empty: a count of the fields to fix over the form, a message under
 * each, focus on the first, and nothing sent. A bad phone is refused on its
 * own once the rest is right.
 */
export const ServiceBusinessRefused: Story = {
	args: serviceShape,
	play: async ({ canvas, userEvent, step }) => {
		await step("sent empty", async () => {
			await userEvent.click(send(canvas));
			await expect(canvas.getByRole("alert")).toHaveTextContent(
				"5 things need fixing before we can send this.",
			);
			await expect(canvas.getByLabelText("First name")).toHaveFocus();
			await expect(canvas.getByLabelText("Phone")).toHaveAccessibleDescription(
				"Please enter a phone number with its area code.",
			);
			await expect(canvas.getByLabelText("Street address")).not.toHaveAttribute("aria-invalid");
			await expect(relay).not.toHaveBeenCalled();
		});
		await step("all but the phone fixed: one thing, and focus on the phone", async () => {
			await fillService(canvas, userEvent);
			await userEvent.clear(canvas.getByLabelText("Phone"));
			await userEvent.type(canvas.getByLabelText("Phone"), "555-0199");
			await userEvent.click(send(canvas));
			await expect(canvas.getByRole("alert")).toHaveTextContent(
				"One thing needs fixing before we can send this.",
			);
			await expect(canvas.getByLabelText("Phone")).toHaveFocus();
			await expect(relay).not.toHaveBeenCalled();
		});
	},
};

/**
 * With `thanks`, the form is replaced once sent: the heading greets by
 * name and takes focus, what was sent is read back in a fold, the next steps follow,
 * and Send another message brings back an empty form, focus on its first
 * field.
 */
export const ServiceBusinessThanks: Story = {
	args: { ...serviceShape, thanks },
	play: async ({ canvas, userEvent, step }) => {
		await step("filled in, with an address typed by hand, and sent", async () => {
			await fillService(canvas, userEvent);
			await userEvent.type(canvas.getByLabelText("Street address"), "418 Alder Street");
			await userEvent.type(canvas.getByLabelText("City"), "Fairhaven");
			await userEvent.type(canvas.getByLabelText("ZIP"), "80000");
			await userEvent.click(send(canvas));
		});
		await step("the thanks replaces the form, its heading focused", async () => {
			const title = await canvas.findByRole("heading", { name: "We have your order, Robin." });
			await expect(title).toHaveFocus();
			await expect(canvas.queryByRole("button", { name: /Send Message/ })).toBeNull();
			await expect(canvas.getByText("A copy is on its way to robin@example.com.")).toBeVisible();
		});
		await step("what was sent, folded until opened, and what happens next", async () => {
			await expect(canvas.getByText("Deliver to")).not.toBeVisible();
			await userEvent.click(canvas.getByText("What you sent"));
			await expect(canvas.getByText("Deliver to")).toBeVisible();
			await expect(canvas.getByText("418 Alder Street, Fairhaven, CO 80000")).toBeVisible();
			// The visitor's number and address, read back as links (Component Rules 17).
			await expect(canvas.getByRole("link", { name: "(555) 555-0199" })).toHaveAttribute(
				"href",
				"tel:+15555550199",
			);
			await expect(canvas.getByRole("link", { name: "robin@example.com" })).toHaveAttribute(
				"href",
				"mailto:robin@example.com",
			);
			await expect(canvas.queryByText("Services")).toBeNull();
			await expect(canvas.getByRole("heading", { name: "What happens next" })).toBeVisible();
			await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
		});
		await step("Send another message brings the form back, empty", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Send another message" }));
			await waitFor(() => expect(canvas.getByLabelText("First name")).toHaveFocus());
			await expect(canvas.getByLabelText("First name")).toHaveValue("");
			await expect(canvas.getByLabelText("Street address")).toHaveValue("");
		});
	},
};

/**
 * The consent line shows two lines and a Show more; opened, the whole
 * wording and its links show. The checkbox is named by every word either way.
 */
export const ConsentOpens: Story = {
	args: serviceShape,
	play: async ({ canvas, userEvent }) => {
		const box = canvas.getByRole("checkbox", { name: /By checking this box/ });
		await expect(box).toHaveAccessibleName(consentText);
		await expect(canvas.queryByRole("link", { name: "Terms" })).toBeNull();
		const more = canvas.getByRole("button", { name: "Show more" });
		await expect(more).toHaveAttribute("aria-expanded", "false");
		await userEvent.click(more);
		await expect(more).toHaveAttribute("aria-expanded", "true");
		await expect(canvas.getByRole("link", { name: "Privacy policy" })).toHaveAttribute(
			"href",
			"/privacy",
		);
		await expect(box).not.toBeChecked();
	},
};

/** An address with no provider: the four fields alone, the street marked optional. */
export const AddressWithoutSearch: Story = {
	args: { address: {}, phone: "optional" },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("combobox", { name: /address/i })).toBeNull();
		await expect(canvas.getByLabelText(/Street address/)).toHaveAccessibleName(
			"Street address (optional)",
		);
		await expect(canvas.getByLabelText(/Phone/)).toHaveAccessibleName("Phone (optional)");
		await expect(canvas.getByLabelText("State")).toHaveValue("");
	},
};

/** The whole shape on a phone: one field to a line, and the page never scrolls sideways. */
export const ServiceBusinessPhone: Story = {
	args: serviceShape,
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const first = canvas.getByLabelText("First name").getBoundingClientRect();
		const last = canvas.getByLabelText("Last name").getBoundingClientRect();
		await expect(last.top).toBeGreaterThan(first.bottom);
		const city = canvas.getByLabelText("City").getBoundingClientRect();
		const zip = canvas.getByLabelText("ZIP").getBoundingClientRect();
		await expect(Math.round(zip.right)).toBeLessThanOrEqual(Math.round(window.innerWidth));
		await expect(city.width).toBeGreaterThan(0);
		await expectNoSidewaysScroll();
	},
};

/** The thanks on a phone: the read back wraps and the page never scrolls sideways. */
export const ServiceBusinessThanksPhone: Story = {
	args: { ...serviceShape, thanks },
	globals: pin("phone"),
	play: async ({ canvas, userEvent }) => {
		await fillService(canvas, userEvent);
		await userEvent.click(send(canvas));
		await canvas.findByRole("heading", { name: "We have your order, Robin." });
		await expectNoSidewaysScroll();
	},
};

/** Sends the plain form and waits for the thanks's heading. */
async function sendForThanks(canvas: Canvas, userEvent: User, title: string) {
	await fillIn(canvas, userEvent);
	await userEvent.click(send(canvas));
	return canvas.findByRole("heading", { name: title });
}

const stepWords = (count: number) =>
	Array.from({ length: count }, (_, at) =>
		at % 3 === 2
			? `Step ${at + 1}: a longer step, so a line wraps under its own words and never under its number.`
			: `Step ${at + 1} of what happens next.`,
	);

/** A thanks with this many steps under "What happens next". */
const withSteps = (count: number): ContactFormProps["thanks"] => ({
	title: "Thank you",
	stepsHeading: "What happens next",
	steps: stepWords(count),
});

/** Each step's number and the start of its words, as drawn. */
const stepBoxes = (canvas: Canvas) =>
	within(canvas.getByRole("list"))
		.getAllByRole("listitem")
		.map((item) => ({
			number: (item.firstElementChild as HTMLElement).getBoundingClientRect(),
			words: (item.lastElementChild as HTMLElement).getBoundingClientRect(),
		}));

/** Every step's words start on one line, whatever its number's digits. */
async function expectStepsAligned(canvas: Canvas, count: number) {
	const boxes = stepBoxes(canvas);
	await expect(boxes).toHaveLength(count);
	const left = Math.round(boxes[0]?.words.left ?? 0);
	for (const box of boxes) {
		await expect(Math.round(box.words.left)).toBe(left);
		// A circle wide enough for its digits: as wide as it is tall.
		await expect(Math.round(box.number.width)).toBe(Math.round(box.number.height));
	}
}

/**
 * No steps: an empty list draws neither the steps' heading nor a list, so
 * the thanks is the band and its buttons.
 */
export const ThanksWithoutSteps: Story = {
	args: { thanks: { title: "Thank you", stepsHeading: "What happens next", steps: [] } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expect(canvas.queryByRole("heading", { name: "What happens next" })).toBeNull();
		await expect(canvas.queryByRole("list")).toBeNull();
	},
};

/** One step, numbered, under its heading. */
export const ThanksOneStep: Story = {
	args: { thanks: withSteps(1) },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expect(canvas.getByRole("heading", { name: "What happens next" })).toBeVisible();
		await expectStepsAligned(canvas, 1);
	},
};

/** Four steps, the third long enough to wrap under its own words. */
export const ThanksFourSteps: Story = {
	args: { thanks: withSteps(4) },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expectStepsAligned(canvas, 4);
	},
};

/** Nine steps: the number of steps is the site's to choose. */
export const ThanksNineSteps: Story = {
	args: { thanks: withSteps(9) },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expectStepsAligned(canvas, 9);
	},
};

/** Twelve steps: a two digit number keeps its circle, and the words keep their line. */
export const ThanksTwelveSteps: Story = {
	args: { thanks: withSteps(12) },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expectStepsAligned(canvas, 12);
		const last = within(canvas.getByRole("list")).getAllByRole("listitem").at(-1) as HTMLElement;
		const number = last.firstElementChild as HTMLElement;
		await expect(number).toHaveTextContent("12");
		await expect(number.scrollWidth).toBeLessThanOrEqual(number.clientWidth);
	},
};

/** Twelve steps on a phone: the words wrap beside their numbers, never sideways. */
export const ThanksTwelveStepsPhone: Story = {
	args: { thanks: withSteps(12) },
	globals: pin("phone"),
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expectStepsAligned(canvas, 12);
		await expectNoSidewaysScroll();
	},
};

const threeActions = [
	{ label: "See how it works", href: "/how-it-works" },
	{ label: "Read the writing", href: "/writing" },
	{ label: "Meet the person", href: "/person" },
];

/** The buttons under the thanks, in the order drawn. */
const buttonRow = (canvas: Canvas) =>
	Array.from(
		canvas
			.getByRole("heading", { name: "Thank you" })
			.closest(".form-thanks")
			?.querySelectorAll(".form-thanks-actions > *") ?? [],
	) as HTMLElement[];

/** No actions and `again: false`: no row of buttons at all. */
export const ThanksNoButtons: Story = {
	args: { thanks: { title: "Thank you", summary: false, again: false } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expect(canvas.queryByRole("button")).toBeNull();
		await expect(canvas.queryByRole("link")).toBeNull();
		await expect(buttonRow(canvas)).toHaveLength(0);
	},
};

/** By default, Send another message alone, which brings the form back. */
export const ThanksSendAnotherOnly: Story = {
	args: { thanks: { title: "Thank you", summary: false } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expect(buttonRow(canvas).map((button) => button.textContent)).toEqual([
			"Send another message",
		]);
		await userEvent.click(canvas.getByRole("button", { name: "Send another message" }));
		await waitFor(() => expect(canvas.getByLabelText("Your name")).toHaveFocus());
	},
};

/** One action, primary, beside Send another message. */
export const ThanksOneAction: Story = {
	args: { thanks: { title: "Thank you", summary: false, actions: threeActions.slice(0, 1) } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		await expect(row).toHaveLength(2);
		await expect(row[0]).toHaveAccessibleName("See how it works");
		await expect(row[0]).toHaveAttribute("href", "/how-it-works");
		await expect(row[0]).toHaveClass("btn-primary");
		await expect(row[1]).toHaveClass("btn-ghost");
		// One row: the two sit side by side.
		await expect(Math.round(row[0]?.getBoundingClientRect().top ?? 0)).toBe(
			Math.round(row[1]?.getBoundingClientRect().top ?? 1),
		);
	},
};

/** One action and no Send another: a lone primary. */
export const ThanksOneActionAlone: Story = {
	args: {
		thanks: { title: "Thank you", summary: false, actions: threeActions.slice(0, 1), again: false },
	},
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		await expect(row).toHaveLength(1);
		await expect(row[0]).toHaveClass("btn-primary");
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** Two actions and Send another: the primary, the secondary, then Send another. */
export const ThanksTwoActionsAndAnother: Story = {
	args: { thanks: { title: "Thank you", summary: false, actions: threeActions.slice(0, 2) } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		await expect(row.map((button) => button.textContent?.replace("→", "").trim())).toEqual([
			"See how it works",
			"Read the writing",
			"Send another message",
		]);
		await expect(row.map((button) => button.classList.contains("btn-primary"))).toEqual([
			true,
			false,
			false,
		]);
	},
};

/** Two actions, no Send another: the first primary, the second secondary. */
export const ThanksTwoActions: Story = {
	args: {
		thanks: { title: "Thank you", summary: false, actions: threeActions.slice(0, 2), again: false },
	},
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		await expect(row.map((button) => button.getAttribute("href"))).toEqual([
			"/how-it-works",
			"/writing",
		]);
		await expect(row[1]).toHaveClass("btn-ghost");
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** Three actions and Send another, the second set primary by its own look. */
export const ThanksThreeActions: Story = {
	args: {
		thanks: {
			title: "Thank you",
			summary: false,
			actions: [
				threeActions[0] as (typeof threeActions)[number],
				{ ...(threeActions[1] as (typeof threeActions)[number]), variant: "primary" },
				threeActions[2] as (typeof threeActions)[number],
			],
		},
	},
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		await expect(row).toHaveLength(4);
		await expect(row.map((button) => button.classList.contains("btn-primary"))).toEqual([
			true,
			true,
			false,
			false,
		]);
		await expect(row[3]).toHaveAccessibleName("Send another message");
	},
};

/** Three actions and no Send another: the row holds the three alone, in order. */
export const ThanksThreeActionsAlone: Story = {
	args: { thanks: { title: "Thank you", summary: false, actions: threeActions, again: false } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		await expect(row.map((button) => button.getAttribute("href"))).toEqual([
			"/how-it-works",
			"/writing",
			"/person",
		]);
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** Three actions and Send another on a phone: each a full width line, in order. */
export const ThanksThreeActionsPhone: Story = {
	args: { thanks: { title: "Thank you", summary: false, actions: threeActions } },
	globals: pin("phone"),
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		const row = buttonRow(canvas);
		const rowBox = ((row[0] as HTMLElement).parentElement as HTMLElement).getBoundingClientRect();
		let above = 0;
		for (const button of row) {
			const box = button.getBoundingClientRect();
			await expect(Math.round(box.width)).toBe(Math.round(rowBox.width));
			await expect(box.top).toBeGreaterThanOrEqual(above);
			above = box.bottom;
		}
		await expectNoSidewaysScroll();
	},
};

/**
 * What was sent folds under the band, closed: the fold is a native details
 * element, so its label is a control a keyboard opens and a screen reader
 * hears as collapsed or expanded.
 */
export const ThanksFoldOpens: Story = {
	args: { thanks: { title: "Thank you", summary: { topic: "Topic", contact: "Reply to" } } },
	play: async ({ canvas, userEvent, step }) => {
		const title = await sendForThanks(canvas, userEvent, "Thank you");
		const fold = canvas.getByText("What you sent").closest("details") as HTMLDetailsElement;
		await step("closed at first, the rows out of sight", async () => {
			await expect(title).toHaveFocus();
			await expect(fold.open).toBe(false);
			await expect(canvas.getByText("A cake")).not.toBeVisible();
		});
		await step("the keyboard reaches the fold's label, which opens it", async () => {
			// Tab from the focused heading lands on the fold's label, a native
			// summary, which the browser itself opens on Enter or Space.
			const label = fold.querySelector("summary") as HTMLElement;
			await userEvent.tab();
			await expect(label).toHaveFocus();
			await userEvent.click(label);
			await waitFor(() => expect(fold.open).toBe(true));
			await expect(canvas.getByText("A cake")).toBeVisible();
			await expect(canvas.getByRole("link", { name: "robin@example.com" })).toBeVisible();
		});
		await step("and closes it again", async () => {
			await userEvent.click(fold.querySelector("summary") as HTMLElement);
			await waitFor(() => expect(fold.open).toBe(false));
		});
	},
};

/** With nothing to read back, no fold is drawn. */
export const ThanksWithoutSummary: Story = {
	args: { thanks: { title: "Thank you", summary: false } },
	play: async ({ canvas, userEvent }) => {
		await sendForThanks(canvas, userEvent, "Thank you");
		await expect(canvas.queryByText("What you sent")).toBeNull();
		await expect(
			canvas
				.getByRole("heading", { name: "Thank you" })
				.closest(".form-thanks")
				?.querySelector("details"),
		).toBeNull();
	},
};

/**
 * Unset, the error tokens read exactly what they always did: the message in
 * the primary's ink, the border in the deep primary, the count on the tint.
 */
export const ErrorsInTheDefaultColors: Story = {
	args: { errorSummary: true },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(send(canvas));
		// The email field, not the focused name, so no focus ring colors its border.
		const name = canvas.getByLabelText("Email");
		await settled();
		const message = canvas.getByText("Please enter your name.");
		const alert = canvas.getByRole("alert");
		await expect(getComputedStyle(message).color).toBe(
			resolvedColor(message, "var(--primary-ink, var(--primary))"),
		);
		await expect(getComputedStyle(name).borderTopColor).toBe(
			resolvedColor(message, "var(--primary-deep)"),
		);
		await expect(getComputedStyle(alert).backgroundColor).toBe(
			resolvedColor(alert, "var(--primary-tint)"),
		);
	},
};

/**
 * A theme that sets its errors in the tone palette's bad, through the three
 * error tokens: the message, the refused border, and the count all follow.
 */
export const ErrorsInTheThemesColors: Story = {
	args: { errorSummary: true },
	decorators: [
		(Story) => (
			<div
				style={
					{
						"--field-error": "var(--tone-bad)",
						"--field-error-border": "var(--tone-bad)",
						"--field-error-bg": "var(--tone-bad-bg)",
					} as CSSProperties
				}
			>
				<Story />
			</div>
		),
	],
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(send(canvas));
		// The email field, not the focused name, so no focus ring colors its border.
		const name = canvas.getByLabelText("Email");
		await settled();
		const message = canvas.getByText("Please enter your name.");
		const alert = canvas.getByRole("alert");
		const bad = resolvedColor(message, "var(--tone-bad)");
		await expect(bad).not.toBe(resolvedColor(message, "var(--primary-ink, var(--primary))"));
		await expect(getComputedStyle(message).color).toBe(bad);
		await expect(getComputedStyle(alert).color).toBe(bad);
		await expect(getComputedStyle(name).borderTopColor).toBe(bad);
		await expect(getComputedStyle(alert).backgroundColor).toBe(
			resolvedColor(alert, "var(--tone-bad-bg)"),
		);
	},
};

/**
 * The error tokens' type and border, unset: the message at 0.82rem in the
 * inherited weight, the refused border 1.5px, as before 8.5.0.
 */
export const ErrorTypeDefault: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(send(canvas));
		await settled();
		const message = getComputedStyle(canvas.getByText("Please enter your name."));
		await expect(message.fontSize).toBe(`${0.82 * 16}px`);
		// The refused border keeps every field's own width (1.5px, which a
		// one to one screen draws as 1px): the topic select is never refused.
		await expect(getComputedStyle(canvas.getByLabelText("Email")).borderTopWidth).toBe(
			getComputedStyle(canvas.getByLabelText("What can we help with?")).borderTopWidth,
		);
	},
};

/** A design's error type: the message larger and bold, the refused border 2px. */
export const ErrorTypeTokens: Story = {
	decorators: [
		(Story) => (
			<div
				style={
					{
						"--field-error-size": "14.5px",
						"--field-error-weight": "700",
						"--field-error-border-width": "2px",
					} as CSSProperties
				}
			>
				<Story />
			</div>
		),
	],
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(send(canvas));
		await settled();
		const message = getComputedStyle(canvas.getByText("Please enter your name."));
		await expect(message.fontSize).toBe("14.5px");
		await expect(message.fontWeight).toBe("700");
		await expect(getComputedStyle(canvas.getByLabelText("Email")).borderTopWidth).toBe("2px");
	},
};

/** The footnote by class, as it was inline: 0.82rem, 14px above, its link the line's own color. */
export const FootnoteDefault: Story = {
	args: {
		footnote: (
			<>
				Need it today? <a href="tel:+15555550142">Call (555) 555-0142</a>
			</>
		),
	},
	play: async ({ canvas }) => {
		const line = canvas.getByText(/Need it today/);
		const link = canvas.getByRole("link", { name: "Call (555) 555-0142" });
		await expect(line).not.toHaveAttribute("style");
		await expect(getComputedStyle(line).fontSize).toBe(`${0.82 * 16}px`);
		await expect(getComputedStyle(line).marginTop).toBe("14px");
		await expect(getComputedStyle(link).color).toBe(getComputedStyle(line).color);
	},
};

/** A design's footnote: centered, its link bold in the primary's ink. */
export const FootnoteTokens: Story = {
	args: FootnoteDefault.args,
	decorators: [
		(Story) => (
			<div
				style={
					{
						"--form-footnote-align": "center",
						"--form-footnote-link-weight": "700",
						"--form-footnote-link-color": "var(--primary-ink, var(--primary))",
					} as CSSProperties
				}
			>
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		const line = canvas.getByText(/Need it today/);
		const link = canvas.getByRole("link", { name: "Call (555) 555-0142" });
		await expect(getComputedStyle(line).textAlign).toBe("center");
		await expect(getComputedStyle(link).fontWeight).toBe("700");
		await expect(getComputedStyle(link).color).toBe(
			resolvedColor(line, "var(--primary-ink, var(--primary))"),
		);
	},
};

/**
 * The consent with Show more at the end of its one clamped line: the
 * checkbox is named by the wording alone, and the control sits on the
 * line's end, over a fade of the form's ground.
 */
export const ConsentInline: Story = {
	args: { ...serviceShape, consent: { ...serviceShape.consent, lines: 1, inline: true } },
	play: async ({ canvas, userEvent }) => {
		const box = canvas.getByRole("checkbox", { name: /By checking this box/ });
		await expect(box).toHaveAccessibleName(consentText);
		const words = canvas.getByText(/By checking this box/);
		const more = canvas.getByRole("button", { name: "Show more" });
		const wordsBox = words.getBoundingClientRect();
		const moreBox = more.getBoundingClientRect();
		await expect(Math.round(moreBox.bottom)).toBe(Math.round(wordsBox.bottom));
		await expect(Math.round(moreBox.right)).toBe(Math.round(wordsBox.right));
		await userEvent.click(more);
		const less = canvas.getByRole("button", { name: "Show less" });
		await expect(less.getBoundingClientRect().top).toBeLessThan(
			words.getBoundingClientRect().bottom,
		);
		await expect(box).toHaveAccessibleName(consentText);
	},
};

/** A thanks with `lead: false` draws no lead at all, not an empty line. */
export const ThanksWithoutLead: Story = {
	args: { thanks: { title: "We have it.", lead: false } },
	play: async ({ canvas, userEvent }) => {
		await fillIn(canvas, userEvent);
		await userEvent.click(send(canvas));
		const title = await canvas.findByRole("heading", { name: "We have it." });
		await expect(canvas.queryByText(/Thank you. We answer within a day/)).toBeNull();
		await expect(title.nextElementSibling?.tagName).not.toBe("P");
	},
};

/** The footnote's size by token. */
export const FootnoteSize: Story = {
	args: FootnoteDefault.args,
	decorators: [
		(Story) => (
			<div style={{ "--form-footnote-size": "14.5px" } as CSSProperties}>
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		await expect(getComputedStyle(canvas.getByText(/Need it today/)).fontSize).toBe("14.5px");
	},
};

/**
 * The fields' padding by token, the pickers with them, so a form stays
 * even: a text field, the services button, and the address search alike
 * (the search keeps its room for the pin).
 */
export const FieldPadding: Story = {
	args: serviceShape,
	decorators: [
		(Story) => (
			<div
				style={
					{ "--field-padding-block": "10px", "--field-padding-inline": "12px" } as CSSProperties
				}
			>
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		const name = getComputedStyle(canvas.getByLabelText("First name"));
		const services = getComputedStyle(canvas.getByRole("button", { name: /What can we bake/ }));
		const search = getComputedStyle(canvas.getByRole("combobox", { name: /Delivery address/ }));
		for (const field of [name, services, search]) {
			await expect(field.paddingTop).toBe("10px");
			await expect(field.paddingRight).toBe("12px");
		}
		await expect(name.paddingLeft).toBe("12px");
		await expect(services.paddingLeft).toBe("12px");
		await expect(search.paddingLeft).toBe("44px");
	},
};
