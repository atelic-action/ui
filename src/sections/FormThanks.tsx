import { Check } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { Callout } from "../components/Callout";
import { Disclosure } from "../components/Disclosure";
import { Button } from "../primitives/Button";
import { PrimaryButton, SecondaryButton } from "../primitives/CallToAction";

/** One row of what was sent, read back: what it is, and what the visitor gave. */
export interface FormThanksRow {
	label: string;
	value: ReactNode;
}

/** The one place a thanks sends the visitor on to, drawn as its primary button. */
export interface FormThanksAction {
	label: string;
	href: string;
	/** Opens in a new tab, through `newTabProps`; never for a protocol link. */
	newTab?: boolean;
}

/**
 * TEMPORARY, for the comparison only: which of the three designs a thanks
 * draws, and the one it replaces. The final keeps one and drops this.
 */
export type FormThanksLayout = "current" | "card" | "split" | "compact";

export interface FormThanksProps {
	layout?: FormThanksLayout;
	/** Takes focus once the thanks is drawn, so a screen reader reads it. */
	titleRef: RefObject<HTMLDivElement | null>;
	headingLevel: number;
	title: ReactNode;
	/** The line under the heading; none draws no element. */
	lead?: ReactNode;
	/** What was sent, read back; none draws no list. */
	rows: FormThanksRow[];
	/** The heading over what was sent, where a design sets it apart. */
	summaryHeading: string;
	stepsHeading?: string;
	steps?: ReactNode[];
	/** Anything a form adds under the steps, such as its phone line. */
	extra?: ReactNode;
	action?: FormThanksAction;
	/** The words of the control that brings the form back. */
	again: string;
	onAgain: () => void;
	rootRef?: RefObject<HTMLDivElement | null>;
	className?: string;
	/** What the good tone's icon is called to a screen reader, in the compact design. */
	markLabel?: string;
}

/**
 * The thanks a form draws once it is sent, shared by `ContactForm` and
 * `ScheduleRequestForm`: a check, the heading (focused when drawn, a heading
 * by role, Component Rules 21), the lead, what was sent read back, the steps
 * that follow, and the way on and the way back to the form. It wears a card
 * of its own, which it drops inside a `ContactSection` card, so a form
 * replaced by its thanks keeps the surface and width it had.
 */
export function FormThanks(props: FormThanksProps) {
	const layout = props.layout ?? "card";
	if (layout === "current") return <CurrentThanks {...props} />;
	if (layout === "split") return <SplitThanks {...props} />;
	if (layout === "compact") return <CompactThanks {...props} />;
	return <CardThanks {...props} />;
}

function rootClass(layout: string, className?: string) {
	return ["form-thanks", `is-${layout}`, className].filter(Boolean).join(" ");
}

function Title({
	titleRef,
	headingLevel,
	children,
}: {
	titleRef: RefObject<HTMLDivElement | null>;
	headingLevel: number;
	children: ReactNode;
}) {
	return (
		// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
		<div
			ref={titleRef}
			className="form-thanks-title"
			role="heading"
			aria-level={headingLevel}
			tabIndex={-1}
		>
			{children}
		</div>
	);
}

function Mark() {
	return (
		<div className="form-thanks-mark" aria-hidden="true">
			<Check size={22} strokeWidth={2.75} />
		</div>
	);
}

function Summary({ rows, stacked = false }: { rows: FormThanksRow[]; stacked?: boolean }) {
	return (
		<dl className={["form-thanks-summary", stacked && "is-stacked"].filter(Boolean).join(" ")}>
			{rows.map((row) => (
				<div key={row.label}>
					<dt>{row.label}</dt>
					<dd>{row.value}</dd>
				</div>
			))}
		</dl>
	);
}

function Steps({
	stepsHeading,
	steps,
	headingLevel,
}: Pick<FormThanksProps, "stepsHeading" | "steps" | "headingLevel">) {
	if (!steps?.length) return null;
	return (
		<div className="form-thanks-next">
			{stepsHeading && (
				// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
				<div className="form-thanks-subhead" role="heading" aria-level={headingLevel + 1}>
					{stepsHeading}
				</div>
			)}
			<ol className="form-thanks-steps">
				{steps.map((step, at) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: the steps are a fixed list, drawn once
					<li key={at}>
						<span className="form-thanks-step-n" aria-hidden="true">
							{at + 1}
						</span>
						<span>{step}</span>
					</li>
				))}
			</ol>
		</div>
	);
}

function Actions({
	action,
	again,
	onAgain,
	compact = false,
}: Pick<FormThanksProps, "action" | "again" | "onAgain"> & { compact?: boolean }) {
	if (compact)
		return (
			<div className="form-thanks-actions">
				{action && (
					<Button href={action.href} newTab={action.newTab} arrow>
						{action.label}
					</Button>
				)}
				<Button variant="ghost" onClick={onAgain}>
					{again}
				</Button>
			</div>
		);
	return (
		<div className="form-thanks-actions">
			{action && (
				<PrimaryButton href={action.href} newTab={action.newTab}>
					{action.label}
				</PrimaryButton>
			)}
			<SecondaryButton onClick={onAgain}>{again}</SecondaryButton>
		</div>
	);
}

