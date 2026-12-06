/**
 * The visitor's receipt: a short email back to whoever wrote, saying the
 * message arrived. It comes from a no-reply address and carries no reply
 * address, so a reply to it goes nowhere, and it says so in its last line.
 * The contact endpoint
 * sends it when a site turns it on (`receipt`), only behind a guard that
 * passed, and only once a destination took the submission, so a receipt
 * never goes to an address a bot typed and never promises a message nobody
 * has.
 *
 * By default it carries nothing the visitor wrote. The address it goes to
 * is whatever was typed into the form, so a receipt that repeated the
 * visitor's words would let anyone who solves the challenge send their own
 * text, under the business's name, to any inbox: an open relay. A solved
 * challenge proves a browser, not that the address belongs to the person
 * who typed it. `copy: true` adds the name and what was sent, for a site
 * that accepts that.
 *
 * Built with the gate (`@atelic-action/ui/forms/receipt`): plain TypeScript,
 * no React, relative imports carrying `.js`.
 */
import { escapeHTML } from "../lib/escapeHTML.js";
import type { ContactField, ContactFields } from "./contact.js";
import { fieldRows, LOOK, rowsTable, shownWords } from "./emailParts.js";
import type { Email } from "./resend.js";

/** A site's words for its receipt, each with a neutral default. */
export interface ReceiptOptions {
	/**
	 * Whether the receipt repeats what the visitor wrote: the greeting by
	 * name, a table of what was sent, and the message. Defaults to false,
	 * when the receipt holds nothing the visitor wrote, only the site's own
	 * words. The address is whatever was typed, so a copy would let anyone
	 * who solves the challenge send their own words, under the business's
	 * name, to any inbox. Turn it on only when that is acceptable.
	 */
	copy?: boolean;
	/**
	 * The sender: `Display Name <address@a-verified-domain>`. Defaults to
	 * the endpoint's `from` with its address's local part made `no-reply`
	 * (`noReplySender`).
	 */
	from?: string;
	/** The subject. Defaults to "We have your message". */
	subject?: string;
	/**
	 * A first line greeting the visitor by first name, written with
	 * `{firstName}` where the name goes: `"Hi {firstName},"` (10.14.0). The
	 * name is the first word of the `firstName` field, else of the `name`
	 * field, each only when the site shows it, kept only when it is shaped
	 * like a name (letters, with an apostrophe or a hyphen inside) and 40
	 * characters at most: a greeting is the one place a receipt with no
	 * `copy` repeats anything the visitor typed, so it holds a name and never
	 * a link. With no such name it prints `greetingFallback`. A greeting with
	 * no `{firstName}` in it is printed as written. Defaults to none, when the
	 * receipt opens on its lead line as it always has.
	 */
	greeting?: string;
	/** The greeting printed when no first name came. Defaults to `DEFAULT_RECEIPT_GREETING_FALLBACK`, "Hello,". */
	greetingFallback?: string;
	/**
	 * The site's own paragraphs, in order, in place of the lead line ("We
	 * have your message.") (10.14.0). Given, the `next` line prints only when
	 * the site sets it too, so the body is wholly the site's. Defaults to
	 * none: the lead line and `next`, as before.
	 */
	body?: string[];
	/** The line saying what happens next. Defaults to "Someone from our office will be in touch soon." */
	next?: string;
	/**
	 * A closing line set just above the signature, which follows it on the
	 * next line: "We look forward to speaking with you," (10.14.0). Defaults
	 * to none, when the signature stands alone as before.
	 */
	closing?: string;
	/** The name it is signed with. Defaults to the display name of the endpoint's `from`. */
	signature?: string;
	/**
	 * The last line of the receipt, small and faint, saying the address is
	 * not read (a site may give its phone instead). Defaults to
	 * `DEFAULT_RECEIPT_NOTE`; an empty string prints none.
	 */
	note?: string;
	/**
	 * How long the one try may take, in milliseconds. Defaults to 3000, and
	 * the endpoint never waits longer than that whatever this says, so its
	 * stated worst case holds.
	 */
	timeoutMs?: number;
}

