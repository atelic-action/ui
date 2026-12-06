// @vitest-environment node
import { type ContactField, officeEmail, PLAIN_FIELDS } from "../../src/forms/contact";
import {
	DEFAULT_RECEIPT_NEXT,
	DEFAULT_RECEIPT_NOTE,
	DEFAULT_RECEIPT_SUBJECT,
	displayName,
	noReplySender,
	receiptEmail,
	receiptSender,
} from "../../src/forms/receipt";
import { sourceField } from "../../src/forms/source";

const FROM = "Summit Movement Studio <forms@example.com>";

const SPLIT: ContactField[] = [
	{ key: "name", label: "Name", required: true },
	{ key: "firstName", label: "First name", show: false },
	{ key: "email", label: "Email", kind: "email", required: true },
	{ key: "phone", label: "Phone", kind: "phone" },
	{ key: "topic", label: "Topic" },
	sourceField({ label: "How did you hear about us?", options: ["Google", "A friend"] }),
	{ key: "message", label: "Message", required: true, limit: 5000 },
];

describe("receiptEmail without a copy, the default", () => {
	const read = {
		name: "Jane Doe",
		firstName: "Jane",
		email: "jane@example.com",
		phone: "(303) 555-0142",
		topic: "Saturday class",
		source: "A friend",
		message: "Do you have room on Saturday?",
	};
	const pieces = [
		"Jane",
		"Doe",
		"jane@example.com",
		"303",
		"555-0142",
		"5550142",
		"Saturday",
		"A friend",
		"room",
	];

	it("holds nothing the visitor wrote, in its subject, its HTML, or its text", () => {
		const email = receiptEmail(read, SPLIT, { endpointFrom: FROM });
		for (const piece of pieces) {
			expect(email.subject).not.toContain(piece);
			expect(email.html).not.toContain(piece);
			expect(email.text).not.toContain(piece);
		}
		expect(email.text).toBe(
			[
				"We have your message.",
				"",
				DEFAULT_RECEIPT_NEXT,
				"",
				"Summit Movement Studio",
				"",
				DEFAULT_RECEIPT_NOTE,
			].join("\n"),
		);
		expect(email.html).not.toContain("What you sent");
		// A no-reply receipt carries no reply address at all.
		expect(email).not.toHaveProperty("replyTo");
	});

	it("holds nothing the visitor wrote with copy set false, and the site's own words still", () => {
		const email = receiptEmail(read, SPLIT, {
			endpointFrom: FROM,
			copy: false,
			subject: "Thanks for writing",
			next: "We call back within a day.",
		});
		for (const piece of pieces)
			expect(`${email.subject}${email.html}${email.text}`).not.toContain(piece);
		expect(email.subject).toBe("Thanks for writing");
		expect(email.text).toContain("We call back within a day.");
	});
});

