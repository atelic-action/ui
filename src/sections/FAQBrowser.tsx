import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useWithBase } from "../routing/BasePathProvider";
import {
	type FAQCTA,
	FAQCTALink,
	type FAQListItem,
	FAQRow,
	type FAQRowLabels,
	useCopiedLink,
} from "./FAQList";
import { JumpRail } from "./JumpRail";
import { firstBandGround, ResourceBrowser, type ResourceBrowserHero } from "./ResourceBrowser";

export type { FAQCTA };

export interface FAQEntry extends FAQListItem {
	/** Stable slug; doubles as the deep-link anchor, e.g. "do-you-take-insurance". */
	id: string;
	/** Plain-text answer for search matching and FAQPage structured data. */
	answerText: string;
}

export interface FAQCategory {
	/** Stable slug; doubles as the section anchor. */
	id: string;
	title: string;
	/** Short label for the sticky tab bar; falls back to title. */
	tabLabel?: string;
	description?: string;
	/** Optional link line rendered under the category's card group. */
	cta?: FAQCTA;
	items: FAQEntry[];
}

export interface FAQBrowserProps extends FAQRowLabels {
	/**
	 * The page opener over the search: the page's one `h1`, a line under it,
	 * and its ground (`surface`, `alt` unless set) and kicker rule
	 * (`eyebrowRule`, drawn unless false), as `PageHero` takes them.
	 */
	hero: ResourceBrowserHero;
	/**
	 * Anything set between the opener and the page's body, such as a row of
	 * proof (a `Marquee` of `ProofFact`s). It shows whatever is searched,
	 * and it is not a band: the body's first band takes the ground
	 * `firstBandGround` gives whether this is filled or not. A strip here
	 * that should stand apart from that band sets its own ground (`Marquee`'s
	 * `surface`). Left out, nothing is drawn.
	 */
	afterHero?: ReactNode;
	/**
	 * The categories, in the order the page sets them, each a band. The bands
	 * alternate their grounds from the one `firstBandGround` gives for the
	 * opener's: the page surface, `default`, unless the opener wears it, when
	 * the first band is `alt`.
	 */
	categories: FAQCategory[];
	searchPlaceholder?: string;
	browseAllLabel?: string;
	/** Where the no match line sends a reader to ask instead. Defaults to "/contact". */
	contactHref?: string;
}

/** A search reads a question and its answer. */
const searchText = (item: FAQEntry) => [item.question, item.answerText];

/**
 * The full FAQ page organism: centered help hero with live search, a sticky
 * category tab bar with scroll spy, and per-category card groups with
 * expand-all, back-to-top, and per-question deep links. Search hides
 * non-matching questions and empty categories. The opener and the search are
 * `ResourceBrowser`'s, the page any searchable set of things sits on.
 */
export function FAQBrowser({
	hero,
	afterHero,
	categories,
	searchPlaceholder = "Search questions or keywords",
	browseAllLabel = "Browse all questions ↓",
	contactHref = "/contact",
	...labels
}: FAQBrowserProps) {
	const withBase = useWithBase();
	const [openIds, setOpenIds] = useState<Set<string>>(new Set());
	const { copiedID, copy: copyLink } = useCopiedLink();
	const entries = useMemo(() => categories.flatMap((cat) => cat.items), [categories]);

	/** The categories as a search leaves them: its matches alone, and no category left empty by it. */
	function filter(matches: FAQEntry[], query: string) {
		if (!query) return categories;
		const kept = new Set(matches);
		return categories
			.map((cat) => ({ ...cat, items: cat.items.filter((item) => kept.has(item)) }))
			.filter((cat) => cat.items.length > 0);
	}

	// Deep link: #<item-id> opens and scrolls to that question on load.
	useEffect(() => {
		const id = window.location.hash.slice(1);
		if (!id) return;
		const target = categories.flatMap((c) => c.items).find((item) => item.id === id);
		if (!target) return;
		setOpenIds((prev) => new Set(prev).add(id));
		requestAnimationFrame(() => {
			document.getElementById(id)?.scrollIntoView({ block: "center" });
		});
	}, [categories]);

	function toggle(id: string) {
		setOpenIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	function toggleAll(cat: FAQCategory) {
		const allOpen = cat.items.every((item) => openIds.has(item.id));
		setOpenIds((prev) => {
			const next = new Set(prev);
			for (const item of cat.items) {
				if (allOpen) next.delete(item.id);
				else next.add(item.id);
			}
			return next;
		});
	}

	return (
		<ResourceBrowser
			hero={hero}
			afterHero={afterHero}
			items={entries}
			searchText={searchText}
			searchPlaceholder={searchPlaceholder}
			searchLabel="Search questions"
			clearLabel="Clear search"
			bodyDrawsEmpty
			classPrefix="faq"
			underSearch={(matches, query) => {
				// The first category the page renders, which a search may have
				// hidden the first one of; with nothing matching, no link.
				const first = filter(matches, query)[0];
				return browseAllLabel && first ? (
					<a className="faq-browse-all" href={`#cat-${first.id}`}>
						{browseAllLabel}
					</a>
				) : null;
			}}
		>
			{(matches, query) => {
				const filtered = filter(matches, query);
				return (
					<>
						<JumpRail
							ariaLabel="Question categories"
							items={filtered.map((cat) => ({
								id: `cat-${cat.id}`,
								label: cat.tabLabel ?? cat.title,
							}))}
						/>

						<div
							className={
								firstBandGround(hero.surface) === "alt" ? "faq-cats starts-alt" : "faq-cats"
							}
						>
							{filtered.map((cat) => {
								const allOpen =
									cat.items.length > 0 && cat.items.every((item) => openIds.has(item.id));
								return (
									<section className="faq-cat" id={`cat-${cat.id}`} key={cat.id}>
										<div className="wrap">
											<h2>{cat.title}</h2>
											<div className="faq-cat-head">
												{cat.description && <p className="faq-cat-desc">{cat.description}</p>}
												<div className="faq-utils">
													<button type="button" className="faq-util" onClick={() => toggleAll(cat)}>
														{allOpen ? "Collapse all" : "Expand all"}
													</button>
													<button
														type="button"
														className="faq-util"
														onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
													>
														Back to top ↑
													</button>
												</div>
											</div>
											<div className="faq-group">
												{cat.items.map((item) => (
													<FAQRow
														key={item.id}
														item={item}
														open={openIds.has(item.id)}
														copied={copiedID === item.id}
														onToggle={() => toggle(item.id)}
														onCopy={() => copyLink(item.id)}
														{...labels}
													/>
												))}
											</div>
											{cat.cta && <FAQCTALink cta={cat.cta} className="faq-cat-cta" />}
										</div>
									</section>
								);
							})}
							{query && filtered.length === 0 && (
								<div className="wrap resource-empty faq-empty">
									<p>
										No questions match "{query}". Try another word, or{" "}
										<a href={withBase(contactHref)}>reach out directly</a>. We're happy to help.
									</p>
								</div>
							)}
						</div>
					</>
				);
			}}
		</ResourceBrowser>
	);
}
