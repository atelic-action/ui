/** The longest `revealOnceDrawn` waits for an element to take its height. */
export const DRAW_WAIT_MS = 5_000;

function scrollMargins(element: Element): { top: number; bottom: number } {
	const style = window.getComputedStyle(element);
	return {
		top: Number.parseFloat(style.scrollMarginTop) || 0,
		bottom: Number.parseFloat(style.scrollMarginBottom) || 0,
	};
}

/**
 * Brings an element into view when any part of it is outside the viewport,
 * and leaves the page still when all of it is in view. The element's own
 * `scroll-margin-top` and `scroll-margin-bottom` count as outside, so a
 * fixed header or a bar pinned to the foot of the screen is kept clear of
 * it the way a sheet says. The scroll is smooth, or the browser's plain jump
 * (`auto`) when the visitor asks for reduced motion. Call it from an effect
 * or a handler, never during a render; with no element it does nothing.
 *
 * `along` is a second element below it that the visitor needs next, such as
 * the send button under a send's failure: when the two together fit in the
 * viewport, both are left in view; when they do not, the element alone is.
 * An `along` the page does not draw (hidden, so it has no height) is left
 * out. None by default.
 */
export function revealInView(
	element: HTMLElement | null | undefined,
	along?: HTMLElement | null,
): void {
	if (!element || typeof window === "undefined") return;
	const rect = element.getBoundingClientRect();
	const margins = scrollMargins(element);
	const height = window.innerHeight || document.documentElement.clientHeight;
	const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	// "auto", not "instant", which older WebKit refuses (11.0.1).
	const behavior: ScrollBehavior = still ? "auto" : "smooth";
	const top = rect.top - margins.top;
	const bottom = rect.bottom + margins.bottom;
	const beside = along?.getBoundingClientRect();
	if (along && beside && beside.height > 0) {
		const end = Math.max(bottom, beside.bottom + scrollMargins(along).bottom);
		if (end - top <= height) {
			if (top >= 0 && end <= height) return;
			// Above the screen, the element leads; below it, the one beside it
			// does, and the element, which fits with it, comes along.
			(top < 0 ? element : along).scrollIntoView?.({ block: "nearest", behavior });
			return;
		}
	}
	if (top >= 0 && bottom <= height) return;
	element.scrollIntoView?.({ block: "nearest", behavior });
}

/**
 * `revealInView` for an element that may not have its height yet, such as
 * the spam check's container at the moment Cloudflare says it will ask the
 * visitor to act: the real widget is still drawn at no height then, and has
 * it a frame later. It reveals at once when the element has a height, and
 * otherwise as soon as it takes one, giving up after `within` milliseconds
 * (`DRAW_WAIT_MS` by default). Where the browser cannot watch an element's
 * size, it reveals at once. Returns the function that stops the wait, for an
 * effect's cleanup.
 */
export function revealOnceDrawn(
	element: HTMLElement | null | undefined,
	within: number = DRAW_WAIT_MS,
): () => void {
	if (!element || typeof window === "undefined") return () => {};
	if (element.getBoundingClientRect().height > 0 || typeof ResizeObserver === "undefined") {
		revealInView(element);
		return () => {};
	}
	const observer = new ResizeObserver(() => {
		if (element.getBoundingClientRect().height <= 0) return;
		stop();
		revealInView(element);
	});
	const timer = window.setTimeout(stop, within);
	function stop() {
		observer.disconnect();
		window.clearTimeout(timer);
	}
	observer.observe(element);
	return stop;
}
