import type { ReactNode } from "react";
import { Eyebrow, Lead } from "../primitives";
import { PrimaryButton, SecondaryButton } from "../primitives/CallToAction";
import type { SiteConfig, Surface } from "./siteConfig";

export interface CTASectionProps {
	/** The site's primary action, `site.cta`; a whole `SiteConfig` passes as it is. */
	site: Pick<SiteConfig, "cta">;
	eyebrow?: string;
	title: ReactNode;
	lead?: ReactNode;
	/**
	 * Overrides the primary action; by default the site's primary CTA
	 * (site.cta) renders so every page closes with the same conversion
	 * action in the same style. `newTab` opens an outside address in a new
	 * tab with `rel="noopener"` (a `mailto:`, `tel:`, or `sms:` link never
	 * does); it defaults to false.
	 */
	primary?: { label: string; href: string; newTab?: boolean };
	/**
	 * Page-contextual secondary action; always a ghost button, always second.
	 * `newTab` works as on `primary`, and defaults to false.
	 */
	secondary?: { label: string; href: string; newTab?: boolean };
	/**
	 * A line of small print under the actions, in the quiet gray: the terms
	 * an offer is good for, say. Left out, nothing is drawn under the
	 * actions. Defaults to none.
	 */
	footnote?: ReactNode;
	/**
	 * The band's background. Defaults to `"alt"`, so the closer stands apart
	 * from a page body on the page surface; two in a row take one of each.
	 */
	surface?: Surface;
}

/**
 * The standard closing CTA: primary action from the site config, ghost
 * secondary, and an optional line of small print under them. With
 * `primary` and `footnote` it is also the closing block a page sets before
 * the site's own closer (an offer, a referral), on the other surface.
 */
export function CTASection({
	site,
	eyebrow,
	title,
	lead,
	primary,
	secondary,
	footnote,
	surface = "alt",
}: CTASectionProps) {
	const classes = ["section", "final-cta", surface === "alt" && "surface-alt"]
		.filter(Boolean)
		.join(" ");
	const primaryAction = primary ?? {
		label: site.cta.label,
		href: site.cta.href,
		newTab: site.cta.external,
	};
	return (
		<section className={classes}>
			<div className="wrap center">
				{eyebrow && <Eyebrow center>{eyebrow}</Eyebrow>}
				<h2>{title}</h2>
				{lead && <Lead className="cta-lead">{lead}</Lead>}
				<div className="cta-row center">
					<PrimaryButton href={primaryAction.href} newTab={primaryAction.newTab}>
						{primaryAction.label}
					</PrimaryButton>
					{secondary && (
						<SecondaryButton href={secondary.href} newTab={secondary.newTab}>
							{secondary.label}
						</SecondaryButton>
					)}
				</div>
				{footnote != null && typeof footnote !== "boolean" && footnote !== "" && (
					<p className="muted cta-footnote">{footnote}</p>
				)}
			</div>
		</section>
	);
}
