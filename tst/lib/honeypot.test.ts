import { isHoneypotFilled, isTrapDrop, TRAP_FIELD, TRAP_KEY } from "../../src/lib/honeypot";

describe("isHoneypotFilled", () => {
	it("flags any real value as a bot", () => {
		expect(isHoneypotFilled("Totally Real LLC")).toBe(true);
	});

	it("passes an empty, blank, or missing field", () => {
		expect(isHoneypotFilled("")).toBe(false);
		expect(isHoneypotFilled("   ")).toBe(false);
		expect(isHoneypotFilled(undefined)).toBe(false);
		expect(isHoneypotFilled(null)).toBe(false);
	});
});

describe("isTrapDrop", () => {
	it("drops a filled trap only when no guard token went with it", () => {
		expect(isTrapDrop("Example Company", "")).toBe(true);
		expect(isTrapDrop("Example Company", undefined)).toBe(true);
		expect(isTrapDrop("Example Company", "token")).toBe(false);
		expect(isTrapDrop("", "")).toBe(false);
		expect(isTrapDrop("", "token")).toBe(false);
	});
});

describe("the trap's names", () => {
	it("posts under company, from an input named for nothing autofill fills", () => {
		expect(TRAP_KEY).toBe("company");
		expect(TRAP_FIELD).not.toMatch(
			/company|organi[sz]ation|name|email|e-mail|phone|tel|address|street|city|zip|postal|url|website|user|login|password/i,
		);
	});
});
