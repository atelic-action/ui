import { type ReactNode, useCallback, useRef } from "react";
import { Watermark } from "../components/Watermark";
import { useSamePageLinks } from "../hooks/useSamePageLinks";
import type { PageStop } from "../hooks/useScrollSpy";
import { formatHoursRange } from "../lib/hours";
import { BasePathProvider } from "../routing/BasePathProvider";
import { joinBase, normalizeBasePath, stripBase } from "../routing/basePath";
import type { CTA, Density, NavItem, SiteConfig } from "../sections/siteConfig";
import type { FooterColumn, ImageSource, NavLink, NavPanelSection } from "../types";
import { ClosingBar } from "./ClosingBar";
import { ContactDock } from "./ContactDock";
import { Copyright } from "./Copyright";
import { Footer } from "./Footer";
import { isKnownSection, isLinkColumn } from "./navSections";
import { SiteHeader, type SiteHeaderVariant } from "./SiteHeader";
import { SkipLink } from "./SkipLink";
import { StickyCTABar } from "./StickyCTABar";

export interface SiteShellProps {
	site: SiteConfig;
	/**
	 * The path being read, from the site's own router, with or without the
	 * base path. The package imports no router, so a site's wrapper passes it.
	 */
	currentPath: string;
	/**
	 * The prefix the site is served under. Defaults to `site.basePath`; a site
	 * whose build sets the base another way (a rehearsal build under
	 * `VITE_BASE_PATH`) passes what the build used. The shell mounts
	 * `BasePathProvider` with it, so every section inside reads the same base.
	 */
	basePath?: string;
	/** The header's links. Defaults to `site.nav`; the footer lists the same ones. */
	nav?: NavItem[];
	/**
	 * Home style pages with a full bleed hero get a transparent header, and
	 * their hero sits under it. Every other page starts below the fixed
	 * header: `<main>` clears it here, once, so no section has to.
	 */
	heroNav?: boolean;
	/**
	 * A page that closes on its own ask turns the mobile booking bar off,
	 * since that ask is the conversion surface there.
	 */
	stickyCTA?: boolean;
	/**
	 * Such a page also drops the site footer: when a page ends on its own
	 * sign off, the NAP footer after it steps on the close.
	 */
	footer?: boolean;
	/** Presentation mode: the page's stops replace the nav links and the CTA. */
	pageNav?: PageStop[];
	/**
	 * This page's own logo in the header, in the shape `site.logo` has, with
	 * its marks for a light ground and a dark one. It replaces the header's
	 * mark in every state the header draws (over a light band, over a dark
	 * hero, scrolled) and in the open phone menu, which wears the header's
	 * lockup; the lockup still links home under the site's name. The footer
	 * keeps `site.logo`. Left out, the header wears `site.logo`.
	 */
	pageLogo?: SiteConfig["logo"];
	/**
	 * This page's own call to action, in the shape `site.cta` has. It
	 * replaces the site's in the header, in the open phone menu (the
	 * header's own action, which `hideNavCTA` leaves there), and in the
	 * phone's sticky bar unless `pageStickyCTA` gives the bar its own; the bar
	 * then reads nothing from this one, and its `stickyLabel` and
	 * `stickyFromTop` apply only when `pageStickyCTA` is left out. Its
	 * `menuLabel` is read in the open menu in place of the site's. Nothing else in the shell draws the site's action: the
	 * footer has none, and the contact dock draws its own items. Left out,
	 * every place wears `site.cta`.
	 */
	pageCTA?: CTA;
	/**
	 * The phone's sticky bar's own action, in the shape `site.cta` has, for a
	 * page whose bar leads somewhere other than its header (a bar that says
	 * "Book a Visit" under a header that says "Get a Quote"). It replaces the
	 * bar's link alone, under the base path as the header's is, its
	 * `external`, `stickyLabel`, and `stickyFromTop` read from it; the header
	 * and the open phone menu keep `pageCTA`, or `site.cta`, and the call
	 * button beside it is unchanged. Left out, the bar wears the header's
	 * action, `pageCTA` or `site.cta`, as before. `stickyCTA` off removes the bar
	 * and this with it; `menuLabel` and `arrow` here are not drawn (10.5.0).
	 */
	pageStickyCTA?: CTA;
	/** Match the header to a dark page surface. */
	navOnDark?: boolean;
	/** Hide the header's primary CTA (e.g. a reveal, where the ask is the letter). The menu keeps it. */
	hideNavCTA?: boolean;
	/**
	 * The practice's credit on the closing bar's right side. Defaults on
	 * (client sites carry it); the practice's own site turns it off, since
	 * crediting yourself on your own page reads as noise. Off leaves the right
	 * side empty unless the site gives a note. The copyright prints either way.
	 */
	credit?: boolean;
	/**
	 * The section spacing, set on the `.atelic-ui` root as `data-density`.
	 * Defaults to `site.density`, then `default`; `comfortable` is the roomier
	 * spacing sites had before 8.0.0, close to it though not to the pixel.
	 */
	density?: Density;
	/**
	 * Mounts the contact dock when the config supplies `contactDock`.
	 * Defaults on; a page that closes on its own ask turns it off.
	 */
	contactDock?: boolean;
	children: ReactNode;
}