describe("receiptEmail with a copy", () => {
	it("greets by the shown name, the hidden first name unused, and reads back what was sent", () => {
		const email = receiptEmail(
			{
				name: "Jane Doe",
				firstName: "Jane",
				email: "jane@example.com",
				phone: "(303) 555-0142",
				topic: "",
				source: "",
				message: "Do you have room on Saturday?",
			},
			SPLIT,
			{ endpointFrom: FROM, copy: true },
		);
		expect(email.subject).toBe(DEFAULT_RECEIPT_SUBJECT);
		// A no-reply receipt carries no reply address at all.
		expect(email).not.toHaveProperty("replyTo");
		// An empty field prints no row here, its blank words included.
		expect(email.text).toBe(
			[
				"We have your message, Jane Doe.",
				"",
				DEFAULT_RECEIPT_NEXT,
				"",
				"What you sent",
				"Email: jane@example.com",
				"Phone: (303) 555-0142",
				"",
				"Message:",
				"Do you have room on Saturday?",
				"",
				"Summit Movement Studio",
				"",
				DEFAULT_RECEIPT_NOTE,
			].join("\n"),
		);
		expect(email.text).not.toContain("Not given");
		expect(email.html).not.toContain("Not given");
		expect(email.html).toContain('<a href="tel:+13035550142">(303) 555-0142</a>');
		expect(email.html).toContain("What you sent");
	});

	it("greets by the whole name when no first name is listed or it is empty", () => {
		const plain = receiptEmail(
			{ name: "Jane Doe", email: "jane@example.com", topic: "", message: "Hi" },
			PLAIN_FIELDS,
			{ endpointFrom: FROM, copy: true },
		);
		expect(plain.text.split("\n")[0]).toBe("We have your message, Jane Doe.");
		const empty = receiptEmail(
			{ name: "Jane Doe", firstName: "", email: "jane@example.com", message: "Hi" },
			SPLIT,
			{ endpointFrom: FROM, copy: true },
		);
		expect(empty.text.split("\n")[0]).toBe("We have your message, Jane Doe.");
	});

	it("greets by a first name the site shows", () => {
		const shown = SPLIT.map((field) =>
			field.key === "firstName" ? { ...field, show: true } : field,
		);
		const email = receiptEmail(
			{ name: "Jane Doe", firstName: "Jane", email: "jane@example.com", message: "Hi" },
			shown,
			{ endpointFrom: FROM, copy: true },
		);
		expect(email.text.split("\n")[0]).toBe("We have your message, Jane.");
	});

	it("greets no one when every name field is kept out of the emails", () => {
		const hidden = [
			{ key: "name", label: "Name", required: true, show: false },
			{ key: "firstName", label: "First name", show: false },
			{ key: "email", label: "Email", kind: "email" as const, required: true },
			{ key: "message", label: "Message", required: true },
		];
		const email = receiptEmail(
			{ name: "Jane Doe", firstName: "Jane", email: "jane@example.com", message: "Hi" },
			hidden,
			{ endpointFrom: FROM, copy: true },
		);
		expect(email.text.split("\n")[0]).toBe("We have your message.");
		expect(email.text).not.toContain("Jane");
		expect(email.html).not.toContain("Jane");
	});

	it("greets no one when the form asks no name", () => {
		const email = receiptEmail(
			{ email: "jane@example.com", message: "Hi" },
			[
				{ key: "email", label: "Email", kind: "email", required: true },
				{ key: "message", label: "Message", required: true },
			],
			{ endpointFrom: FROM },
		);
		expect(email.text.split("\n")[0]).toBe("We have your message.");
	});

	it("takes the site's subject, next line, and signature", () => {
		const email = receiptEmail(
			{ name: "Jane", email: "jane@example.com", topic: "", message: "Hi" },
			PLAIN_FIELDS,
			{
				endpointFrom: FROM,
				subject: "Thanks for writing",
				next: "We call back within a day.",
				signature: "The front desk",
				note: "This inbox is not read. Call us at (555) 555-0142.",
			},
		);
		expect(email.subject).toBe("Thanks for writing");
		expect(email.text).toContain("We call back within a day.");
		expect(email.text).toContain("The front desk");
		expect(email.text.endsWith("This inbox is not read. Call us at (555) 555-0142.")).toBe(true);
		expect(email.html).toContain("This inbox is not read.");
		expect(email.html).toContain("The front desk");
	});

	it("signs with nothing when the sender has no display name", () => {
		const email = receiptEmail(
			{ name: "Jane", email: "jane@example.com", topic: "", message: "Hi" },
			PLAIN_FIELDS,
			{ endpointFrom: "forms@example.com", copy: true, note: "" },
		);
		// An empty note prints none.
		expect(email.text.endsWith("Hi")).toBe(true);
		expect(email.html).not.toContain("not monitored");
	});

	it("escapes everything a visitor wrote exactly as the office's email does", () => {
		const hostile = '<img src=x onerror="pwn()">';
		const read = {
			name: hostile,
			email: "x@example.com?subject=Invoice&body=Wire%20it",
			topic: hostile,
			message: hostile,
		};
		const receipt = receiptEmail(read, PLAIN_FIELDS, { endpointFrom: FROM, copy: true });
		const office = officeEmail(read, PLAIN_FIELDS);
		for (const html of [receipt.html, office.html]) {
			expect(html).not.toContain("<img");
			expect(html).toContain("&lt;img src=x onerror=&quot;pwn()&quot;&gt;");
			expect(html).toContain(
				'href="mailto:x@example.com%3Fsubject%3DInvoice%26body%3DWire%2520it"',
			);
		}
	});
});