function Lead({ lead }: { lead: ReactNode }) {
	if (lead === null || lead === undefined || lead === false) return null;
	return <p className="form-thanks-lead">{lead}</p>;
}

/** A: one card in the form's place, the read back ruled under the heading. */
function CardThanks(props: FormThanksProps) {
	const { rows, extra } = props;
	return (
		<div ref={props.rootRef} className={rootClass("card", props.className)}>
			<div className="form-thanks-head">
				<Mark />
				<div className="form-thanks-head-text">
					<Title titleRef={props.titleRef} headingLevel={props.headingLevel}>
						{props.title}
					</Title>
					<Lead lead={props.lead} />
				</div>
			</div>
			{rows.length > 0 && <Summary rows={rows} />}
			<Steps {...props} />
			{extra}
			<Actions {...props} />
		</div>
	);
}

/** B: the confirmation beside what was sent, in a well of its own, the actions across the foot. */
function SplitThanks(props: FormThanksProps) {
	const { rows, extra } = props;
	return (
		<div
			ref={props.rootRef}
			className={rootClass("split", props.className)}
			data-summary={rows.length > 0 ? "" : undefined}
		>
			<div className="form-thanks-main">
				<Mark />
				<Title titleRef={props.titleRef} headingLevel={props.headingLevel}>
					{props.title}
				</Title>
				<Lead lead={props.lead} />
				<Steps {...props} />
				{extra}
			</div>
			{rows.length > 0 && (
				<div className="form-thanks-well">
					{/* biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21) */}
					<div className="form-thanks-subhead" role="heading" aria-level={props.headingLevel + 1}>
						{props.summaryHeading}
					</div>
					<Summary rows={rows} stacked />
				</div>
			)}
			{/* The actions span the card under both columns, so they stay one row
			    beside each other and follow the read back on a phone. */}
			<Actions {...props} />
		</div>
	);
}

/** C: a good tone band with the heading, the read back folded under it, the actions in a row. */
function CompactThanks(props: FormThanksProps) {
	const { rows, extra } = props;
	return (
		<div ref={props.rootRef} className={rootClass("compact", props.className)}>
			<Callout
				tone="good"
				variant="box"
				className="form-thanks-band"
				toneLabel={props.markLabel ?? "Sent"}
				title={
					<Title titleRef={props.titleRef} headingLevel={props.headingLevel}>
						{props.title}
					</Title>
				}
			>
				{props.lead !== null && props.lead !== undefined && props.lead !== false
					? props.lead
					: undefined}
			</Callout>
			{rows.length > 0 && (
				<Disclosure label={props.summaryHeading} className="form-thanks-fold">
					<Summary rows={rows} />
				</Disclosure>
			)}
			<Steps {...props} />
			{extra}
			<Actions {...props} compact />
		</div>
	);
}

/** The thanks as 11.0.1 draws it, kept only so the comparison can show it. */
function CurrentThanks(props: FormThanksProps) {
	const { rows } = props;
	return (
		<div
			ref={props.rootRef}
			className={["contact-thanks", props.className].filter(Boolean).join(" ")}
		>
			<div className="contact-thanks-mark" aria-hidden="true">
				<Check size={26} strokeWidth={2.5} />
			</div>
			{/* biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21) */}
			<div
				ref={props.titleRef}
				className="contact-thanks-title"
				role="heading"
				aria-level={props.headingLevel}
				tabIndex={-1}
			>
				{props.title}
			</div>
			{props.lead !== null && props.lead !== undefined && props.lead !== false && (
				<p className="contact-thanks-lead">{props.lead}</p>
			)}
			{rows.length > 0 && (
				<dl className="contact-thanks-summary">
					{rows.map((row) => (
						<div key={row.label}>
							<dt>{row.label}</dt>
							<dd>{row.value}</dd>
						</div>
					))}
				</dl>
			)}
			{props.steps && props.steps.length > 0 && (
				<>
					{props.stepsHeading && (
						// biome-ignore lint/a11y/useSemanticElements: a heading element would take a site's bare heading rules (Component Rules 21)
						<div
							className="contact-thanks-steps-head"
							role="heading"
							aria-level={props.headingLevel + 1}
						>
							{props.stepsHeading}
						</div>
					)}
					<ol className="contact-thanks-steps">
						{props.steps.map((step, at) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: the steps are a fixed list, drawn once
							<li key={at}>{step}</li>
						))}
					</ol>
				</>
			)}
			{props.extra}
			<button type="button" className="contact-thanks-again" onClick={props.onAgain}>
				{props.again}
			</button>
		</div>
	);
}
