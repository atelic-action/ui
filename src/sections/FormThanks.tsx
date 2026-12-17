import type { ReactNode, RefObject } from "react";
import { Callout } from "../components/Callout";
import { Disclosure } from "../components/Disclosure";
import { Button } from "../primitives/Button";

/** One row of what was sent, read back in the thanks' fold. */
export interface FormThanksRow {
	/** What the row is, set as a label beside it ("Reply to"). */
	label: string;
	/** What the visitor gave, as they gave it; a link is fine. */
	value: ReactNode;
}

/**
 * One button under a thanks, a place to send the visitor on to. The buttons
 * draw in the order given, in a row that stacks full width on a phone.
 */
export interface FormThanksAction {
	/** The button's words. */
	label: string;
	/** Where it goes, a path on the site or a full address. */
	href: string;
	/** Opens in a new tab, through `newTabProps`, which never opens a protocol link in one. Defaults to false. */
	newTab?: boolean;
	/**
	 * The button's look: "primary", the filled button with the arrow, or
	 * "secondary", the outlined one. Defaults to primary for the first button
	 * and secondary for every one after it.
	 */
	variant?: "primary" | "secondary";
}

export interface FormThanksProps {
	/** The heading, the first thing the visitor reads once the form is sent. */
	title: ReactNode;
	/**
	 * The line under the heading, in `.form-thanks-lead`; null, false, or
	 * undefined draws none. None by default.
	 */
	lead?: ReactNode;
	/**
	 * The level a screen reader hears the heading at; the steps' heading is
	 * one under it. Defaults to 2.
	 */
	headingLevel?: number;
	/**
	 * A ref to the heading, so the form that drew the thanks can move focus to
	 * it once it is drawn and a screen reader reads it, as `ContactForm` and
	 * `ScheduleRequestForm` do. The heading takes focus from script alone and
	 * never sits in the tab order. None by default.
	 */
	titleRef?: RefObject<HTMLDivElement | null>;
	/** What was sent, read back in a fold that stays closed until opened; none draws no fold. None by default. */
	rows?: FormThanksRow[];
	/** The fold's label. Defaults to "What you sent". */
	summaryHeading?: string;
	/** The heading over the steps; none draws the list alone. None by default. */
	stepsHeading?: string;
	/** What happens next, any number, each numbered; none draws no heading and no list. None by default. */
	steps?: ReactNode[];
	/** Anything drawn under the steps and over the buttons, such as a line with the phone. None by default. */
	extra?: ReactNode;
	/** The buttons on, in the order given; none by default. */
	actions?: FormThanksAction[];
	/**
	 * The words of the control after the actions that brings the form back
	 * ("Send another message"), drawn only with `onAgain`. None by default.
	 */
	again?: string;
	/** Called when the again control is pressed; a form puts itself back, empty. */
	onAgain?: () => void;
	/** What the check beside the heading is called to a screen reader. Defaults to "Sent". */
	markLabel?: string;
	/** A ref to the thanks' root element. */
	rootRef?: RefObject<HTMLDivElement | null>;
	/** A class added beside `form-thanks` on the root. */
	className?: string;
}

/**
 * The thanks a form draws in its own place once it is sent; use it for any
 * form's sent state, as `ContactForm` and `ScheduleRequestForm` do. A band in
 * the good tone carries a check, the heading (a heading by role, Component
 * Rules 21), and the lead. Under it, what was sent folds away in a native
 * `Disclosure`, closed until opened, then the steps that follow, any number,
 * each numbered, then a row of buttons: the site's links on, in its order, and
 * the control that brings the form back. A part left empty draws nothing, so
 * a thanks with no rows, no steps, and no buttons is the band alone.
 */
export function FormThanks({
	titleRef,
	headingLevel = 2,
	title,
	lead,
	rows = [],
	summaryHeading = "What you sent",
	stepsHeading,
	steps = [],
	extra,
	actions = [],
	again,
	onAgain,
	markLabel = "Sent",
	rootRef,
	className,
}: FormThanksProps) {
	const hasLead = lead !== null && lead !== undefined && lead !== false;
	return (
		<div ref={rootRef} className={["form-thanks", className].filter(Boolean).join(" ")}>
			<Callout
				tone="good"
				variant="box"
				className="form-thanks-band"
				toneLabel={markLabel}
				title={
					// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
					<div
						ref={titleRef}
						className="form-thanks-title"
						role="heading"
						aria-level={headingLevel}
						tabIndex={-1}
					>
						{title}
					</div>
				}
			>
				{hasLead ? <div className="form-thanks-lead">{lead}</div> : undefined}
			</Callout>
			{rows.length > 0 && (
				<Disclosure label={summaryHeading} className="form-thanks-fold">
					<dl className="form-thanks-summary">
						{rows.map((row) => (
							<div key={row.label}>
								<dt>{row.label}</dt>
								<dd>{row.value}</dd>
							</div>
						))}
					</dl>
				</Disclosure>
			)}
			{steps.length > 0 && (
				<div className="form-thanks-next">
					{stepsHeading && (
						// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
						<div className="form-thanks-subhead" role="heading" aria-level={headingLevel + 1}>
							{stepsHeading}
						</div>
					)}
					<ol className="form-thanks-steps">
						{steps.map((step, at) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: a step's place is its identity; two steps may share words
							<li key={at} className="form-thanks-step">
								<span className="form-thanks-step-n" aria-hidden="true">
									{at + 1}
								</span>
								<span className="form-thanks-step-text">{step}</span>
							</li>
						))}
					</ol>
				</div>
			)}
			{extra}
			{(actions.length > 0 || (again && onAgain)) && (
				<div className="form-thanks-actions">
					{actions.map((action, at) => {
						const primary = (action.variant ?? (at === 0 ? "primary" : "secondary")) === "primary";
						return (
							<Button
								key={`${action.href} ${action.label}`}
								href={action.href}
								newTab={action.newTab}
								variant={primary ? "primary" : "ghost"}
								arrow={primary}
							>
								{action.label}
							</Button>
						);
					})}
					{again && onAgain && (
						<Button variant="ghost" onClick={onAgain}>
							{again}
						</Button>
					)}
				</div>
			)}
		</div>
	);
}
