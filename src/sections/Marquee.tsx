import { Pause, Play } from "lucide-react";
import {
	Children,
	type CSSProperties,
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import {
	MARQUEE_SPEED,
	marqueeCopies,
	marqueeDuration,
	marqueeFocusTarget,
	marqueeFocusTime,
	marqueeShadowReach,
} from "../lib/marquee";
import type { Surface } from "./siteConfig";

/** What `Marquee` takes: the row, its pace, and how it is stopped. */
export interface MarqueeProps {
	/**
	 * What scrolls: anything, each child one item of the row (a chip, a
	 * logo, a `ProofFact`, a short line, a link). The row is drawn more than
	 * once for the loop, so a child should carry no `id`.
	 */
	children: ReactNode;
	/** The pace in pixels a second (default 60), never a duration, so a long row moves as fast as a short one. */
	speed?: number;
	/** A hairline between items. Defaults to true. */
	dividers?: boolean;
	/** What a screen reader calls the band. Defaults to "Highlights". */
	ariaLabel?: string;
	/**
	 * What a screen reader calls the control that stops and restarts the
	 * row; defaults to "Pause". It is a toggle, pressed while the row is
	 * still, so one name serves both ways.
	 */
	pauseLabel?: string;
	/**
	 * Draws the toggle at the band's edge that stops and restarts the row.
	 * Defaults to true. Turned off, the row itself is the control (WCAG
	 * 2.2.2): a named group in the tab order that stands still while it or
	 * anything inside it has the keyboard's focus, and moves again when the
	 * focus leaves. A tap on it (a touch or a pen) or a screen reader's click
	 * that arrives with no pointer before it stops it until the next one,
	 * which lets it move though the focus stays on it; so does a key in
	 * `pauseKeys` while the row itself has focus. A mouse click on it does
	 * nothing, neither stopping nor releasing it, and a desktop screen
	 * reader's click that arrives as a mouse click is ignored the same way:
	 * focus is how such a reader holds the row. A finger that only lands on
	 * the band to scroll presses nothing, and a press on a link or a control
	 * inside the row is that control's. The group is drawn only once the page
	 * knows the reader wants motion, never on the server.
	 */
	pauseControl?: boolean;
	/**
	 * The keys, as `KeyboardEvent.key` names them, that stop the row and let
	 * it go again while the row itself has focus, when it is its own control
	 * (`pauseControl` off). Defaults to an empty list: no key stops it, and
	 * the keyboard's way to stop it is focus. `["Enter", " "]` makes Enter
	 * and Space press it as a tap does. A key in the list does nothing else
	 * while the row has focus (Space no longer scrolls the page).
	 */
	pauseKeys?: readonly string[];
	/**
	 * The CSS cursor over the row, such as `"grab"` or `"pointer"`, with or
	 * without the toggle. Defaults to `"default"`, the plain arrow, so the row
	 * shows neither a hand nor a text cursor over its words. A link inside the
	 * row keeps its own pointer.
	 */
	cursor?: CSSProperties["cursor"];
	/**
	 * What a screen reader calls the row when it is its own control, moving,
	 * and `pauseKeys` names no key: a statement, since no key presses it and
	 * the keyboard's focus is what holds it. Defaults to "Moving row, still
	 * while focused".
	 */
	focusLabel?: string;
	/**
	 * What a screen reader calls the row when it is its own control, moving,
	 * and `pauseKeys` names at least one key, which presses it as a tap does.
	 * Defaults to "Press to pause".
	 */
	pressLabel?: string;
	/**
	 * What a screen reader calls the row while a press (a tap, a click with
	 * no pointer before it, or a key in `pauseKeys`) holds it still; the next
	 * one lets it go. Defaults to "Press to play".
	 */
	resumeLabel?: string;
	/** The row's description while a press holds it still, said once in a polite live region. Defaults to "Paused". */
	pausedLabel?: string;
	/** Says the band is a dark ground, so headings and controls inside keep its words. */
	ground?: "dark";
	/**
	 * The band's ground, as every section takes it: `default` the page's own
	 * `--surface`, `alt` the alternate `--surface-alt`, so a row of proof
	 * never melts into a body on the same ground. Left out, the band keeps the
	 * card ground it has always worn (`--card`). A `ground` of `dark` wins
	 * over it.
	 */
	surface?: Surface;
	id?: string;
	className?: string;
}

/** No key stops the row unless a page names one. */
const NO_KEYS: readonly string[] = [];

/**
 * One row of anything that scrolls without end, at a pace. The row is
 * repeated until the loop shows no gap, measured in an effect, and every
 * copy after the first is hidden from assistive technology and kept out of
 * the tab order, so each item is read once and focused once. The cursor
 * over the row is the plain arrow unless `cursor` says otherwise.
 *
 * The row stops in four ways (WCAG 2.2.2):
 *
 * 1. The toggle at the band's edge. With `pauseControl` off there is no
 *    toggle, and a tap on the row, a screen reader's click that arrives
 *    with no pointer before it, or a key in `pauseKeys` holds it still
 *    until the next one. A mouse click does nothing, and a desktop screen
 *    reader's click that arrives as a mouse click is ignored like any
 *    other: focus is how such a reader holds the row. Named by
 *    `focusLabel` unless `pauseKeys` names a key, then by `pressLabel`.
 * 2. A pointer resting on it, on a device that really hovers.
 * 3. The keyboard's focus on it or on anything inside it.
 * 4. `prefers-reduced-motion`: nothing moves, the copies are not drawn, the
 *    toggle goes, and the row can be scrolled sideways, taking focus when it
 *    is wider than the band so a keyboard can.
 *
 * The last three are the accessibility floor and cannot be turned off. A
 * press that lets the row go outranks a resting pointer and the focus the
 * press left behind, until the pointer or the focus leaves.
 *
 * The keyboard's focus on an item in the row brings that item into the
 * band, whole, with room at the edge it was nearest (an item wider than the
 * band shows its start), and clear of the toggle and its collar (WCAG 2.4.7
 * and 2.4.11). A moving row is set to that point in its loop, every copy in
 * step, and moves on from there when the focus leaves; a row standing still
 * under reduced motion is scrolled there. An item of the first copy can
 * stand no further from the band's start than it stands from its copy's
 * start, since no copy comes before the first. A keyboard focus that
 * arrives in a row a tap let go holds it again.
 *
 * The server draws two copies at a default length, which the first measure
 * corrects.
 */
export function Marquee({
	children,
	speed = MARQUEE_SPEED,
	dividers = true,
	ariaLabel = "Highlights",
	pauseLabel = "Pause",
	pauseControl = true,
	pauseKeys = NO_KEYS,
	cursor,
	focusLabel = "Moving row, still while focused",
	pressLabel = "Press to pause",
	resumeLabel = "Press to play",
	pausedLabel = "Paused",
	ground,
	surface,
	id,
	className,
}: MarqueeProps) {
	const [paused, setPaused] = useState(false);
	// Whether the reader asks for less motion: not yet known on the server
	// and the first paint, then read from the media query in an effect.
	const [motion, setMotion] = useState<"unknown" | "still" | "moving">("unknown");
	const still = motion === "still";
	// Set by a press that lets the row go, so a resting pointer or the focus
	// the press left behind does not hold it; cleared when they leave.
	const [released, setReleased] = useState(false);
	const [row, setRow] = useState({ width: 0, copies: 2, overflows: false });
	const bandRef = useRef<HTMLDivElement>(null);
	const rowRef = useRef<HTMLUListElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);
	const statusId = useId();
	// With no toggle the moving row is the control, once the reader is known
	// to want motion; standing still, there is nothing to stop, and the row
	// is a plain scrolling region again. Before that it is neither, while the
	// sheet already moves it for everyone it should.
	const pressable = !pauseControl && motion === "moving";
	const toggle = () => setPaused((current) => !current);
	// A press holds the row still until the next press, which lets it go.
	const press = () => {
		setReleased(paused);
		setPaused(!paused);
	};
	// The kind of the last pointer pressed on the row ("mouse", "touch",
	// "pen"), read and cleared by the click it leads to. A click is not a
	// PointerEvent with a pointerType in every browser, so the press that
	// came before it says which kind it was; a click with no pointer before
	// it is a screen reader's. A press that ends with no click on the row (a
	// drag off it, a cancelled press) is forgotten when the pointer leaves
	// or the press is cancelled, and just after the lift, so only the click
	// that comes straight from a press is read by it.
	const lastPointer = useRef<string | undefined>(undefined);
	const forgetPointer = () => {
		lastPointer.current = undefined;
	};
	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		lastPointer.current = event.pointerType;
	};
	// The click a lift makes is sent in the same task as the lift, before this.
	const onPointerUp = () => {
		window.setTimeout(forgetPointer, 0);
	};
	// A tap or a screen reader's click: never a mouse click, and never a
	// pointer that only lands on the band to scroll the page.
	const onClick = (event: MouseEvent<HTMLDivElement>) => {
		const pointer = lastPointer.current;
		lastPointer.current = undefined;
		if (pointer === "mouse") return;
		// A press on a link or a control inside the row is that control's.
		const target = event.target as Element;
		if (
			target !== event.currentTarget &&
			target.closest("a[href], button, input, select, textarea, summary")
		)
			return;
		press();
	};
	// The keyboard's focus on an item of the row brings that item into the
	// band, whole, with room at the edge it was nearest. Moving, the focused
	// item is always in the first copy (the rest are kept out of the tab
	// order), which may stand outside the band while a reader sees its twin,
	// so the loop's time is moved, every copy in step; the focus already
	// holds the row still, and it moves on from there when the focus leaves.
	// The time, never a transform or a scroll of the row's own, so nothing
	// fights the animation. Standing still under reduced motion, the row is
	// a sideways scroller, and it is scrolled to the same place, since the
	// browser's own scroll on focus may not happen or may leave the item's
	// focus ring cut at the edge.
	const onFocus = (event: FocusEvent<HTMLDivElement>) => {
		const band = bandRef.current;
		const track = trackRef.current;
		const target = event.target as HTMLElement;
		if (!band || !track) return;
		let keyboard = false;
		try {
			keyboard = target.matches(":focus-visible");
		} catch {
			keyboard = false;
		}
		if (!keyboard) return;
		// A keyboard focus holds the row, even one a tap let go.
		if (released) setReleased(false);
		const groups = [...track.querySelectorAll<HTMLElement>(":scope > .marquee-group")];
		const first = groups[0];
		if (!first?.contains(target)) return;
		// Moving, a focus that scrolled the clipped row on its own is undone
		// first: the loop's time places the item instead.
		if (!still && band.scrollLeft !== 0) band.scrollLeft = 0;
		const box = band.getBoundingClientRect();
		const item = target.getBoundingClientRect();
		const shown = item.left - box.left;
		if (still) {
			const to = marqueeFocusTarget({ shown, width: item.width, band: band.clientWidth });
			if (to !== undefined) band.scrollLeft += shown - to;
			return;
		}
		const animations = groups.flatMap((group) => group.getAnimations?.().slice(0, 1) ?? []);
		const copy = first.getBoundingClientRect();
		// What lies over the band's end: the toggle, with the collar its
		// shadow draws around it.
		const toggle = band.parentElement?.querySelector<HTMLElement>(":scope > .marquee-pause");
		const covered = toggle
			? Math.max(
					0,
					box.right -
						toggle.getBoundingClientRect().left +
						marqueeShadowReach(getComputedStyle(toggle).boxShadow),
				)
			: 0;
		const time = marqueeFocusTime({
			place: item.left - copy.left,
			shown,
			width: item.width,
			band: band.clientWidth - covered,
			row: copy.width,
			duration: Number(animations[0]?.effect?.getComputedTiming().duration),
		});
		if (time === undefined) return;
		for (const animation of animations) animation.currentTime = time;
	};
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.target !== event.currentTarget) return;
		if (!pauseKeys.includes(event.key)) return;
		event.preventDefault();
		press();
	};

	useEffect(() => {
		const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
		if (!query) {
			setMotion("moving");
			return;
		}
		const sync = () => setMotion(query.matches ? "still" : "moving");
		sync();
		query.addEventListener?.("change", sync);
		return () => query.removeEventListener?.("change", sync);
	}, []);

	const measure = useCallback(() => {
		const band = bandRef.current;
		const first = rowRef.current;
		if (!band || !first) return;
		const width = first.getBoundingClientRect().width;
		const next = {
			width,
			copies: marqueeCopies(width, band.clientWidth),
			overflows: band.scrollWidth > band.clientWidth + 1,
		};
		setRow((current) =>
			current.width === next.width &&
			current.copies === next.copies &&
			current.overflows === next.overflows
				? current
				: next,
		);
	}, []);

	// biome-ignore lint/correctness/useExhaustiveDependencies: still changes the row's layout, so the row is measured again when it changes
	useEffect(() => {
		measure();
		const band = bandRef.current;
		const first = rowRef.current;
		if (!band || !first || typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(band);
		observer.observe(first);
		return () => observer.disconnect();
	}, [measure, still]);

	const seconds = marqueeDuration(row.width, speed);
	const measured = seconds > 0;

	// The copies are one track: each is held to the first one's place in the
	// loop, so a copy drawn later (a wider band, a resize) joins in step, and
	// a copy after the first keeps focus out of its links without blocking
	// the pointer, which `inert` would (it is used only before the measure,
	// when the server's copy has nothing else to keep it out).
	// biome-ignore lint/correctness/useExhaustiveDependencies: the copies and the pace are what change the row
	useLayoutEffect(() => {
		const track = trackRef.current;
		if (!track || !measured) return;
		const keepOut = () => {
			for (const target of track.querySelectorAll<HTMLElement>(
				":scope > .marquee-group:not(:first-child) :is(a[href], button, input, select, textarea, summary, [tabindex], [contenteditable])",
			)) {
				if (target.getAttribute("tabindex") !== "-1") target.setAttribute("tabindex", "-1");
			}
		};
		keepOut();
		// A child that mounts a link later is kept out the same way.
		const watcher =
			typeof MutationObserver === "undefined" ? undefined : new MutationObserver(keepOut);
		watcher?.observe(track, { childList: true, subtree: true });
		const groups = [...track.querySelectorAll<HTMLElement>(":scope > .marquee-group")];
		const lead = groups[0]?.getAnimations?.()[0];
		for (const group of groups.slice(1)) {
			const animation = group.getAnimations?.()[0];
			if (lead && animation && lead.currentTime !== null) animation.currentTime = lead.currentTime;
		}
		return () => watcher?.disconnect();
	}, [row.copies, measured, seconds]);
	const trackStyle = measured
		? ({ "--_marquee-duration": `${seconds.toFixed(2)}s` } as CSSProperties)
		: undefined;
	const items = Children.toArray(children);
	const copy = (place: number) => (
		<ul
			key={place}
			ref={place === 0 ? rowRef : undefined}
			className="marquee-group"
			aria-hidden={place > 0 || undefined}
			inert={place > 0 && !measured}
		>
			{items.map((item, at) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the row is fixed content in a fixed order, drawn again for each copy
				<li className="marquee-item" key={at}>
					{item}
				</li>
			))}
		</ul>
	);

	return (
		<section
			className={[
				"marquee-band",
				dividers && "has-dividers",
				surface && `surface-${surface}`,
				className,
			]
				.filter(Boolean)
				.join(" ")}
			data-ground={ground}
			aria-label={ariaLabel}
			id={id}
		>
			{/* Focusable only when it stands still and is wider than the band, so a keyboard can scroll it. */}
			{/* With no toggle the row is a named group that takes focus and answers a press; the role is set with the handlers, which the linter cannot see through the condition. */}
			{/* biome-ignore lint/a11y/noStaticElementInteractions: the press handlers are set only with role="group", when the row is its own control, and the focus handler only places the row for an item that already takes focus */}
			{/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: the name is set only with role="group" */}
			<div
				ref={bandRef}
				className={["marquee", pressable && "is-pressable"].filter(Boolean).join(" ")}
				data-paused={paused || undefined}
				data-released={(pressable && released) || undefined}
				tabIndex={pressable || (still && row.overflows) ? 0 : undefined}
				role={pressable ? "group" : undefined}
				aria-label={
					pressable
						? paused
							? resumeLabel
							: pauseKeys.length > 0
								? pressLabel
								: focusLabel
						: undefined
				}
				aria-describedby={pressable ? statusId : undefined}
				style={cursor ? { cursor } : undefined}
				onPointerDown={pressable ? onPointerDown : undefined}
				onPointerUp={pressable ? onPointerUp : undefined}
				onPointerCancel={pressable ? forgetPointer : undefined}
				onClick={pressable ? onClick : undefined}
				onKeyDown={pressable ? onKeyDown : undefined}
				onFocus={motion !== "unknown" && measured ? onFocus : undefined}
				// A mouse leaving lets a resting pointer hold the row again; a touch
				// or a pen leaves on every lift, and a device that hovers keeps its
				// :hover after a tap, so its release stays until focus leaves or the
				// next press.
				onPointerLeave={
					pressable
						? (event) => {
								forgetPointer();
								if (released && event.pointerType === "mouse") setReleased(false);
							}
						: undefined
				}
				onBlur={
					pressable && released
						? (event) => {
								if (!event.currentTarget.contains(event.relatedTarget as Node | null))
									setReleased(false);
							}
						: undefined
				}
			>
				<div
					ref={trackRef}
					className="marquee-track"
					data-measured={measured || undefined}
					style={trackStyle}
				>
					{Array.from({ length: row.copies }, (_, place) => copy(place))}
				</div>
			</div>
			{pauseControl ? (
				<button
					type="button"
					className="marquee-pause"
					aria-label={pauseLabel}
					aria-pressed={paused}
					onClick={toggle}
				>
					{paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
				</button>
			) : (
				// Announced once on each press, so a screen reader hears the row stop.
				<span id={statusId} className="visually-hidden" aria-live="polite">
					{pressable && paused ? pausedLabel : ""}
				</span>
			)}
		</section>
	);
}