/**
 * The marketing page wrapper: the `.atelic-ui` scope around the skip link,
 * the header, `<main>`, the sticky CTA bar, the footer with its closing bar,
 * and, when `site.gate.watermark` is on, the watermark, all mapped from the
 * site's config (the watermark is off by default since 9.6.0). It mounts the
 * contact dock when the config gives `contactDock`, the base path provider
 * every section inside reads (`basePath`), and the section spacing on its
 * root (`density`). A link inside it to
 * the page being read goes back to the top instead of loading the page again
 * (9.4.1, `useSamePageLinks`). Moved here from
 * template-marketing in 0.19.0 (ATE-643); a site keeps a wrapper a few lines
 * long that reads the path from its router and passes it in.
 */
export function SiteShell({
	site,
	currentPath,
	basePath,
	nav,
	heroNav = false,
	stickyCTA = true,
	footer = true,
	pageNav,
	pageLogo,
	pageCTA,
	pageStickyCTA,
	navOnDark = false,
	hideNavCTA = false,
	credit = true,
	density,
	contactDock = true,
	children,
}: SiteShellProps) {
	const base = normalizeBasePath(basePath ?? site.basePath);
	// Every href and src handed to the chrome carries the base path (a no op at
	// the root), through these helpers alone: a path, a path that may be
	// absent, and a list or a picture whose own path takes it. The current path
	// is compared against those hrefs, so it is put in the same form whether
	// or not the router reports it with the base.
	const withBase = (path: string) => joinBase(base, path);
	const maybeBase = <T extends string | undefined>(path: T): T =>
		(path === undefined ? path : withBase(path)) as T;
	const based = <T extends { href: string }>(items: T[] | undefined) =>
		items?.map((item) => ({ ...item, href: withBase(item.href) }));
	function image<T extends { src: string }>(picture: T): T;
	function image<T extends { src: string }>(picture: T | undefined): T | undefined;
	function image<T extends { src: string }>(picture: T | undefined) {
		if (!picture) return picture;
		// A picture's set of widths takes the base on every cut, as its src does.
		const { sources } = picture as { sources?: ImageSource[] };
		return {
			...picture,
			src: withBase(picture.src),
			...(sources ? { sources: sources.map((cut) => ({ ...cut, src: withBase(cut.src) })) } : {}),
		};
	}
	const pathname = withBase(stripBase(base, currentPath));
	const lockup = (logo: SiteConfig["logo"]) => ({
		name: site.name,
		href: withBase("/"),
		logo: {
			...logo,
			src: maybeBase(logo.src),
			onLight: maybeBase(logo.onLight),
			onDark: maybeBase(logo.onDark),
		},
	});
	// The footer's lockup is the site's; the header's is the page's when it has one.
	const brand = lockup(site.logo);
	const headerBrand = pageLogo ? lockup(pageLogo) : brand;
	// The contact dock rides above the shell's own footer, or the closing bar
	// standing in for it, held by ref rather than found by a selector.
	const footerRef = useRef<HTMLElement>(null);
	const closingRef = useRef<HTMLDivElement>(null);
	// The room the phone's sticky bar takes while it shows, which the closing
	// bar pads its foot by. The bar reports it and the shell writes it straight
	// onto its root as --sticky-cta-space, outside React's render, so a change
	// in the bar's height never renders the whole shell again. The root's style
	// is never a prop, so no render of the shell clears what this sets.
	const rootRef = useRef<HTMLDivElement>(null);
	const setBarSpace = useCallback((pixels: number) => {
		const root = rootRef.current;
		if (!root) return;
		if (pixels > 0) root.style.setProperty("--sticky-cta-space", `${pixels}px`);
		else root.style.removeProperty("--sticky-cta-space");
	}, []);
	// A link to the page being read scrolls to the top rather than loading the
	// page again, so a visitor's work in progress on it survives (the hook says why).
	useSamePageLinks(rootRef);
	// The header's and the phone menu's action: the page's when it has one.
	const action = pageCTA ?? site.cta;
	const cta = { ...action, href: withBase(action.href) };
	// The phone's sticky bar wears the same action unless the page gives the
	// bar its own (`pageStickyCTA`), and may carry its own words (`stickyLabel`).
	const stickyAction = pageStickyCTA ?? action;
	const stickyLink = {
		...stickyAction,
		href: withBase(stickyAction.href),
		label: stickyAction.stickyLabel ?? stickyAction.label,
	};
	// Every link and picture a panel section holds, based.
	const section = (part: NavPanelSection): NavPanelSection => {
		if (isLinkColumn(part)) {
			return {
				...part,
				href: maybeBase(part.href),
				links: part.links.map((link) => ({
					...link,
					href: withBase(link.href),
					children: based(link.children),
				})),
			};
		}
		if (part.kind === "picture") {
			return {
				...part,
				href: withBase(part.href),
				image: image(part.image),
			};
		}
		if (part.kind === "rows") return { ...part, rows: based(part.rows) ?? [] };
		return {
			...part,
			cards: part.cards.map((card) => ({
				...card,
				href: withBase(card.href),
				image: image(card.image),
			})),
		};
	};
	// A group carries its sections and its card into the header, every link based.
	const headerLinks: NavLink[] = (nav ?? site.nav).map((item) => ({
		label: item.label,
		href: withBase(item.to),
		allLabel: item.allLabel,
		labelLinks: item.labelLinks,
		// A section of a kind this version does not know is dropped here, before
		// the mapping below would read fields it does not have.
		columns: item.columns?.filter(isKnownSection).map(section),
		feature: item.feature && {
			...item.feature,
			cta: { ...item.feature.cta, href: withBase(item.feature.cta.href) },
			image: image(item.feature.image),
		},
	}));
	// The footer's Company column lists the entries themselves, never a group's links.
	const links = headerLinks.map(({ label, href }) => ({ label, href }));
	const setting = density ?? site.density;
	const dock = contactDock ? site.contactDock : undefined;
	// The default footer's four columns, drawn from what the config already
	// holds; a site that wants other columns names them in `footer.columns`.
	const footerColumns: FooterColumn[] = site.footer?.columns?.map((column) => ({
		...column,
		links: based(column.links) ?? [],
	})) ?? [
		{ heading: "Company", links },
		{ heading: "Resources", links: based(site.footerLinks) ?? [] },
		{
			heading: "Social",
			links: (based(site.socialLinks) ?? []).map((link) => ({ ...link, external: true })),
		},
		{ heading: "Legal", links: based(site.legalLinks) ?? [] },
	];
	// The footer's hours, formatted as the footer prints them, unless the site
	// keeps them out; the config's hours still feed its structured data.
	const footerHours =
		site.footer?.showHours === false
			? undefined
			: site.hours?.map((row) => ({
					label: row.labelShort,
					range: formatHoursRange(row, { clock: site.clock }),
				}));
	// The rating links to the Google profile: the site's own link for it, else
	// the profile the address already links to.
	const rating = site.footer?.rating;
	const ratingHref = rating ? (site.footer?.ratingHref ?? site.mapLinkURL) : undefined;
	// The header takes one variant. A hero page wins over a dark one: the bar
	// sits transparent over the hero either way, and only its scrolled state
	// differed.
	const variant: SiteHeaderVariant = heroNav ? "transparent" : navOnDark ? "dark" : "solid";

	return (
		<BasePathProvider base={base}>
			<div
				ref={rootRef}
				className="atelic-ui"
				data-density={setting && setting !== "default" ? setting : undefined}
			>
				<SkipLink />
				<SiteHeader
					brand={headerBrand}
					links={headerLinks}
					primaryCTA={cta}
					variant={variant}
					currentPath={pathname}
					stops={pageNav}
					hideCTA={hideNavCTA}
					contact={{ phone: site.phone, email: site.email, address: site.address }}
					phones={site.header?.phones}
					groupToggleLabel={site.header?.groupToggleLabel}
					menuLabel={site.menuLabel}
					menuSurface={site.menu?.surface}
					burger={site.menu?.burger}
				/>
				<main id="main" className={heroNav ? undefined : "clears-nav"}>
					{children}
				</main>
				{/* An interior page's first screen has no booking button of its own, so
				    the bar is there from the top; the hero home page keeps the slide in. */}
				{stickyCTA && (
					<StickyCTABar
						primaryCTA={stickyLink}
						phone={site.phone}
						fromTop={stickyAction.stickyFromTop ?? !heroNav}
						onSpaceChange={setBarSpace}
					/>
				)}
				{footer ? (
					<Footer
						brand={brand}
						rating={rating}
						ratingHref={ratingHref}
						ratingLabel={site.footer?.ratingLabel}
						address={site.footer?.showAddress === false ? undefined : site.address}
						addressHref={site.mapLinkURL}
						phone={site.phone}
						email={site.email}
						hours={footerHours}
						hoursPlacement={site.footer?.hoursPlacement}
						columns={footerColumns}
						attribution={site.attribution}
						note={site.footer?.note}
						credit={credit}
						ref={footerRef}
					/>
				) : (
					<ClosingBar
						ref={closingRef}
						left={<Copyright name={brand.name} attribution={site.attribution} />}
						right={site.footer?.note ?? (credit ? undefined : null)}
					/>
				)}
				{dock && (
					<ContactDock
						{...dock}
						// The shell's own footer, or the closing bar standing in for it, never
						// a footer element some section on the page holds.
						avoid={footer ? footerRef : closingRef}
						items={dock.items.map((item) =>
							item.href === undefined ? item : { ...item, href: withBase(item.href) },
						)}
					/>
				)}
				{/* The signed in reader's pill, only where the site asks for it: a
				    marketing site's preview marks nothing confidential (9.6.0). */}
				{site.gate?.watermark && <Watermark />}
			</div>
		</BasePathProvider>
	);
}
