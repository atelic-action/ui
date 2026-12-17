import { Check } from "lucide-react";
import {
	type FormEvent,
	type ReactNode,
	type RefObject,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { MultiSelect } from "../components/MultiSelect";
import { TURNSTILE_TOKEN_KEY } from "../forms/guard";
import type { Source } from "../forms/source";
import {
	addressLine,
	type ContactFormField,
	type ContactFormRefusals,
	type ContactFormShape,
	type ContactFormValues,
	checkContactForm,
	contactFormBody,
	firstRefused,
	isZIP,
	readContactForm,
} from "../lib/contactForm";
import { type GooglePlacesOptions, googlePlacesProvider } from "../lib/googlePlaces";
import { isTrapDrop, TRAP_FIELD, TRAP_INPUT_PROPS, TRAP_LABEL } from "../lib/honeypot";
import { newTabProps } from "../lib/newTabProps";
import { revealInView } from "../lib/revealInView";
import { type HeldSubmission, SUBMISSION_ID_KEY, submissionIDFor } from "../lib/submissionId";
import { trackEvent } from "../lib/trackEvent";
import {
	challengeRefusal,
	challengeUnanswered,
	TurnstileChallengeFailed,
	type TurnstileTheme,
	useTurnstile,
} from "../lib/turnstile";
import { reportError } from "../monitoring/catcher";
import {
	type AddressParts,
	type AddressProvider,
	AddressSearch,
} from "../primitives/AddressSearch";
import { Button } from "../primitives/Button";
import { EmailLink } from "../primitives/EmailLink";
import { ExpandableText } from "../primitives/ExpandableText";
import { GoogleMapsAttribution } from "../primitives/GoogleMapsAttribution";
import { PhoneLink } from "../primitives/PhoneLink";
import { SourceSelector } from "../primitives/SourceSelector";
import { useWithBase } from "../routing/BasePathProvider";

/** Every word the form draws that is not a visitor's, each with a neutral default. */
export interface ContactFormLabels {
	name: string;
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
	topic: string;
	message: string;
	/** The address search's label, when the form has a provider. */
	addressSearch: string;
	street: string;
	city: string;
	state: string;
	zip: string;
	services: string;
	/** Beside the services label, such as "(check all that apply)". None by default. */
	servicesHint?: string;
	/** Beside the label of an optional phone and an optional address. */
	optional: string;
	/** The services button's words for more chosen than it lists. */
	servicesCount: (count: number) => string;
	/** The address suggestions' accessible name. */
	suggestions: string;
	showMore: string;
	showLess: string;
	submit: string;
	sending: string;
}

/** A field the form draws as a text input, every refusable field but the Source Selector. */
type TextField = Exclude<ContactFormField, "source">;

/**
 * A placeholder for each text field that takes one; none by default but the
 * two pickers'. The Source Selector's empty row is its `Source`'s own.
 */
export type ContactFormPlaceholders = Partial<
	Record<Exclude<TextField, "state"> | "addressSearch" | "services", string>
>;

/** The property address block: an optional search over street, city, state, and ZIP. */
export interface ContactFormAddress {
	/** Refuse a send without every part and a ZIP code. Optional by default. */
	required?: boolean;
	/** Looks addresses up as they are typed and fills the four fields; without it, the fields stand alone. */
	provider?: AddressProvider;
	/**
	 * A Maps JavaScript API key: the search then offers Google's addresses
	 * (`googlePlacesProvider`) under the "Google Maps" attribution Google's
	 * terms ask for. `provider` wins when both are given; with neither, the
	 * fields stand alone.
	 */
	googlePlacesKey?: string;
	/** Google's options beside the key: the countries, a point to prefer, the types, the language. */
	googlePlacesOptions?: Omit<GooglePlacesOptions, "apiKey">;
	/** Under the suggestions, for a provider whose terms ask for it; with `googlePlacesKey`, Google's by default. */
	attribution?: ReactNode;
	/** Draws the state as a select of these; a text field when left out. */
	states?: string[];
	/** The state chosen before anyone picks; the first of `states` when left out. */
	defaultState?: string;
}

/** A consent checkbox under the message, its words cut short behind Show more. */
export interface ContactFormConsent {
	/** The consent wording, verbatim, as prose: it is the checkbox's whole label. */
	text: ReactNode;
	/** Links shown once the wording is opened (terms, privacy policy). */
	links?: { label: string; href: string; newTab?: boolean }[];
	/** The lines shown while closed. Defaults to 2. */
	lines?: number;
	/** Show more at the end of the last line rather than under the wording (`ExpandableText`'s `inline`). */
	inline?: boolean;
}

/** What `onError` is told of a failed send beside the endpoint's words. */
export interface ContactFormFailure {
	/**
	 * Stopped as a bot's: a 403 from the guard, a rate limit's 429, or a
	 * spam check that failed or gave no answer, which posts nothing.
	 */
	blocked: boolean;
}

/**
 * What the endpoint said of a send beside its success, handed to the
 * thanks's words: whether a copy went back to the visitor (9.2.0), so a
 * site says "a copy is on its way" only when one is.
 */
export interface ContactFormSent {
	receipt: boolean;
}

/** Words of the thanks: fixed, or a function of what was sent and what the endpoint said. */
export type ContactThanksWords =
	| ReactNode
	| ((values: ContactFormValues, sent: ContactFormSent) => ReactNode);

/** The thanks that replaces the form once a message is sent. */
export interface ContactFormThanks {
	/** The heading; a function of what was sent, to greet by name. */
	title: ContactThanksWords;
	/**
	 * The line under it. Defaults to the form's `successMessage`; `null` or
	 * `false` draws none, no element at all. A function is handed whether a
	 * receipt went to the visitor beside what was sent.
	 */
	lead?: ContactThanksWords;
	/**
	 * What was sent, read back: the labels of its rows (services, topic,
	 * address, and how to reach the visitor), or false for none. Shown by
	 * default, each row only when the form drew its field and it was filled.
	 */
	summary?: false | Partial<Record<"services" | "topic" | "address" | "contact", string>>;
	/** The steps that follow, as a numbered list. */
	steps?: string[];
	/** The heading over the steps. */
	stepsHeading?: string;
	/** The words of the control that brings the form back. */
	again?: string;
	/** The level the heading is read at. Defaults to 3. */
	headingLevel?: 2 | 3 | 4 | 5;
}

export interface ContactFormProps {
	/**
	 * POST target for a real form backend (e.g. "/api/contact"). The body is
	 * JSON: { name, email, topic, message, company } where company is the
	 * spam trap's value (its input is named `leave-empty`, so autofill skips
	 * it) and must be relayed verbatim. Those five keys are always
	 * there, so a relay that reads only them keeps working whatever else the
	 * form draws: with `splitName`, `name` is the first and last joined, and
	 * with `services`, `topic` is the chosen services joined by commas. Each
	 * opt in field adds its own keys only when it is drawn: `firstName` and
	 * `lastName`; `phone`; `address`, { street, city, state, zip }; `services`,
	 * an array of the chosen values; `consent`, a boolean; `source`, the
	 * Source Selector's answer; and `turnstile`, the guard's token. Every send
	 * also carries `submissionID` (left out only where the browser has no
	 * `crypto.randomUUID`, as on plain http), one UUID per fill, kept while the words
	 * sent stay the same and made anew once any field changes, a send goes
	 * through, or the endpoint says every destination refused it, so a
	 * resubmit after a timeout reaches the office once
	 * (`lib/submissionId`). When omitted, the form falls back to a mailto
	 * handoff via toEmail.
	 */
	endpoint?: string;
	/** Destination inbox for the mailto fallback (required without endpoint). */
	toEmail?: string;
	/** Options for the topic select; no select when left out, or when `services` is set. */
	topics?: string[];
	/** Message shown after a successful submit (or after the mail draft opens). */
	successMessage: string;
	/**
	 * Message shown when the endpoint submission fails: no answer, or any failed
	 * answer not named below (a 502, a 500).
	 * A 400 shows the endpoint's own words for what to fix in its place,
	 * since trying again would not help, and a send stopped as a bot's (a
	 * 403 from the guard, any 429, or a spam check that failed or gave no
	 * answer) shows `blockedMessage`. Whichever it is shows right over the
	 * send button, where the visitor is looking, and is scrolled into view
	 * when any of it is out of view (11.0.0).
	 */
	errorMessage?: string;
	/**
	 * Called once each time a send fails (the endpoint answered a failure, or
	 * never answered), so a site can say so its own way, in a toast. Passed
	 * the endpoint's own words when it refused what was written (a field over
	 * its limit), which are the visitor's to read, and nothing otherwise.
	 * The second argument says whether the send was stopped as a bot's
	 * (`blocked`: a 403 from the guard, a rate limit's 429, or a spam check
	 * that failed or gave no answer, which posts nothing), so a site
	 * that shows failures itself can say "call us instead" rather than "try
	 * again" (9.2.0). The form's own message still shows unless
	 * `inlineError` is false. A throw from it is swallowed.
	 */
	onError?: (refusal: string | undefined, failure: ContactFormFailure) => void;
	/**
	 * False keeps the form's own failure message off, for a site that shows a
	 * failure itself through `onError`. Without an `onError` a visitor would
	 * be told nothing, so it is only read beside one. Defaults to true.
	 */
	inlineError?: boolean;
	/** Small footer line under the submit button. */
	footnote?: ReactNode;
	/**
	 * Called once for each human submission the endpoint accepted: never on a
	 * press of the button, a failed send, a spam trap the endpoint drops (a
	 * filled trap sent with no guard token, which only a form running no
	 * check sends; one sent with a token may be passed and delivered, and
	 * counts), or the mailto handoff. Defaults to the GA4 `generate_lead` event with
	 * `form_name: "contact"`, a silent no op on a page without the Google tag.
	 * It is passed nothing, so no personal data can ride along.
	 */
	onLead?: () => void;
	/** First and last name as two fields, side by side, in place of the one name. */
	splitName?: boolean;
	/** A phone field beside the email, optional or required. None when left out. */
	phone?: "optional" | "required";
	/** The property address: street, city, state, and ZIP, under an address search when given a provider. */
	address?: ContactFormAddress;
	/** A multi select of these services in place of the topic select. */
	services?: string[];
	/** A consent checkbox under the message. */
	consent?: ContactFormConsent;
	/** The form's words, each replacing its neutral default. */
	labels?: Partial<ContactFormLabels>;
	placeholders?: ContactFormPlaceholders;
	/** The message under each refused field, each replacing its neutral default. */
	errorText?: Partial<Record<ContactFormField, string>>;
	/**
	 * A count of the fields to fix, over the form, after a refused send: true
	 * for the default words, or a function of the count for the site's own.
	 */
	errorSummary?: boolean | ((count: number) => string);
	/** Replaces the form with a thanks once a message is sent; by default the thanks shows over the cleared form. */
	thanks?: ContactFormThanks;
	/**
	 * Whether a phone number is one to accept. Defaults to `isPhoneNumber`: a
	 * ten digit North American number typed any common way (a leading 1
	 * aside), or a full international one starting with + and its country code.
	 */
	validatePhone?: (value: string) => boolean;
	/**
	 * How the visitor heard about the business: the `SourceSelector`, after
	 * the services or the topic and before the message, its answer posted as
	 * `source` (empty when none was chosen). A required `Source` refuses a
	 * send with no answer, under `errorText.source`. The site's one `Source`,
	 * the same object its function hands `sourceField` (9.2.0).
	 */
	source?: Source;
	/**
	 * The spam check, Cloudflare Turnstile, by the widget's site key (9.2.0).
	 * The script loads once, on the form's first focus, never with the page;
	 * the widget renders into a container the form owns, beside the send
	 * button. The widget is made in Cloudflare in managed mode and rendered
	 * to show only when Cloudflare asks the visitor to act (11.0.0): most
	 * visitors see nothing, and one it doubts gets a checkbox to click while
	 * the form stays in its sending state. The challenge runs at submit,
	 * waiting for a script still loading, its token is posted as `turnstile`,
	 * and the widget is reset after every submit, since a token is good once.
	 * When the thanks replaces the form and a new form comes back on "send
	 * another", the old widget is removed and a new one rendered.
	 *
	 * No token, no send (11.0.0). A challenge Cloudflare failed (its `300***`
	 * and `600***` codes, bot behavior detected) and a check that gave no
	 * answer (the script fails to load, the widget errors with any other
	 * code, the browser cannot run it, no token in twenty seconds, or a
	 * checkbox the visitor was shown and did not answer before Turnstile's
	 * own timeout or two minutes) are both refused: nothing is posted, the
	 * form shows `blockedMessage` and stays usable, `onError` is told it was
	 * blocked, and no lead is counted. Each is reported once through
	 * `reportError`, under the `handled` kind, as its own issue: a failed
	 * challenge as `SpamCheckRefusal` with the code, a check with no answer
	 * as `SpamCheckUnanswered` with its cause. Pressing send again runs a
	 * fresh widget, so a person who hit a passing fault gets through. An
	 * error the widget raised before the submit (a site key or a domain
	 * Cloudflare refuses, or a failed challenge) fails the next submit at
	 * once rather than after the twenty seconds, by the same rule. A widget that
	 * failed a submit, for any reason but a browser that cannot run the
	 * challenge at all, is dropped, so the next focus or submit renders a
	 * fresh one, and a token that arrives late from a dropped widget is
	 * ignored. It runs only when the form posts to an `endpoint`; with the
	 * mail handoff alone it does nothing.
	 *
	 * `theme` picks the widget's colors when it shows: "light", "dark", or
	 * "auto", which follows the visitor's system preference. Defaults to
	 * "auto", Cloudflare's own default; a site whose form sits on a light card
	 * sets "light" so a visitor who prefers dark is not shown a dark checkbox
	 * on it (11.0.0).
	 */
	guard?: { siteKey: string; theme?: TurnstileTheme };
	/**
	 * The site's words for a send stopped as a bot's: the endpoint's guard
	 * refused it (a 403), a platform's rate limit stopped it (a 429), or the
	 * form refused it because the spam check failed (10.21.0) or gave no
	 * answer (11.0.0), with
	 * the way to reach the business instead, such as its phone link. A
	 * neutral default (9.2.0).
	 */
	blockedMessage?: ReactNode;
}

function sendLead() {
	trackEvent("generate_lead", { form_name: "contact" });
}

type Status = "idle" | "sending" | "sent" | "failed";

const BLOCKED_MESSAGE = "We could not send this from your browser. Please call us instead.";

const LABELS: ContactFormLabels = {
	name: "Your name",
	firstName: "First name",
	lastName: "Last name",
	email: "Email",
	phone: "Phone",
	topic: "What can we help with?",
	message: "Message",
	addressSearch: "Address",
	street: "Street address",
	city: "City",
	state: "State",
	zip: "ZIP",
	services: "Services",
	optional: "(optional)",
	servicesCount: (count) => `${count} chosen`,
	suggestions: "Address suggestions",
	showMore: "Show more",
	showLess: "Show less",
	submit: "Send Message",
	sending: "Sending…",
};

const ERRORS: Record<ContactFormField, string> = {
	name: "Please enter your name.",
	firstName: "Please enter your first name.",
	lastName: "Please enter your last name.",
	phone: "Please enter a phone number with its area code.",
	email: "Please enter a valid email.",
	street: "Please enter the street address.",
	city: "Please enter the city.",
	state: "Please enter the state.",
	zip: "Please enter a 5 digit ZIP code.",
	source: "Please choose an answer.",
	message: "Please add a short message.",
};

const countWords = (count: number) =>
	count === 1
		? "One field needs fixing before this can be sent."
		: `${count} fields need fixing before this can be sent.`;

/**
 * Contact form with client validation and a honeypot. POSTs to `endpoint`
 * when one is configured; otherwise hands off to the visitor's mail app.
 *
 * With no opt in prop it is the form it always was: a name, an email, the
 * topic select, and a message. The opt in props add a service business's
 * fields: a split name, a phone, the property address (with an address
 * search when the site gives it a provider), a multi select of services in
 * place of the topic, a consent line cut short behind Show more, a count of
 * the fields to fix, and a thanks that replaces the form once it is sent.
 */
export function ContactForm({
	endpoint,
	toEmail,
	topics,
	successMessage,
	errorMessage = "Something went wrong sending your message. Please try again.",
	footnote,
	onLead = sendLead,
	onError,
	inlineError = true,
	splitName = false,
	phone,
	address,
	services,
	consent,
	labels: labelProps,
	placeholders = {},
	errorText,
	errorSummary,
	thanks,
	validatePhone,
	source,
	guard,
	blockedMessage = BLOCKED_MESSAGE,
}: ContactFormProps) {
	const withBase = useWithBase();
	const labels = { ...LABELS, ...labelProps };
	const errorWords = { ...ERRORS, ...errorText };
	const shape: ContactFormShape = {
		splitName,
		phone: phone ?? "off",
		address: address ? (address.required ? "required" : "optional") : "off",
		services: Boolean(services),
		consent: Boolean(consent),
		source: source ? (source.required ? "required" : "optional") : "off",
	};
	// An empty list of topics is no topic select, as no list is.
	const hasTopic = Boolean(topics?.length) && !services;
	const startAddress = (): AddressParts => ({
		street: "",
		city: "",
		state: address?.defaultState ?? address?.states?.[0] ?? "",
		zip: "",
	});

	// Google's provider, made once per key and options, so the search keeps
	// one session across renders.
	const googleKey = address?.provider ? undefined : address?.googlePlacesKey;
	const googleOptions = JSON.stringify(address?.googlePlacesOptions ?? {});
	const google = useMemo(
		() =>
			googleKey
				? googlePlacesProvider({ apiKey: googleKey, ...JSON.parse(googleOptions) })
				: undefined,
		[googleKey, googleOptions],
	);
	const addressProvider = address?.provider ?? google;
	const addressAttribution =
		address?.attribution ?? (google ? <GoogleMapsAttribution /> : undefined);
	const [errors, setErrors] = useState<ContactFormRefusals>({});
	const [status, setStatus] = useState<Status>("idle");
	/** The endpoint's own words for refusing what was written, when it gave any. */
	const [refusal, setRefusal] = useState<string | null>(null);
	const [place, setPlace] = useState<AddressParts>(startAddress);
	// Whether a chosen suggestion's parts are still on their way.
	const choosing = useRef(false);
	const [sentValues, setSentValues] = useState<ContactFormValues | null>(null);
	/** Whether the endpoint said a copy went back to the visitor. */
	const [sentReceipt, setSentReceipt] = useState(false);
	/** Whether the last send was stopped as a bot's or by a rate limit. */
	const [blocked, setBlocked] = useState(false);
	const [sourceAnswer, setSourceAnswer] = useState("");
	// The check runs only on a send to the endpoint; the mail handoff alone
	// posts nothing a token could go with, so it loads nothing.
	const checking = endpoint ? guard : undefined;
	const turnstile = useTurnstile(checking?.siteKey, checking?.theme);
	const formRef = useRef<HTMLFormElement>(null);
	const thanksRef = useRef<HTMLDivElement>(null);
	const failureRef = useRef<HTMLSpanElement>(null);
	// The id of this fill, held across a resubmit of the same words and let
	// go once a send goes through (lib/submissionId says why).
	const held = useRef<HeldSubmission | null>(null);
	// Where focus goes once the form or the thanks is drawn: the thanks's
	// heading when it replaces the form, the first field when the form comes back.
	const [focusOn, setFocusOn] = useState<"thanks" | "form" | null>(null);
	// Ids from useId, so two forms on one page never share a label's target.
	const uid = useId();
	const idOf = (key: string) => `${uid}-${key}`;

	// A layout effect, so focus moves in the same commit that draws the
	// thanks or the form: with a passive one the focused button vanished and
	// focus sat on the page for a moment, which a screen reader could catch
	// and a check run right after the commit (CI's, 9.7.0) did.
	useLayoutEffect(() => {
		if (focusOn === "thanks") thanksRef.current?.focus();
		if (focusOn === "form") {
			const first = formRef.current?.elements.namedItem(splitName ? "firstName" : "name");
			if (first instanceof HTMLElement) first.focus();
		}
		if (focusOn) setFocusOn(null);
	}, [focusOn, splitName]);

	// A send that failed shows its words over the send button; when any of
	// them is out of view (a long message, a short screen), they are brought
	// into it, with the button under them where the two fit on the screen,
	// so the visitor can press again without hunting for it. Each failure is
	// a fresh one, since a send puts the status back to sending first.
	// biome-ignore lint/correctness/useExhaustiveDependencies: new words in the failure (blocked, the endpoint's refusal) are a new failure to bring into view
	useLayoutEffect(() => {
		if (status !== "failed") return;
		const button = formRef.current?.querySelector<HTMLElement>(':scope > button[type="submit"]');
		revealInView(failureRef.current, button);
	}, [status, blocked, refusal]);

	// A refused field says so and why: aria-invalid, and its message as its
	// description, only while it is refused.
	const refused = (field: ContactFormField) =>
		errors[field]
			? { "aria-invalid": true as const, "aria-describedby": `${idOf(field)}-error` }
			: {};
	const fieldClass = (field: ContactFormField) =>
		["field", errors[field] && "invalid"].filter(Boolean).join(" ");
	const optionalHint = (on: boolean) =>
		on && (
			<>
				{" "}
				<small className="field-hint">{labels.optional}</small>
			</>
		);
	const errorLine = (field: ContactFormField) => (
		<span className="err" id={`${idOf(field)}-error`}>
			{errorWords[field]}
		</span>
	);
	const textField = (
		field: TextField,
		input: {
			type?: string;
			autoComplete?: string;
			inputMode?: "tel" | "numeric";
			required?: boolean;
			hint?: boolean;
			value?: string;
			onChange?: (value: string) => void;
		},
	) => (
		<div className={fieldClass(field)}>
			<label htmlFor={idOf(field)}>
				{labels[field]}
				{optionalHint(Boolean(input.hint))}
			</label>
			<input
				id={idOf(field)}
				name={field}
				type={input.type ?? "text"}
				autoComplete={input.autoComplete}
				inputMode={input.inputMode}
				placeholder={placeholders[field as keyof ContactFormPlaceholders]}
				required={input.required}
				{...(input.onChange && {
					value: input.value,
					onChange: (event) => input.onChange?.(event.target.value),
				})}
				{...refused(field)}
			/>
			{errorLine(field)}
		</div>
	);

	/** Hands a failure to the site. A throw from the site's handler stops here. */
	function handUp(refused?: string, blocked = false) {
		try {
			onError?.(refused, { blocked });
		} catch {
			// The form has already said what it has to say.
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (status === "sending") return;
		const form = event.currentTarget;
		const values = readContactForm(new FormData(form), shape);
		const nextErrors = checkContactForm(values, shape, validatePhone);
		setErrors(nextErrors);
		const first = firstRefused(nextErrors);
		if (first) {
			setStatus("idle");
			// Focus goes to the first field to fix, where its message is read.
			const field = form.elements.namedItem(first);
			if (field instanceof HTMLElement) field.focus();
			return;
		}
		const { name, email, topic, message, company } = values;

		if (!endpoint) {
			if (!toEmail) {
				setRefusal(null);
				setStatus("failed");
				handUp();
				return;
			}
			const subject = encodeURIComponent(`Website inquiry: ${topic}`);
			const extra = [
				shape.phone !== "off" && values.phone && `Phone: ${values.phone}`,
				shape.address !== "off" && addressLine(values.address),
			].filter(Boolean);
			const body = encodeURIComponent(
				`${name} (${email}) wrote:\n\n${message}${extra.length ? `\n\n${extra.join("\n")}` : ""}`,
			);
			setSentValues(values);
			setSentReceipt(false);
			setStatus("sent");
			if (thanks) setFocusOn("thanks");
			window.location.href = `mailto:${toEmail}?subject=${subject}&body=${body}`;
			return;
		}

		setStatus("sending");
		setRefusal(null);
		setBlocked(false);
		let refused: string | undefined;
		let stopped = false;
		// The spam check's token. No token, no send: a challenge Cloudflare
		// failed and a check that gave no answer both post nothing, each
		// reported as its own issue. The visitor sees the blocked message and
		// may press send again, on a fresh widget.
		let token = "";
		try {
			if (checking) {
				try {
					token = await turnstile.token();
				} catch (error) {
					reportError(
						error instanceof TurnstileChallengeFailed
							? challengeRefusal("Contact form", "message", error)
							: challengeUnanswered("Contact form", "message", error),
						"handled",
					);
					stopped = true;
					setBlocked(true);
					throw error;
				}
			}
			const content = contactFormBody(values, shape);
			// The same words as the last send keep its id, so a resubmit after a
			// timeout is the same inquiry; changed words are a new one.
			const submissionID = submissionIDFor(held, JSON.stringify(content));
			let response: Response;
			try {
				response = await fetch(withBase(endpoint), {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						...content,
						...(submissionID && { [SUBMISSION_ID_KEY]: submissionID }),
						...(checking && { [TURNSTILE_TOKEN_KEY]: token }),
					}),
				});
			} finally {
				// A token is good once, whatever the endpoint made of it.
				if (checking) turnstile.reset();
			}
			if (!response.ok) {
				// A 400 is the endpoint refusing what was written (a field over
				// its limit, say), in words meant for the visitor: shown in place
				// of the general message, since trying again would not help. A
				// 403 from the guard, or a rate limit's 429, is a send stopped as
				// a bot's, and the visitor is told how else to reach the business.
				// A 502 says whether every destination definitely refused
				// (`renew`): then the next try gets a new id, since the kept one
				// would be refused again; any other failure keeps it, so a retry
				// dedupes against a try that may yet have landed.
				const answer =
					response.status === 400 || response.status === 403 || response.status === 502
						? ((await response.json().catch(() => null)) as {
								error?: unknown;
								code?: unknown;
								renew?: unknown;
							} | null)
						: null;
				if (answer?.renew === true) held.current = null;
				if (response.status === 429 || (response.status === 403 && answer?.code === "guard")) {
					stopped = true;
					setBlocked(true);
				} else if (response.status === 400 && typeof answer?.error === "string" && answer.error) {
					refused = answer.error;
				}
				setRefusal(refused ?? null);
				throw new Error(`status ${response.status}`);
			}
			// Sent: the next fill is a new inquiry, whatever it says.
			held.current = null;
			const answer = (await response.json().catch(() => null)) as { receipt?: unknown } | null;
			setSentReceipt(answer?.receipt === true);
			setSentValues(values);
			setStatus("sent");
			form.reset();
			setPlace(startAddress());
			setSourceAnswer("");
			if (thanks) setFocusOn("thanks");
		} catch {
			setStatus("failed");
			handUp(refused, stopped);
			return;
		}
		// The conversion: only a relay the endpoint accepted counts, never a
		// press of the button, a failed send, or a spam trap the endpoint drops
		// (which it answers with the same success so the bot never learns): a
		// filled trap with no token, which a form that checks never sends. A
		// filled trap sent with a token may be a
		// person the guard passes, whose autofill filled it, so it counts. No
		// personal data rides along. It sits outside the send's own try: a lead
		// event that throws is no reason to tell the visitor a message that was
		// delivered had failed.
		try {
			if (!isTrapDrop(company, token)) onLead();
		} catch {
			// The message was sent; the count of it was not.
		}
	}

	if (thanks && status === "sent" && sentValues) {
		return (
			<ContactThanks
				thanks={thanks}
				values={sentValues}
				sent={{ receipt: sentReceipt }}
				successMessage={successMessage}
				shape={shape}
				hasTopic={hasTopic}
				titleRef={thanksRef}
				onAgain={() => {
					// Back to a fresh form, whichever way it was sent: the address the
					// form holds goes with the rest of the last visitor's words.
					setStatus("idle");
					setErrors({});
					setSentValues(null);
					setSentReceipt(false);
					setPlace(startAddress());
					setSourceAnswer("");
					setFocusOn("form");
				}}
			/>
		);
	}

	const refusedCount = Object.values(errors).filter(Boolean).length;
	const summaryWords = typeof errorSummary === "function" ? errorSummary : countWords;
	const states = address?.states;
	// A state a provider hands back that the list lacks is still offered, so a pick is never lost.
	const stateOptions =
		states && place.state && !states.includes(place.state) ? [...states, place.state] : states;
	// A hand edit to an address field drops a pick still being read, so the
	// late pick never writes over what the visitor typed.
	const setPart = (part: keyof AddressParts) => (value: string) => {
		choosing.current = false;
		setPlace((was) => ({ ...was, [part]: value }));
	};
	const addressOptional = shape.address === "optional";
	const searchShown = Boolean(addressProvider);

	return (
		<form
			ref={formRef}
			onSubmit={handleSubmit}
			// The spam check's script loads on the first focus inside the form,
			// never with the page, so a visitor who never writes never loads it.
			onFocus={checking ? turnstile.prepare : undefined}
			noValidate
		>
			{/* One shot status: the thanks is announced once when it appears
			    (Component Rules 14). The region is always drawn, so a screen
			    reader is already watching it when the words arrive. A failure has
			    its own, over the send button. */}
			<output className="form-status">
				{status === "sent" && <span className="form-success">{successMessage}</span>}
			</output>
			{errorSummary && refusedCount > 0 && (
				<div className="form-alert" role="alert">
					{summaryWords(refusedCount)}
				</div>
			)}
			{splitName ? (
				<div className="field-row">
					{textField("firstName", { autoComplete: "given-name", required: true })}
					{textField("lastName", { autoComplete: "family-name", required: true })}
				</div>
			) : (
				textField("name", { autoComplete: "name", required: true })
			)}
			{(() => {
				const emailField = textField("email", {
					type: "email",
					autoComplete: "email",
					required: true,
				});
				if (shape.phone === "off") return emailField;
				return (
					<div className="field-row">
						{textField("phone", {
							type: "tel",
							autoComplete: "tel",
							inputMode: "tel",
							required: shape.phone === "required",
							hint: shape.phone === "optional",
						})}
						{emailField}
					</div>
				);
			})()}
			{address && (
				<>
					{searchShown && (
						<AddressSearch
							className="field"
							provider={addressProvider}
							label={labels.addressSearch}
							hint={addressOptional ? labels.optional : undefined}
							placeholder={placeholders.addressSearch ?? "Start typing an address"}
							attribution={addressAttribution}
							listLabel={labels.suggestions}
							onChoose={() => {
								choosing.current = true;
							}}
							onPick={(picked) => {
								// A hand edit came first: the form keeps it, and the search
								// goes back to what was typed (8.6.0).
								if (!choosing.current) return false;
								choosing.current = false;
								// A pick with no state keeps the one the field shows, so a state
								// select and what it submits never part ways.
								setPlace((was) => ({ ...picked, state: picked.state || was.state }));
								// Only a field the pick filled with a valid value stops being refused.
								const filled: Record<keyof AddressParts, boolean> = {
									street: Boolean(picked.street),
									city: Boolean(picked.city),
									state: Boolean(picked.state),
									zip: isZIP(picked.zip),
								};
								setErrors((was) => ({
									...was,
									...Object.fromEntries(
										(Object.keys(filled) as (keyof AddressParts)[])
											.filter((part) => filled[part])
											.map((part) => [part, undefined]),
									),
								}));
							}}
						/>
					)}
					{textField("street", {
						autoComplete: "address-line1",
						required: !addressOptional,
						hint: addressOptional && !searchShown,
						value: place.street,
						onChange: setPart("street"),
					})}
					<div className="field-row field-row-3">
						{textField("city", {
							autoComplete: "address-level2",
							required: !addressOptional,
							value: place.city,
							onChange: setPart("city"),
						})}
						{stateOptions ? (
							<div className={fieldClass("state")}>
								<label htmlFor={idOf("state")}>{labels.state}</label>
								<select
									id={idOf("state")}
									name="state"
									autoComplete="address-level1"
									required={!addressOptional}
									value={place.state}
									onChange={(event) => setPart("state")(event.target.value)}
									{...refused("state")}
								>
									{stateOptions.map((state) => (
										<option key={state}>{state}</option>
									))}
								</select>
								{errorLine("state")}
							</div>
						) : (
							textField("state", {
								autoComplete: "address-level1",
								required: !addressOptional,
								value: place.state,
								onChange: setPart("state"),
							})
						)}
						{textField("zip", {
							autoComplete: "postal-code",
							inputMode: "numeric",
							required: !addressOptional,
							value: place.zip,
							onChange: setPart("zip"),
						})}
					</div>
				</>
			)}
			{services ? (
				<MultiSelect
					className="field"
					label={labels.services}
					hint={labels.servicesHint}
					name="services"
					options={services}
					placeholder={placeholders.services}
					countLabel={labels.servicesCount}
				/>
			) : (
				hasTopic && (
					<div className="field">
						<label htmlFor={idOf("topic")}>{labels.topic}</label>
						<select id={idOf("topic")} name="topic">
							{topics?.map((topic) => (
								<option key={topic}>{topic}</option>
							))}
						</select>
					</div>
				)
			)}
			{source && (
				<SourceSelector
					source={source}
					value={sourceAnswer}
					onChange={setSourceAnswer}
					id={idOf("source")}
					hint={source.required ? undefined : labels.optional}
					error={errors.source ? errorWords.source : undefined}
				/>
			)}
			<div className={fieldClass("message")}>
				<label htmlFor={idOf("message")}>{labels.message}</label>
				<textarea
					id={idOf("message")}
					name="message"
					placeholder={placeholders.message}
					required
					{...refused("message")}
				/>
				{errorLine("message")}
			</div>
			{consent && (
				<div className="contact-consent">
					<input
						id={idOf("consent")}
						className="contact-consent-box"
						type="checkbox"
						name="consent"
						value="yes"
					/>
					<ExpandableText
						labelFor={idOf("consent")}
						lines={consent.lines ?? 2}
						inline={consent.inline}
						moreLabel={labels.showMore}
						lessLabel={labels.showLess}
						more={
							consent.links?.length ? (
								<span className="contact-consent-links">
									{consent.links.map((link) => (
										<a
											key={link.href + link.label}
											href={withBase(link.href)}
											{...newTabProps(link.href, link.newTab)}
										>
											{link.label}
										</a>
									))}
								</span>
							) : undefined
						}
					>
						{consent.text}
					</ExpandableText>
				</div>
			)}
			{/* The spam trap: visually hidden, skipped by keyboard and screen
			    readers, and named and marked so autofill and password managers
			    skip it too. A filled one the guard did not pass is quietly
			    dropped by the endpoint (lib/honeypot). */}
			<div className="hp-field" aria-hidden="true">
				<label htmlFor={idOf(TRAP_FIELD)}>{TRAP_LABEL}</label>
				<input id={idOf(TRAP_FIELD)} name={TRAP_FIELD} {...TRAP_INPUT_PROPS} />
			</div>
			{/* The spam check's widget, rendered here by the script once it loads.
			    It shows nothing unless Cloudflare asks the visitor to act, and
			    then its checkbox sits right over the send button. */}
			{checking && (
				<div
					ref={turnstile.containerRef}
					className={turnstile.asking ? "contact-guard is-asking" : "contact-guard"}
				/>
			)}
			{/* A send's failure, right over the send button where the visitor is
			    looking (11.0.0), in its own one shot status region, drawn always
			    as the thanks' is, and brought into view when any of it is not. */}
			<output className="form-status">
				{status === "failed" && (inlineError || !onError) && (
					<span ref={failureRef} className="form-error">
						{blocked ? blockedMessage : (refusal ?? errorMessage)}
					</span>
				)}
			</output>
			<Button type="submit" size="lg" arrow style={{ width: "100%" }}>
				{status === "sending" ? labels.sending : labels.submit}
			</Button>
			{footnote && <p className="muted form-footnote">{footnote}</p>}
		</form>
	);
}

