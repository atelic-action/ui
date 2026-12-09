import {
	MARQUEE_FOCUS_ROOM,
	MARQUEE_SPEED,
	marqueeCopies,
	marqueeDuration,
	marqueeFocusTarget,
	marqueeFocusTime,
	marqueeShadowReach,
} from "../../src/lib/marquee";

describe("marqueeCopies", () => {
	it("draws the seamless pair before anything is measured", () => {
		expect(marqueeCopies(0, 1280)).toBe(2);
		expect(marqueeCopies(1025, 0)).toBe(2);
		expect(marqueeCopies(Number.NaN, 1280)).toBe(2);
	});

	it("draws the pair when one row is wider than the band", () => {
		expect(marqueeCopies(1600, 1280)).toBe(2);
		expect(marqueeCopies(1280, 1280)).toBe(2);
	});

	it("draws one copy more than the band holds when a row is narrower", () => {
		// 1025 into 1280 is two rows to cover it, and one more to slide in.
		expect(marqueeCopies(1025, 1280)).toBe(3);
		expect(marqueeCopies(300, 1280)).toBe(6);
		expect(marqueeCopies(320, 1280)).toBe(5);
	});
});

describe("marqueeDuration", () => {
	it("is the row's width over the pace, so a longer row takes longer at the same speed", () => {
		expect(marqueeDuration(600, 60)).toBe(10);
		expect(marqueeDuration(1200, 60)).toBe(20);
		expect(marqueeDuration(1200, 120)).toBe(10);
	});

	it("reads a missing or broken pace as the default", () => {
		expect(marqueeDuration(600)).toBe(600 / MARQUEE_SPEED);
		expect(marqueeDuration(600, 0)).toBe(600 / MARQUEE_SPEED);
		expect(marqueeDuration(600, -5)).toBe(600 / MARQUEE_SPEED);
	});

	it("is 0 for a row not yet measured", () => {
		expect(marqueeDuration(0, 60)).toBe(0);
	});
});

describe("marqueeFocusTarget", () => {
	const room = MARQUEE_FOCUS_ROOM;

	it("leaves an item that already shows whole, its ring clear of the edges", () => {
		expect(marqueeFocusTarget({ shown: 100, width: 200, band: 1280 })).toBeUndefined();
		expect(marqueeFocusTarget({ shown: 6, width: 200, band: 1280 })).toBeUndefined();
	});

	it("sets an item cut by or beyond the start a room's width from the start", () => {
		expect(marqueeFocusTarget({ shown: -1561, width: 180, band: 1280 })).toBe(room);
		expect(marqueeFocusTarget({ shown: -40, width: 180, band: 1280 })).toBe(room);
		expect(marqueeFocusTarget({ shown: 2, width: 180, band: 1280 })).toBe(room);
	});

	it("sets an item cut by or beyond the end a room's width from the end", () => {
		expect(marqueeFocusTarget({ shown: 1200, width: 180, band: 1280 })).toBe(1280 - room - 180);
		expect(marqueeFocusTarget({ shown: 1900, width: 180, band: 1280 })).toBe(1280 - room - 180);
	});

	it("centers an item too wide for both margins, and starts one wider than the band a room in", () => {
		expect(marqueeFocusTarget({ shown: -10, width: 1260, band: 1280 })).toBe(10);
		expect(marqueeFocusTarget({ shown: 300, width: 2000, band: 1280 })).toBe(room);
	});

	it("gives nothing for a band not yet measured", () => {
		expect(marqueeFocusTarget({ shown: -50, width: 100, band: 0 })).toBeUndefined();
	});
});

describe("marqueeFocusTime", () => {
	// A 2000px row over a 10 second loop: 200 pixels a second.
	const loop = { row: 2000, duration: 10_000, band: 1280 };

	it("is the time at which the item stands at its target, the copy having slid by place less target", () => {
		// 1900px into its copy and seen there at the loop's start, past the end: its target is 1076, so the copy slides 824px.
		const time = marqueeFocusTime({ ...loop, place: 1900, shown: 1900, width: 180 });
		expect(time).toBeCloseTo((824 / 2000) * 10_000);
	});

	it("brings an item from before the band back to its start, earlier in the loop", () => {
		// 400px into its copy, seen at -1561 now: at the target the copy has slid 376px.
		const time = marqueeFocusTime({ ...loop, place: 400, shown: -1561, width: 180 });
		expect(time).toBeCloseTo((376 / 2000) * 10_000);
	});

	it("brings the first item of a copy to its room, an item's own padding holding it in", () => {
		// 36px in, as an item's inline padding sets a link, and seen just past the start of a later loop.
		const time = marqueeFocusTime({ ...loop, place: 36, shown: -1964, width: 180 });
		expect(time).toBeCloseTo((12 / 2000) * 10_000);
	});

	it("stands at the loop's start for an item nearer its copy's start than the target, since no copy comes before the first", () => {
		// Wrapping would set the first copy a whole row back, out of the band, with only its twin in view.
		expect(marqueeFocusTime({ ...loop, place: 10, shown: -1990, width: 180 })).toBe(0);
	});

	it("stays within one loop", () => {
		const time = marqueeFocusTime({ ...loop, place: 1990, shown: 1990, width: 10 }) ?? -1;
		expect(time).toBeGreaterThanOrEqual(0);
		expect(time).toBeLessThan(10_000);
	});

	it("gives nothing when the item shows whole or nothing is measured", () => {
		expect(marqueeFocusTime({ ...loop, place: 100, shown: 100, width: 180 })).toBeUndefined();
		expect(
			marqueeFocusTime({ ...loop, duration: Number.NaN, place: 100, shown: -100, width: 180 }),
		).toBeUndefined();
		expect(
			marqueeFocusTime({ ...loop, row: 0, place: 100, shown: -100, width: 180 }),
		).toBeUndefined();
	});
});

describe("marqueeShadowReach", () => {
	it("is the outer shadow's spread and blur past the start, less its offset", () => {
		expect(
			marqueeShadowReach(
				"rgba(21, 21, 21, 0.18) 0px 0px 0px 1px inset, rgb(255, 255, 255) 0px 0px 0px 6px",
			),
		).toBe(6);
		expect(marqueeShadowReach("rgb(0, 0, 0) 2px 0px 4px 3px")).toBe(5);
		expect(marqueeShadowReach("rgb(0, 0, 0) -2px 0px 0px 0px")).toBe(2);
	});

	it("reaches nowhere for none or an inset shadow alone", () => {
		expect(marqueeShadowReach("none")).toBe(0);
		expect(marqueeShadowReach("rgb(0, 0, 0) 0px 0px 0px 6px inset")).toBe(0);
	});
});
