import type { BreadcrumbItem } from "../lib/breadcrumbList";
import { useWithBase } from "../routing/BasePathProvider";

/** What `Breadcrumbs` takes: the trail, its name, and a class. */
export interface BreadcrumbsProps {
	/** The trail from the first step to the current page, which is the last. */
	items: BreadcrumbItem[];
	/** What a screen reader calls the trail. Defaults to "Breadcrumb". */
	ariaLabel?: string;
	className?: string;
}

/**
 * Shows where a page sits under the site, as a trail of links back up to
 * the home page, in a full width band under the header. Each step before
 * the last is a link when it has an `href`; the last is the current page,
 * marked `aria-current="page"` and never a link. The slash between steps is
 * drawn by the sheet, so a screen reader hears the steps alone. The same
 * items build the trail's structured data through `breadcrumbListJSONLD`.
 * With no items it draws nothing, and the page writes no structured data
 * script for the trail either.
 */
export function Breadcrumbs({ items, ariaLabel = "Breadcrumb", className }: BreadcrumbsProps) {
	const withBase = useWithBase();
	if (items.length === 0) return null;
	const last = items.length - 1;
	return (
		<nav className={["breadcrumbs", className].filter(Boolean).join(" ")} aria-label={ariaLabel}>
			<div className="wrap">
				<ol>
					{items.map((item, at) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: a trail is fixed content in a fixed order, and two steps may share words
						<li key={at} aria-current={at === last ? "page" : undefined}>
							{at !== last && item.href ? (
								<a href={withBase(item.href)}>{item.label}</a>
							) : (
								item.label
							)}
						</li>
					))}
				</ol>
			</div>
		</nav>
	);
}
