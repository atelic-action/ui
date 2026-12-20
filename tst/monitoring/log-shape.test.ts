import {
	issueError,
	issueFingerprint,
	issueTags,
	makeLogger,
	RESERVED_TAGS,
	raisesIssue,
	splitAttributes,
} from "../../src/monitoring/logShape";

describe("splitAttributes", () => {
	it("pulls the caught error out and keeps the rest as fields", () => {
		const caught = new Error("The oven timer came back undefined");
		expect(splitAttributes({ error: caught, form: "contact", tries: 2, early: false })).toEqual({
			error: caught,
			fields: { form: "contact", tries: 2, early: false },
		});
	});

	it("keeps only words, finite numbers, and a yes or no", () => {
		const { error, fields } = splitAttributes({
			route: "menu",
			count: 0,
			ratio: 0.5,
			open: true,
			empty: "",
			nothing: undefined,
			none: null,
			broken: Number.NaN,
			endless: Number.POSITIVE_INFINITY,
			nested: { a: 1 },
			listed: ["a"],
			made: () => "x",
			when: new Date(0),
		});
		expect(error).toBeUndefined();
		expect(fields).toEqual({ route: "menu", count: 0, ratio: 0.5, open: true, empty: "" });
	});

	it("takes an error that is no Error as it was given", () => {
		expect(splitAttributes({ error: "gone" })).toEqual({ error: "gone", fields: {} });
	});

	it("gives nothing for no attributes at all", () => {
		expect(splitAttributes(undefined)).toEqual({ error: undefined, fields: {} });
		expect(splitAttributes(null as never)).toEqual({ error: undefined, fields: {} });
		expect(splitAttributes("words" as never)).toEqual({ error: undefined, fields: {} });
	});

	it("drops a field whose getter throws, and keeps the others", () => {
		const attributes = {
			before: "kept",
			get trap(): string {
				throw new Error("The getter threw");
			},
			after: 3,
		};
		expect(splitAttributes(attributes)).toEqual({
			error: undefined,
			fields: { before: "kept", after: 3 },
		});
	});

	it("gives nothing when the attributes cannot be listed", () => {
		const sealed = new Proxy(
			{},
			{
				ownKeys() {
					throw new Error("The keys cannot be read");
				},
			},
		);
		expect(splitAttributes(sealed)).toEqual({ error: undefined, fields: {} });
	});
});

describe("issueError", () => {
	it("returns a caught Error as it is, its name and stack with it", () => {
		const caught = new TypeError("The menu was undefined");
		expect(issueError("The menu did not load", caught)).toBe(caught);
	});

	it("makes an Error from the message when nothing was caught, with no cause", () => {
		for (const nothing of [undefined, null]) {
			const made = issueError("The menu did not load", nothing);
			expect(made).toBeInstanceOf(Error);
			expect(made.message).toBe("The menu did not load");
			expect("cause" in made).toBe(false);
		}
	});

	it("makes an Error from the message with what was caught as its cause, when that is no Error", () => {
		const made = issueError("The menu did not load", "The order service answered 503");
		expect(made.message).toBe("The menu did not load");
		expect(made.cause).toBe("The order service answered 503");
		const shaped = { code: 503 };
		expect(issueError("The menu did not load", shaped).cause).toBe(shaped);
		expect(issueError("The menu did not load", 0).cause).toBe(0);
	});

	it("names the caller in a made error's stack", () => {
		function caller() {
			return issueError("The menu did not load", undefined);
		}
		expect(caller().stack).toContain("caller");
	});
});

describe("issueFingerprint", () => {
	it("groups by the error's name and the log's message, never by the error's own words", () => {
		const stopped = new Error("Turnstile sent no token within 20000 ms");
		stopped.name = "SpamCheckUnanswered";
		expect(issueFingerprint(stopped, "The contact form did not send")).toEqual([
			"SpamCheckUnanswered",
			"The contact form did not send",
		]);
	});

	it("calls an error with no name of its own an Error", () => {
		const bare = new Error("Stopped");
		bare.name = "";
		expect(issueFingerprint(bare, "The menu did not load")).toEqual([
			"Error",
			"The menu did not load",
		]);
		const trapped = new Proxy(new Error("Stopped"), {
			get(target, key) {
				if (key === "name") throw new Error("The name cannot be read");
				return Reflect.get(target, key);
			},
		});
		expect(issueFingerprint(trapped, "The menu did not load")).toEqual([
			"Error",
			"The menu did not load",
		]);
	});
});

describe("issueTags", () => {
	it("writes each field as words", () => {
		expect(issueTags({ form: "contact", tries: 2, blocked: false })).toEqual({
			form: "contact",
			tries: "2",
			blocked: "false",
		});
	});

	it("leaves off a field named as a tag the package sets itself", () => {
		expect(RESERVED_TAGS).toEqual(["source", "early", "runtime"]);
		expect(
			issueTags({ form: "contact", source: "mine", early: true, runtime: "edge-retry" }),
		).toEqual({ form: "contact" });
	});

	it("cuts a value to two hundred characters", () => {
		expect(issueTags({ reason: "x".repeat(250) }).reason).toHaveLength(200);
		expect(issueTags({ reason: "x".repeat(200) }).reason).toHaveLength(200);
	});

	it("leaves off a field whose name Sentry would refuse as a tag's", () => {
		const long = "n".repeat(33);
		expect(
			issueTags({
				[long]: "too long",
				["n".repeat(32)]: "fits",
				"two words": "a space",
				"": "no name",
				"sentry.sdk:name-1": "allowed marks",
			}),
		).toEqual({ ["n".repeat(32)]: "fits", "sentry.sdk:name-1": "allowed marks" });
	});
});

describe("raisesIssue", () => {
	it("says yes for error and fatal alone", () => {
		const levels = ["debug", "info", "warn", "error", "fatal"] as const;
		expect(levels.filter(raisesIssue)).toEqual(["error", "fatal"]);
	});
});

describe("makeLogger", () => {
	it("gives a method for each level, each handing its level, message, and attributes on", () => {
		const write = vi.fn();
		const made = makeLogger(write);
		const attributes = { form: "contact" };
		made.debug("a", attributes);
		made.info("b", attributes);
		made.warn("c", attributes);
		made.error("d", attributes);
		made.fatal("e");
		expect(write.mock.calls).toEqual([
			["debug", "a", attributes],
			["info", "b", attributes],
			["warn", "c", attributes],
			["error", "d", attributes],
			["fatal", "e", undefined],
		]);
	});
});
