/**
 * The arithmetic behind `Marquee`: how many copies of its row it draws, and
 * how long one loop takes at a pace. Pure, so the unit tests reach it.
 */

/** The pace a marquee moves at when it is given none, in pixels a second. */
export const MARQUEE_SPEED = 60;

/**
 * How many copies of a row a marquee draws so the loop never shows a gap.
 * Every copy slides left by its own width, so whatever the offset, the band
 * must be covered by the copies still in view: one copy more than the band
 * holds. Two at the least, the seamless loop's own pair, which is also the
 * answer before anything has been measured (on the server, or in a test
 * environment with no layout).
 */
export function marqueeCopies(rowWidth: number, bandWidth: number): number {
	if (!(rowWidth > 0) || !(bandWidth > 0)) return 2;
	return Math.max(2, Math.ceil(bandWidth / rowWidth) + 1);
}

/**
 * How long one loop takes, in seconds: the distance it travels (one row's
 * width) over the pace. A pace, never a fixed length, so a long row moves at
 * the same speed as a short one. A pace that is not a positive number reads
 * as the default; a distance that is not one gives 0, which a caller treats
 * as not yet measured.
 */
export function marqueeDuration(distance: number, speed: number = MARQUEE_SPEED): number {
	if (!(distance > 0)) return 0;
	const pace = speed > 0 ? speed : MARQUEE_SPEED;
	return distance / pace;
}

/** The room, in pixels, left between a focused item and the band's edge when the row is moved to show it. */
export const MARQUEE_FOCUS_ROOM = 24;

/** How near the band's edge, in pixels, a focused item may sit and still count as shown whole, its focus ring included. */
export const MARQUEE_FOCUS_CLEAR = 6;

/** Where a focused item stands in a marquee's band. */
export interface MarqueeFocusShown {
	/** The item's start inside the band now, in pixels, negative when it starts before the band. */
	shown: number;
	/** The item's width. */
	width: number;
	/** The width of the band a reader can see, less anything drawn over its end (the toggle). */
	band: number;
}

/**
 * Where in the band, in pixels from its start, a focused item should start
 * so it shows whole, or undefined when it already does. An item cut by or
 * beyond the band's start is set `room` pixels from the start, and one cut
 * by or beyond its end `room` pixels from the end, the edge it was nearest;
 * an item too wide for both margins is centered, and one wider than the
 * band sets its start `room` pixels in.
 */
export function marqueeFocusTarget(
	{ shown, width, band }: MarqueeFocusShown,
	room: number = MARQUEE_FOCUS_ROOM,
): number | undefined {
	if (!(band > 0)) return undefined;
	if (shown >= MARQUEE_FOCUS_CLEAR && shown + width <= band - MARQUEE_FOCUS_CLEAR) return undefined;
	if (width > band) return room;
	if (width + 2 * room > band) return (band - width) / 2;
	return shown < room ? room : band - room - width;
}

/** Where an item in a marquee's first copy stands, and the loop it moves in. */
export interface MarqueeFocusPlace extends MarqueeFocusShown {
	/** The item's start inside its copy of the row, in pixels: the same whatever the loop's time. */
	place: number;
	/** One copy's width: the distance of one loop. */
	row: number;
	/** One loop's length, in milliseconds. */
	duration: number;
}

/**
 * The time in its loop, in milliseconds from 0 up to `duration`, at which a
 * moving marquee shows a focused item of its first copy where
 * `marqueeFocusTarget` puts it, or undefined when it already shows whole (or
 * nothing is measured). Each copy slides left by its own width over one
 * loop, so at a time `t` the item stands at `place - row * t / duration`. An
 * item that starts closer to its copy's start than the target stands where
 * the loop begins.
 */
export function marqueeFocusTime(
	{ place, row, duration, ...shown }: MarqueeFocusPlace,
	room: number = MARQUEE_FOCUS_ROOM,
): number | undefined {
	if (!(row > 0) || !(duration > 0)) return undefined;
	const target = marqueeFocusTarget(shown, room);
	if (target === undefined) return undefined;
	// How far the copy has slid when the item stands at its target.
	const slid = Math.max(0, place - target);
	return ((slid / row) * duration) % duration;
}

/**
 * How far, in pixels, a box's shadows reach past its start edge, from its
 * computed `box-shadow` (`rgb(0, 0, 0) 0px 0px 0px 6px, ...`): each outer
 * shadow's spread and blur less its offset to the end. A marquee's toggle
 * draws a collar this way, and the collar covers the row as the button
 * does. An inset shadow reaches nowhere, and `none` reaches 0.
 */
export function marqueeShadowReach(boxShadow: string): number {
	let reach = 0;
	let depth = 0;
	let start = 0;
	const shadows: string[] = [];
	for (let at = 0; at < boxShadow.length; at++) {
		const char = boxShadow[at];
		if (char === "(") depth++;
		else if (char === ")") depth--;
		else if (char === "," && depth === 0) {
			shadows.push(boxShadow.slice(start, at));
			start = at + 1;
		}
	}
	shadows.push(boxShadow.slice(start));
	for (const shadow of shadows) {
		if (/\binset\b/.test(shadow)) continue;
		const lengths = [...shadow.replace(/\([^)]*\)/g, "").matchAll(/(-?[\d.]+)px/g)].map((m) =>
			Number(m[1]),
		);
		if (lengths.length < 2) continue;
		const [x = 0, , blur = 0, spread = 0] = lengths;
		reach = Math.max(reach, spread + blur - x);
	}
	return reach;
}
