import { Info } from "lucide-react";
import { type ReactNode, useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { useDismiss } from "../hooks/useDismiss";

export interface HintProps {
	/** What the button is called, for a screen reader, e.g. "About First paint". */
	label: string;
	/** Which side of its word the icon sits on; `before` for a right aligned heading. */
	side?: "before" | "after";
	className?: string;
	/** The bubble's text: a sentence or two in plain words. */
	children: ReactNode;
}

/**
 * An info bubble: a small icon beside a word that opens a short explainer.
 * It opens on hover or focus and stays open on a click or a tap, so it works
 * on a phone, and Escape or a tap elsewhere closes it. The bubble opens
 * from the icon's left edge and slides left when it would run off the screen
 * or past the edge of a box that clips it, such as a table that scrolls
 * sideways, and never past that box's left edge. It is read to a screen
 * reader as the button's description; print hides the icon, since a printed
 * sheet cannot be tapped.
 */
export function Hint({ label, side = "after", className, children }: HintProps) {
	const [open, setOpen] = useState(false);
	const [pinned, setPinned] = useState(false);
	// Keyboard focus holds the bubble open until it leaves; mouse focus, which
	// a click also gives the button, must not, or a later hover sticks open.
	const [keyboard, setKeyboard] = useState(false);
	const [shift, setShift] = useState(0);
	const id = useId();
	const root = useRef<HTMLSpanElement>(null);
	const bubble = useRef<HTMLSpanElement>(null);

	const close = useCallback(() => {
		setOpen(false);
		setPinned(false);
		setKeyboard(false);
	}, []);

	useDismiss(open, root, close);

	// Opens from the icon's left edge, then slides left just far enough to
	// stay on screen and inside any box that clips it, and never past the
	// left edge of either.
	useLayoutEffect(() => {
		if (!open || !bubble.current || !root.current) return;
		const icon = root.current.getBoundingClientRect();
		const width = bubble.current.getBoundingClientRect().width;
		// The edges the bubble must stay inside: the screen's, and those of any
		// box above it that clips what runs past it, such as a table that scrolls.
		let left = 8;
		let right = document.documentElement.clientWidth - 8;
		for (let box = root.current.parentElement; box; box = box.parentElement) {
			if (getComputedStyle(box).overflowX === "visible") continue;
			const edges = box.getBoundingClientRect();
			left = Math.max(left, edges.left);
			right = Math.min(right, edges.right);
		}
		const slide = Math.min(0, right - (icon.left + width));
		setShift(Math.max(slide, left - icon.left));
	}, [open]);

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: focusout bubbles to the root so focus leaving the button or the bubble closes it
		<span
			ref={root}
			className={["hint", className].filter(Boolean).join(" ")}
			data-side={side}
			data-open={open || undefined}
			onBlur={(event) => {
				// Focus moving between the button and the bubble is not leaving.
				if (root.current?.contains(event.relatedTarget as Node | null)) return;
				close();
			}}
			onPointerEnter={(event) => {
				// A finger never hovers: a tap opens through the click instead.
				if (event.pointerType !== "touch") setOpen(true);
			}}
			onPointerLeave={(event) => {
				if (event.pointerType === "touch" || pinned || keyboard) return;
				setOpen(false);
			}}
		>
			<button
				type="button"
				aria-label={label}
				aria-describedby={id}
				aria-expanded={open}
				onFocus={(event) => {
					// :focus-visible is the browser's own word for keyboard focus; a press
					// that focuses the button does not match it. Where the selector is
					// unknown, focus counts as the keyboard's.
					let visible = true;
					try {
						visible = event.currentTarget.matches(":focus-visible");
					} catch {
						visible = true;
					}
					if (visible) {
						setKeyboard(true);
						setOpen(true);
					}
				}}
				onClick={() => {
					if (pinned) close();
					else {
						setPinned(true);
						setOpen(true);
					}
				}}
			>
				<Info size={14} aria-hidden="true" />
			</button>
			<span
				ref={bubble}
				role="tooltip"
				id={id}
				className="hint-bubble"
				style={shift ? { left: shift } : undefined}
				// A press on the bubble's text must not pull focus off the button.
				onMouseDown={(event) => event.preventDefault()}
			>
				{children}
			</span>
		</span>
	);
}