export const DEFAULT_RECEIPT_SUBJECT = "We have your message";
export const DEFAULT_RECEIPT_NOTE =
	"This address is not monitored, so a reply to this email will not be read.";
export const DEFAULT_RECEIPT_NEXT = "Someone from our office will be in touch soon.";
export const DEFAULT_RECEIPT_TIMEOUT_MS = 3_000;
/** What a `greeting` prints when no first name came. */
export const DEFAULT_RECEIPT_GREETING_FALLBACK = "Hello,";
/** Where a `greeting` puts the first name. */
export const RECEIPT_FIRST_NAME = "{firstName}";
/** The most characters of a first name a greeting carries. */
const GREETING_NAME_LIMIT = 40;
/** A first name a greeting may carry: letters and marks, with an apostrophe or a hyphen inside. */
const GREETING_NAME = /^\p{L}[\p{L}\p{M}'\u2019-]*$/u;

/**
 * The display name of a sender written `Display Name <address>`, its quotes
 * taken off. Empty for a bare address, which has no name to sign with.
 */
export function displayName(from: string): string {
	const match = from.match(/^\s*(.*?)\s*<[^>]*>\s*$/);
	return (match?.[1] ?? "").replace(/^"(.*)"$/, "$1").trim();
}

/**
 * The no-reply sender for a sender: the address's local part made
 * `no-reply` and the display name kept as written.
 *
 *   noReplySender("Summit Movement Studio <forms@atelic.me>")
 *   // "Summit Movement Studio <no-reply@atelic.me>"
 *   noReplySender("forms@atelic.me")  // "no-reply@atelic.me"
 *
 * A sender with no address in it is handed back as it is.
 */
export function noReplySender(from: string): string {
	const named = from.match(/^(.*<)[^<>@]*(@[^<>]+>\s*)$/);
	if (named) return `${named[1]}no-reply${named[2]}`;
	const bare = from.trim().match(/^[^\s@<>]+(@[^\s@<>]+)$/);
	return bare ? `no-reply${bare[1]}` : from;
}

/**
 * Who the receipt greets: the `firstName` field when the site lists and
 * shows one and it holds something, else the shown `name` field, else no
 * one.
 */
function greetingName(read: ContactFields, fields: ContactField[]): string {
	for (const key of ["firstName", "name"]) {
		const value = read[key];
		// A field the site keeps out of its emails (`show: false`) is never used.
		const shown = fields.some((field) => field.key === key && field.show !== false);
		if (shown && typeof value === "string" && value.trim()) {
			return value.trim();
		}
	}
	return "";
}

/**
 * The first name a greeting carries: the shown `firstName` field, else the
 * first word of the shown `name` field, cut to its first word and kept only
 * when it is a name's shape (`GREETING_NAME`) and 40 characters at most, so
 * a stranger can put nothing but a name in a receipt sent to any inbox.
 */
function greetingFirstName(read: ContactFields, fields: ContactField[]): string {
	for (const key of ["firstName", "name"]) {
		const value = read[key];
		const shown = fields.some((field) => field.key === key && field.show !== false);
		if (!shown || typeof value !== "string") continue;
		const first = value.trim().split(/\s+/)[0] ?? "";
		if (!first) continue;
		return Array.from(first).length <= GREETING_NAME_LIMIT && GREETING_NAME.test(first)
			? first
			: "";
	}
	return "";
}

/** The greeting line, or none when the site sets no greeting. */
function greetingLine(
	read: ContactFields,
	fields: ContactField[],
	options: ReceiptOptions,
): string {
	const { greeting } = options;
	if (!greeting) return "";
	// A greeting with no place for the name is printed as written.
	if (!greeting.includes(RECEIPT_FIRST_NAME)) return greeting;
	const name = greetingFirstName(read, fields);
	if (!name) return options.greetingFallback ?? DEFAULT_RECEIPT_GREETING_FALLBACK;
	return greeting.split(RECEIPT_FIRST_NAME).join(name);
}

/**
 * The receipt. By default, the site's words alone: "We have your message.",
 * what happens next, and the signature. With `copy`, the greeting names the
 * visitor, and a table of what was sent in the site's order (the name and
 * the message aside, and no row for a field left empty) and the message
 * follow, everything the visitor wrote escaped as the office's email
 * escapes it, by the same code. The note closes it. It carries no reply
 * address. `endpointFrom` is the endpoint's own sender, whose display name
 * signs the receipt unless `signature` says otherwise; the receipt itself
 * goes out from `receiptSender`.
 *
 * A site may word the whole receipt through its options (10.14.0): a
 * `greeting` by first name opens it, its `body` paragraphs take the lead
 * line's place, and a `closing` line sits over the signature, in the text
 * and the HTML alike, everything escaped. A site that sets none of them gets
 * the receipt it always got.
 */
export function receiptEmail(
	read: ContactFields,
	fields: ContactField[],
	options: ReceiptOptions & { endpointFrom: string },
): Email {
	const copy = options.copy === true;
	const hello = greetingLine(read, fields, options);
	const body = (options.body ?? []).filter((paragraph) => paragraph.trim() !== "");
	const ownBody = body.length > 0;
	// The lead line names the visitor only when no greeting already has.
	const name = copy && !hello ? greetingName(read, fields) : "";
	const lead = ownBody ? "" : name ? `We have your message, ${name}.` : "We have your message.";
	const next = ownBody ? (options.next ?? "") : (options.next ?? DEFAULT_RECEIPT_NEXT);
	const closing = options.closing ?? "";
	const signature = options.signature ?? displayName(options.endpointFrom);
	const note = options.note ?? DEFAULT_RECEIPT_NOTE;
	const rows = copy ? fieldRows(read, fields) : [];
	const message = copy ? shownWords(read, fields, "message") : "";
	const messageLabel = fields.find((field) => field.key === "message")?.label ?? "Message";

	const html = `
		<div style="font-family: ${LOOK.font}; color: ${LOOK.ink}; line-height: 1.6;">
			${hello ? `<p style="margin: 0 0 16px;">${escapeHTML(hello)}</p>` : ""}
			${lead ? `<p style="margin: 0 0 12px; font-size: 18px;"><strong>${escapeHTML(lead)}</strong></p>` : ""}
			${body.map((paragraph) => `<p style="margin: 0 0 16px; white-space: pre-wrap;">${escapeHTML(paragraph)}</p>`).join("")}
			${next ? `<p style="margin: 0 0 20px;">${escapeHTML(next)}</p>` : ""}
			${rows.length > 0 || message ? `<p style="margin: 0 0 8px; color: ${LOOK.quiet};">What you sent</p>` : ""}
			${rows.length > 0 ? rowsTable(rows) : ""}
			${message ? `<p style="margin: 0 0 4px; color: ${LOOK.quiet};">${escapeHTML(messageLabel)}</p><p style="white-space: pre-wrap; margin: 0;">${escapeHTML(message)}</p>` : ""}
			${closing || signature ? `<p style="margin: 24px 0 0;">${[closing, signature].filter(Boolean).map(escapeHTML).join("<br>")}</p>` : ""}
			${note ? `<p style="margin: 24px 0 0; font-size: 12px; color: ${LOOK.faint};">${escapeHTML(note)}</p>` : ""}
		</div>`;
	const opening = [
		...(hello ? [hello] : []),
		...(lead ? [lead] : []),
		...body,
		...(next ? [next] : []),
	];
	const plain = [
		// One blank line between each part, as the receipt always set them.
		...opening.flatMap((part, index) => (index === 0 ? [part] : ["", part])),
		...(rows.length > 0 || message ? ["", "What you sent"] : []),
		...rows.map((one) => one.text),
		...(message ? ["", `${messageLabel}:`, message] : []),
		...(closing || signature ? ["", ...[closing, signature].filter(Boolean)] : []),
		...(note ? ["", note] : []),
	].join("\n");

	return { subject: options.subject ?? DEFAULT_RECEIPT_SUBJECT, html, text: plain };
}

/** Who a receipt is sent from: the site's `from`, or the endpoint's made no-reply. */
export function receiptSender(options: ReceiptOptions, endpointFrom: string): string {
	return options.from ?? noReplySender(endpointFrom);
}
