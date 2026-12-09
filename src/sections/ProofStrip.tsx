import type { ReactNode } from "react";
import { newTabProps } from "../lib/newTabProps";
import type { Surface } from "./siteConfig";

/** One proof fact: a short figure or claim, and the line that says what it is. */
export interface ProofItem {
	/** The figure or the claim, e.g. "4.9" with a star row, or "Since 2009". */
	value: ReactNode;
	/** What it is, e.g. "312 Google reviews". */
	label: ReactNode;
	/**
	 * The page the fact points at, such as the reviews it counts. Set, the
	 * value and the label together are one link; left out (the default), the
	 * fact is plain text.
	 */
	href?: string;
	/**
	 * Whether the link opens in a new tab. Defaults to false. A `mailto:`,
	 * `tel:`, or `sms:` link never does, whatever this says.
	 */
	newTab?: boolean;
}

export interface ProofFactProps extends ProofItem {
	/** The element it is drawn as: `li` inside a list of its own, else a `div` (the default). */
	as?: "div" | "li";
}

/**
 * One proof fact: its figure over its label. `ProofStrip` draws a row of
 * them, and a `Marquee` scrolls them when each is put inside it as a child,
 * the same piece in both, styled in the package sheet (its value and label
 * keep the classes `ProofStrip` has always worn, so a site's overrides
 * still reach them). With `href` the whole fact is one link that keeps the
 * fact's colors and the pointer cursor, underlined under a resting pointer
 * and ringed in its words' color under the keyboard's focus, and named by
 * its figure and its label with a pause between ("4.9, 312 reviews"); in a
 * `Marquee` a press on it is the link's, never the row's.
 */
export function ProofFact({ value, label, href, newTab = false, as: Tag = "div" }: ProofFactProps) {
	const figure = <strong className="proof-strip-value">{value}</strong>;
	const caption = <span className="proof-strip-label">{label}</span>;
	return (
		<Tag className="proof-fact">
			{href ? (
				<a className="proof-fact-link" href={href} {...newTabProps(href, newTab)}>
					{figure}
					{/* A link's name runs its parts together, so a pause is said between them. */}
					<span className="visually-hidden">, </span>
					{caption}
				</a>
			) : (
				<>
					{figure}
					{caption}
				</>
			)}
		</Tag>
	);
}

export interface ProofStripProps {
	items: ProofItem[];
	/** The band's background. Defaults to the page surface. */
	surface?: Surface;
	/** The list's accessible name, e.g. "Why people choose us". Omit for none. */
	ariaLabel?: string;
	id?: string;
}

/**
 * A single row of short proof facts set right under a hero: a figure over
 * its label, as many as fit across, wrapping to a clean grid on a phone.
 * The facts are the business's own and arrive as data; a strip carries no
 * claim of its own. For a row that scrolls instead, put `ProofFact`s in a
 * `Marquee`.
 */
export function ProofStrip({ items, surface = "default", ariaLabel, id }: ProofStripProps) {
	return (
		<section
			className={["proof-strip", surface === "alt" && "surface-alt"].filter(Boolean).join(" ")}
			id={id}
		>
			<ul className="wrap proof-strip-list" aria-label={ariaLabel}>
				{items.map((item, i) => (
					<ProofFact
						// biome-ignore lint/suspicious/noArrayIndexKey: proof facts are static content in a fixed order
						key={i}
						as="li"
						value={item.value}
						label={item.label}
						href={item.href}
						newTab={item.newTab}
					/>
				))}
			</ul>
		</section>
	);
}
