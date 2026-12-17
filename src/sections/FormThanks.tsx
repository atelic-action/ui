import type { ReactNode, RefObject } from "react";
import { Callout } from "../components/Callout";
import { Disclosure } from "../components/Disclosure";
import { Button } from "../primitives/Button";

/** One row of what was sent, read back: what it is, and what the visitor gave. */
export interface FormThanksRow {
	label: string;
	value: ReactNode;
}

/**
 * One button under a thanks, a place to send the visitor on to. The buttons
 * draw in the order given, in a row that stacks full width on a phone.
 */
export interface FormThanksAction {
	label: string;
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
	/** Takes focus once the thanks is drawn, so a screen reader reads it. */
	titleRef: RefObject<HTMLDivElement | null>;
	/** The level the heading is read at; the steps' heading is one under it. */
	headingLevel: number;
	title: ReactNode;
	/**
	 * The line under the heading, in `.form-thanks-lead`; null, false, or
	 * undefined draws none.
	 */
	lead?: ReactNode;
	/** What was sent, read back; none draws no fold. */
	rows: FormThanksRow[];
	/** The fold's label, over what was sent. */
	summaryHeading: string;
	/** The heading over the steps; none draws the list alone. */
	stepsHeading?: string;
	/** The steps that follow, any number; none draws no heading and no list. */
	steps?: ReactNode[];
	/** Anything a form adds under the steps, such as its phone line. */
	extra?: ReactNode;
	/** The buttons on, in the order given; none by default. */
	actions?: FormThanksAction[];
	/** The words of the control that brings the form back; none draws no control. */
	again?: string;
	onAgain: () => void;
	/** What the check beside the heading is called to a screen reader. */
	markLabel: string;
	rootRef?: RefObject<HTMLDivElement | null>;
	className?: string;
}

/**
 * The thanks a form draws once it is sent, shared by `ContactForm` and
 * `ScheduleRequestForm`. A band in the good tone carries a check, the heading
 * (focused when drawn so a screen reader reads it, and a heading by role,
 * Component Rules 21), and the lead. Under it, what was sent folds away in a
 * native `Disclosure`, closed until opened, then the steps that follow, any
 * number, each numbered, then a row of buttons: the site's links on, in its
 * order, and the control that brings the form back. A part left empty draws
 * nothing, so a thanks with no rows, no steps, and no buttons is the band alone.
 */
export function FormThanks({
	titleRef,
	headingLevel,
	title,
	lead,
	rows,
	summaryHeading,
	stepsHeading,
	steps = [],
	extra,
	actions = [],
	again,
	onAgain,
	markLabel,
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
			{(actions.length > 0 || again) && (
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
					{again && (
						<Button variant="ghost" onClick={onAgain}>
							{again}
						</Button>
					)}
				</div>
			)}
		</div>
	);
}
