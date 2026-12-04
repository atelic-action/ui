import type { CSSProperties, ReactNode } from "react";
import { navIcons } from "../chrome/icons";
import { newTabProps } from "../lib/newTabProps";
import { SectionHeading } from "../primitives";
import { useWithBase } from "../routing/BasePathProvider";
import type { NavIcon } from "../types";
import type { Surface } from "./siteConfig";

interface FeatureCardBase {
	/** Small mono index label, e.g. "01". */
	num?: string;
	/**
	 * An icon for what the card is about, picked by name from the package's
	 * icon set (the names a menu's icon rows take), drawn to the left of the
	 * title in the primary color (10.8.0). Left out, the card draws none.
	 */
	icon?: NavIcon;
	title: string;
}

/**
 * A card is either a link or a card that contains one, never both. The linked
 * variant wraps the whole card in an anchor, and an anchor inside an anchor is
 * invalid markup that browsers silently unnest, so a linked card's description
 * stays plain text. The unlinked variant takes a node, which is how a word
 * inside a card links to its definition.
 *
 * That node is inline content only: the description renders inside the card's
 * `<p>`, so a block element (`p`, `div`, `ul`) nested there is invalid markup.
 * TypeScript has no phrasing content type to say so, which leaves it a rule
 * rather than a constraint.
 */
export type FeatureCard =
	| (FeatureCardBase & {
			description: ReactNode;
			href?: never;
			linkLabel?: never;
			external?: never;
	  })
	| (FeatureCardBase & {
			description: string;
			href: string;
			linkLabel?: string;
			/** Opens in a new tab, except on mailto, tel, and sms links, and says so to a screen reader. */
			external?: boolean;
	  });

export interface FeatureGridProps {
	eyebrow?: string;
	/** Deprecated no-op: the eyebrow's trailing fade is now its only rendering. */
	eyebrowRun?: boolean;
	title: ReactNode;
	/** A line or two under the heading, before the cards. */
	lead?: ReactNode;
	items: FeatureCard[];
	/** Cards per row at desktop width (default 4). */
	columns?: 2 | 3 | 4;
	surface?: Surface;
	id?: string;
	/**
	 * The words a screen reader hears after a card that opens in a new tab.
	 * Defaults to "opens in a new tab".
	 */
	newTabLabel?: string;
}

/** Numbered feature/service card grid with hover lift. */
export function FeatureGrid({
	eyebrow,
	title,
	lead,
	items,
	columns = 4,
	surface = "alt",
	id,
	newTabLabel = "opens in a new tab",
}: FeatureGridProps) {
	const withBase = useWithBase();
	const sectionClasses = ["section", surface === "alt" && "surface-alt"].filter(Boolean).join(" ");
	const gridStyle = { "--fg-cols": columns } as CSSProperties;
	return (
		<section className={sectionClasses} id={id}>
			<div className="wrap">
				<SectionHeading eyebrow={eyebrow} title={title} lead={lead} />
				<div className="feature-grid" style={gridStyle}>
					{items.map((item) => {
						const Icon = item.icon ? navIcons[item.icon] : null;
						const inner = (
							<>
								{item.num && <span className="feature-num">{item.num}</span>}
								{Icon ? (
									<div className="feature-title-row">
										<span className="feature-icon" aria-hidden="true">
											<Icon size={28} strokeWidth={1.75} />
										</span>
										<h3>{item.title}</h3>
									</div>
								) : (
									<h3>{item.title}</h3>
								)}
								<p>{item.description}</p>
								{item.href && item.linkLabel && (
									<span className="feature-link">
										{item.linkLabel} <span className="arrow">→</span>
									</span>
								)}
							</>
						);
						if (item.href) {
							const tab = newTabProps(item.href, item.external);
							return (
								<a key={item.title} className="feature-card" href={withBase(item.href)} {...tab}>
									{inner}
									{/* Said to a screen reader only, as the card's last words. */}
									{tab.target && <span className="visually-hidden">, {newTabLabel}</span>}
								</a>
							);
						}
						return (
							<div key={item.title} className="feature-card">
								{inner}
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
