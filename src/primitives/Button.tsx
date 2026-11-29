import type { CSSProperties, ReactNode } from "react";
import { newTabProps } from "../lib/newTabProps";
import { telText } from "../lib/phoneText";
import { useWithBase } from "../routing/BasePathProvider";

export interface ButtonProps {
	/** The look: `primary` (the default), `dark`, or `ghost`. */
	variant?: "primary" | "dark" | "ghost";
	/** `md` (the default) or `lg`. */
	size?: "md" | "lg";
	/** Inverts ghost styling for use on dark surfaces. */
	onDark?: boolean;
	/** Appends the animated arrow glyph. */
	arrow?: boolean;
	/**
	 * Link target: an internal path ("/services") or protocol link
	 * (https, tel, mailto). Marketing pages navigate as an MPA, so plain
	 * anchors are intentional here.
	 */
	href?: string;
	/** Open href in a new tab with rel="noopener". */
	newTab?: boolean;
	/**
	 * The type of the real button drawn when there is no `href`: `submit` for a
	 * form's submit. Defaults to `button`. With an `href` the control is a link
	 * and this is not read.
	 */
	type?: "submit" | "button";
	/** Called on a click, whether the button is a link or a real button. */
	onClick?: () => void;
	ariaLabel?: string;
	className?: string;
	style?: CSSProperties;
	children: ReactNode;
}

/**
 * A link or a button in one of three looks and two sizes, for the shapes a
 * page's call to action is not (a form's submit, a dark surface, a header's
 * compact button); a page's own call to action is `PrimaryButton`, with
 * `SecondaryButton` beside it. It is an anchor when it has an `href` and a
 * real button otherwise. A root path `href` takes the base path from
 * `BasePathProvider`, and with no provider above it renders as given. Its
 * arrow is hidden from the name a screen reader hears.
 */
export function Button({
	variant = "primary",
	size = "md",
	onDark = false,
	arrow = false,
	href,
	newTab = false,
	type,
	onClick,
	ariaLabel,
	className,
	style,
	children,
}: ButtonProps) {
	const withBase = useWithBase();
	const classes = [
		"btn",
		`btn-${variant}`,
		size === "lg" && "btn-lg",
		onDark && "on-dark",
		className,
	]
		.filter(Boolean)
		.join(" ");

	// A call button with words beside its number holds the number whole.
	const content = (
		<>
			{telText(href, children)}
			{arrow && (
				<span className="arrow" aria-hidden="true">
					→
				</span>
			)}
		</>
	);

	if (href) {
		return (
			<a
				href={withBase(href)}
				className={classes}
				style={style}
				aria-label={ariaLabel}
				onClick={onClick}
				{...newTabProps(href, newTab)}
			>
				{content}
			</a>
		);
	}
	return (
		<button
			type={type ?? "button"}
			className={classes}
			style={style}
			aria-label={ariaLabel}
			onClick={onClick}
		>
			{content}
		</button>
	);
}