interface ContactThanksProps {
	thanks: ContactFormThanks;
	values: ContactFormValues;
	sent: ContactFormSent;
	successMessage: string;
	shape: ContactFormShape;
	hasTopic: boolean;
	titleRef: RefObject<HTMLDivElement | null>;
	onAgain: () => void;
}

/** The thanks that replaces the form: the heading, the lead, what was sent, and what comes next. */
function ContactThanks({
	thanks,
	values,
	sent,
	successMessage,
	shape,
	hasTopic,
	titleRef,
	onAgain,
}: ContactThanksProps) {
	const level = thanks.headingLevel ?? 3;
	const read = (words: ContactThanksWords) =>
		typeof words === "function" ? words(values, sent) : words;
	// The lead as read: a function may answer none (null or false) for one
	// send and words for another, a copy on its way only when one is, and none
	// draws no element at all, as a lead of null does.
	const lead =
		thanks.lead === null || thanks.lead === false ? null : read(thanks.lead ?? successMessage);
	const labels =
		thanks.summary === false
			? null
			: {
					services: "Services",
					topic: "Topic",
					address: "Address",
					contact: "Contact",
					...thanks.summary,
				};
	const rows: { label: string; value: ReactNode }[] = [];
	if (labels) {
		const { address } = values;
		if (shape.services && values.services.length > 0)
			rows.push({ label: labels.services, value: values.services.join(", ") });
		if (hasTopic && values.topic) rows.push({ label: labels.topic, value: values.topic });
		// A state alone, left at its default, is not an address.
		if (shape.address !== "off" && (address.street || address.city || address.zip))
			rows.push({ label: labels.address, value: addressLine(address) });
		// The visitor's own number and address, read back as links (Component Rules 17).
		const reach = [
			values.phone && <PhoneLink key="phone" phone={values.phone} />,
			values.email && (
				<EmailLink key="email" email={values.email}>
					{values.email}
				</EmailLink>
			),
		].filter(Boolean);
		if (reach.length)
			rows.push({
				label: labels.contact,
				value: reach.flatMap((link, at) => (at ? [", ", link] : [link])),
			});
	}

	return (
		<div className="contact-thanks">
			<div className="contact-thanks-mark" aria-hidden="true">
				<Check size={26} strokeWidth={2.5} />
			</div>
			{/* biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21) */}
			<div
				ref={titleRef}
				className="contact-thanks-title"
				role="heading"
				aria-level={level}
				tabIndex={-1}
			>
				{read(thanks.title)}
			</div>
			{lead !== null && lead !== false && lead !== undefined && (
				<p className="contact-thanks-lead">{lead}</p>
			)}
			{rows.length > 0 && (
				<dl className="contact-thanks-summary">
					{rows.map((row) => (
						<div key={row.label}>
							<dt>{row.label}</dt>
							<dd>{row.value}</dd>
						</div>
					))}
				</dl>
			)}
			{thanks.steps && thanks.steps.length > 0 && (
				<>
					{thanks.stepsHeading && (
						// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
						<div className="contact-thanks-steps-head" role="heading" aria-level={level + 1}>
							{thanks.stepsHeading}
						</div>
					)}
					<ol className="contact-thanks-steps">
						{thanks.steps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
				</>
			)}
			<button type="button" className="contact-thanks-again" onClick={onAgain}>
				{thanks.again ?? "Send another message"}
			</button>
		</div>
	);
}