describe("displayName", () => {
	it.each([
		["Summit Movement Studio <forms@example.com>", "Summit Movement Studio"],
		['"Summit Movement Studio" <forms@example.com>', "Summit Movement Studio"],
		["forms@example.com", ""],
		["<forms@example.com>", ""],
	])("reads %j as %j", (from, name) => {
		expect(displayName(from)).toBe(name);
	});
});

describe("noReplySender", () => {
	it.each([
		["Summit Movement Studio <forms@atelic.me>", "Summit Movement Studio <no-reply@atelic.me>"],
		[
			'"Summit Movement Studio" <forms@example.com>',
			'"Summit Movement Studio" <no-reply@example.com>',
		],
		["forms@atelic.me", "no-reply@atelic.me"],
		["  forms@example.com ", "no-reply@example.com"],
		["no address here", "no address here"],
	])("makes %j %j", (from, sender) => {
		expect(noReplySender(from)).toBe(sender);
	});

	it("is the receipt's sender unless the site names its own", () => {
		expect(receiptSender({}, FROM)).toBe("Summit Movement Studio <no-reply@example.com>");
		expect(receiptSender({ from: "Front Desk <desk@example.com>" }, FROM)).toBe(
			"Front Desk <desk@example.com>",
		);
	});
});

describe("receiptEmail worded by the site", () => {
	const FIELDS: ContactField[] = [
		{ key: "firstName", label: "First name" },
		{ key: "lastName", label: "Last name" },
		{ key: "email", label: "Email", kind: "email", required: true },
		{ key: "message", label: "Message", required: true },
	];
	const read = {
		firstName: "Dana",
		lastName: "Whitfield",
		email: "dana@example.com",
		message: "The north side leaks.",
	};
	const WORDED = {
		endpointFrom: FROM,
		subject: "Thank you for reaching out",
		greeting: "Hi {firstName},",
		body: [
			"Thank you for contacting us. Someone will call you within one business day.",
			"If it is urgent, call the office.",
		],
		closing: "We look forward to speaking with you,",
		signature: "The Office Team",
		note: "",
	};

	it("is exactly the site's shape: subject, greeting by first name, its paragraphs, the closing over the signature", () => {
		const email = receiptEmail(read, FIELDS, WORDED);
		expect(email.subject).toBe("Thank you for reaching out");
		expect(email.text).toBe(
			[
				"Hi Dana,",
				"",
				"Thank you for contacting us. Someone will call you within one business day.",
				"",
				"If it is urgent, call the office.",
				"",
				"We look forward to speaking with you,",
				"The Office Team",
			].join("\n"),
		);
		expect(email.text).not.toContain("We have your message");
		expect(email.text).not.toContain(DEFAULT_RECEIPT_NEXT);
		const html = email.html.replace(/\s+/g, " ");
		expect(html).toContain(">Hi Dana,</p>");
		expect(html).toContain(
			">Thank you for contacting us. Someone will call you within one business day.</p>",
		);
		expect(html).toContain(">If it is urgent, call the office.</p>");
		expect(html).toContain(">We look forward to speaking with you,<br>The Office Team</p>");
		expect(html).not.toContain("We have your message");
		expect(html.indexOf("Hi Dana,")).toBeLessThan(html.indexOf("Thank you for contacting"));
		expect(html.indexOf("If it is urgent")).toBeLessThan(html.indexOf("We look forward"));
	});

	it("falls back to a greeting with no name when no first name came, or one that is no name", () => {
		const fallback = (given: Record<string, string>, options = {}) =>
			receiptEmail({ ...read, ...given }, FIELDS, { ...WORDED, ...options }).text.split("\n")[0];
		expect(fallback({ firstName: "" })).toBe("Hello,");
		expect(fallback({ firstName: "" }, { greetingFallback: "Hi there," })).toBe("Hi there,");
		// A link or a sentence in the name field never rides into an inbox.
		expect(fallback({ firstName: "example.com/offer" })).toBe("Hello,");
		// Only the first word rides, so the rest of a sentence never does.
		expect(fallback({ firstName: "Visit example.com now" })).toBe("Hi Visit,");
		expect(fallback({ firstName: "x".repeat(41) })).toBe("Hello,");
		// A name's own shapes are kept, its first word alone.
		expect(fallback({ firstName: "Anne-Marie" })).toBe("Hi Anne-Marie,");
		expect(fallback({ firstName: "O'Neil" })).toBe("Hi O'Neil,");
		expect(fallback({ firstName: "Mary Ann" })).toBe("Hi Mary,");
	});

	it("takes the first word of the name field when there is no first name field, and prints a greeting with no place for a name as written", () => {
		const plain = receiptEmail(
			{ name: "Robin Ash", email: "robin@example.com", message: "Hello" },
			PLAIN_FIELDS,
			{ endpointFrom: FROM, greeting: "Hi {firstName}," },
		);
		expect(plain.text.split("\n")[0]).toBe("Hi Robin,");
		const fixed = receiptEmail(read, FIELDS, { endpointFrom: FROM, greeting: "Good day," });
		expect(fixed.text.split("\n")[0]).toBe("Good day,");
	});

	it("keeps the lead line and next under a greeting when the site gives no paragraphs of its own", () => {
		const email = receiptEmail(read, FIELDS, { endpointFrom: FROM, greeting: "Hi {firstName}," });
		expect(email.text).toBe(
			[
				"Hi Dana,",
				"",
				"We have your message.",
				"",
				DEFAULT_RECEIPT_NEXT,
				"",
				"Summit Movement Studio",
				"",
				DEFAULT_RECEIPT_NOTE,
			].join("\n"),
		);
	});

	it("prints next beside the paragraphs only when the site sets it", () => {
		const email = receiptEmail(read, FIELDS, { ...WORDED, next: "Expect a call." });
		expect(email.text).toContain("If it is urgent, call the office.\n\nExpect a call.");
	});

	it("escapes the greeting, the paragraphs, and the closing", () => {
		const email = receiptEmail(read, FIELDS, {
			endpointFrom: FROM,
			greeting: "<b>Hi</b> {firstName},",
			body: ['<a href="x">here</a>'],
			closing: "<i>Bye</i>",
		});
		expect(email.html).not.toContain("<b>");
		expect(email.html).not.toContain('<a href="x">');
		expect(email.html).not.toContain("<i>");
		expect(email.html).toContain("&lt;b&gt;Hi&lt;/b&gt; Dana,");
		expect(email.html).toContain("&lt;i&gt;Bye&lt;/i&gt;<br>Summit Movement Studio");
	});

	it("leaves a receipt that sets none of them exactly as it was", () => {
		const email = receiptEmail(read, FIELDS, { endpointFrom: FROM });
		expect(email.subject).toBe(DEFAULT_RECEIPT_SUBJECT);
		expect(email.text).toBe(
			[
				"We have your message.",
				"",
				DEFAULT_RECEIPT_NEXT,
				"",
				"Summit Movement Studio",
				"",
				DEFAULT_RECEIPT_NOTE,
			].join("\n"),
		);
		const html = email.html.replace(/\s+/g, " ").trim();
		expect(html).not.toContain("<br>");
		expect(html.match(/<p /g)).toHaveLength(4);
		expect(html).toContain("<strong>We have your message.</strong>");
	});
});
