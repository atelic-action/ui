/**
 * Brings an element into view when any part of it is outside the viewport,
 * and leaves the page still when all of it is in view. The element's own
 * `scroll-margin-top` and `scroll-margin-bottom` count as outside, so a
 * fixed header or a bar pinned to the foot of the screen is kept clear of
 * it the way a sheet says. The scroll is smooth, or instant when the visitor
 * asks for reduced motion. Call it from an effect or a handler, never during
 * a render; with no element it does nothing.
 */
export function revealInView(element: HTMLElement | null | undefined): void {
	if (!element || typeof window === "undefined") return;
	const rect = element.getBoundingClientRect();
	const style = window.getComputedStyle(element);
	const marginTop = Number.parseFloat(style.scrollMarginTop) || 0;
	const marginBottom = Number.parseFloat(style.scrollMarginBottom) || 0;
	const height = window.innerHeight || document.documentElement.clientHeight;
	if (rect.top >= marginTop && rect.bottom <= height - marginBottom) return;
	const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	element.scrollIntoView?.({ block: "nearest", behavior: still ? "instant" : "smooth" });
}
