/**
 * The contract between a marketing site and the package's sections, moved
 * here from template-marketing in 0.19.0 (ATE-643).
 *
 * SiteShell maps this config onto the chrome (header, menu, footer, sticky
 * CTA bar), the sections that need the business's facts take it (or only the
 * keys they read) as their `site` prop, and a site's structured data helpers
 * render from it, so standing up a new site means writing one of these plus
 * a theme.css, never touching the components themselves.
 */
import type {
	ContactDockConfig,
	FooterColumn,
	FooterHoursPlacement,
	HeaderPhone,
	MenuBurgerStyle,
	NavFeature,
	NavPanelSection,
	Phone,
	SiteLink,
	SiteMenuSurface,
	SocialLink,
} from "../types";

export type { SiteLink, SocialLink };

/**
 * An entry in the site's nav: a page, or a group of pages. An entry with
 * `columns` is a group; the header opens it as a mega menu panel on a
 * desktop and an accordion on a phone, and `to` is the group's own page.
 * The footer's Company column lists only the entries, never a group's links.
 */
export interface NavItem {
	label: string;
	to: string;
	/**
	 * The group's panel, left to right: link columns (a heading over its
	 * links), and the picture, icon row, and card sections beside them.
	 */
	columns?: NavPanelSection[];
	/** The card beside a group's columns on a desktop. */
	feature?: NavFeature;
	/** The words of a link to `to` set first inside the group, e.g. "All services". */
	allLabel?: string;
	/**
	 * Makes a group's label a link to its own page (`to`), with the chevron
	 * beside it the control that opens the panel, on a desktop and in the
	 * phone menu alike. Off by default: the label is the control, and the
	 * group's page is reached from inside the panel.
	 */
	labelLinks?: boolean;
}

/**
 * How much room the sections leave above and below themselves, set on the
 * `.atelic-ui` root as `data-density` (base.css). Each setting sets three
 * tokens. `default`, the trades site rhythm, sets `--section-space` to
 * `clamp(36px, 4.6vw, 64px)`, `--block-gap` to 28px, and `--card-min` to 0.
 * `comfortable`, the roomier spacing sites had before 8.0.0, close to it
 * though not to the pixel, sets `clamp(56px, 9vw, 120px)`, 44px, and 240px.
 * `compact`, tighter still, sets `clamp(24px, 3.2vw, 44px)`, 20px, and 0.
 *
 * `.section` pads with `--section-space`, and the steps derived from it keep
 * their old proportion to it: `.section-md` 0.7, `.section-sm` 0.6,
 * `tight-top` and `tight-bottom` a third, `PricingBand` 0.84, `PageHero` and
 * the not found opener 0.72 on top and 0.5 below, and the `FeatureDetail`
 * rows 0.6. `--block-gap` is the space between a section's heading and the
 * grid under it (`FeatureGrid`, `ProfileCards`, `LinkColumns`,
 * `CalloutPanel`, and `Gallery` at 0.77 of it, and under a `SectionHeading`
 * a `GridLayout`, an `ExpandList`, and a FAQ group), and `--card-min` the least a
 * `FeatureGrid` card stands. A site that wants its own value sets the
 * property on `.atelic-ui` in its own sheet, outside the layer.
 * `ArtifactShell` pins `comfortable`, and the app shell reads none of these.
 */
export type Density = "default" | "comfortable" | "compact";

/**
 * The band a section sits on: the page's own `--surface`, or the alternate
 * `--surface-alt`. Every section that takes `surface` takes this one type.
 */
export type Surface = "default" | "alt";

export interface CTA {
	label: string;
	href: string;
	/** Opens in a new tab with rel="noopener" when true (e.g. a booking portal). */
	external?: boolean;
	/** The header's button carries the arrow the hero's primary button shows. Defaults to false. */
	arrow?: boolean;
	/**
	 * The phone's sticky bar's own words, when they should differ from
	 * `label` (a shorter "Book" where the header says "Book a visit").
	 * Defaults to `label`.
	 */
	stickyLabel?: string;
	/**
	 * Whether the phone's sticky bar shows from the first paint. Defaults to
	 * true on a page without a hero under the bar (`heroNav` off) and false on
	 * one with, where it slides in once the page scrolls; a page with a hero
	 * under a solid bar sets false to slide it in there too.
	 */
	stickyFromTop?: boolean;
	/**
	 * The phone menu's own words, when they should differ from `label` (a
	 * fuller "Order ahead for Saturday" where the bar says "Order
	 * ahead"). Defaults to `label`.
	 */
	menuLabel?: string;
}

/** How opening hours print: "12h" reads "9:00 am to 5:00 pm", "24h" reads "09:00 to 17:00". */
export type Clock = "12h" | "24h";

export interface OpeningHours {
	/** Row label as displayed, e.g. "Monday" or "Friday to Sunday". */
	label: string;
	/** Compact label for the footer's hours column, e.g. "Mon" or "Fri to Sun". */
	labelShort: string;
	/** schema.org day names covered by this row (empty for closed spans). */
	days: string[];
	/** 24 hour "HH:MM"; omit both for a closed row. */
	opens?: string;
	closes?: string;
	/**
	 * Display text for a row without posted times, e.g. "By appointment".
	 * Renders wherever hours appear; defaults to "Closed". Rows without
	 * opens/closes never emit an openingHoursSpecification, so a
	 * by-appointment business states no invented hours in structured data.
	 */
	note?: string;
}

export interface Address {
	street: string;
	locality: string;
	region: string;
	postalCode: string;
	country: string;
}

export interface Founder {
	name: string;
	jobTitle: string;
	honorificSuffix?: string;
	alumniOf?: string;
	/**
	 * Profile URLs for the founder's own schema.org sameAs (their personal site
	 * and profiles), kept off the business's sameAs so the two entities stay
	 * distinct in the graph.
	 */
	sameAs?: string[];
}

/**
 * Copy for the access gate login screen, and whether the site's pages wear the
 * watermark. Present in the config so the login page is themed and worded per
 * client with no code edits. The gate itself is turned on by setting
 * GATE_SESSION_SECRET on the Vercel project, not by this block (README.md, The
 * Access Gate).
 */
export interface GateConfig {
	/** Mono eyebrow above the headline, e.g. "Private preview". */
	eyebrow?: string;
	/** Login headline. */
	headline: string;
	/** Sub-lead under the headline. */
	lead: string;
	/** Fine-print attribution, e.g. "Built by Jane Maker". Defaults to `attribution`. */
	builtBy?: string;
	/** Contact email shown in the fine print. Defaults to `email`. */
	contactEmail?: string;
	/**
	 * Whether `SiteShell` draws the signed in reader's watermark on every page.
	 * Off by default (9.6.0): a marketing site's preview is the business's own
	 * future public site, so it marks nothing confidential, and on a phone the
	 * pill sat over the page's own controls. On draws it as before 9.6.0.
	 * `ArtifactShell` draws it always, whatever this says.
	 */
	watermark?: boolean;
}

export interface SiteConfig {
	/** Brand name as rendered in the wordmark and structured data. */
	name: string;
	/**
	 * Canonical URL, no trailing slash, e.g. "https://example.com". For a cut
	 * with a `basePath` it is the full URL including the prefix
	 * ("https://example.atelic.me/proto"), and the build fails if it does not
	 * end with the base.
	 */
	url: string;
	/**
	 * The path prefix the site is served under, for a cut that does not own the
	 * root of its host: a site build previewed at "/proto" on the business's
	 * artifact host, which proxies those requests here. "" (the default) is the
	 * root. `marketingConfig` reads it for Vite's `base` and the router's
	 * `basepath`, and `SiteShell` hands it to `BasePathProvider`, which every
	 * link and image a section renders reads through `useBasePath`.
	 */
	basePath?: string;
	/** Default meta description and LocalBusiness description. */
	description: string;
	/** schema.org business types, most general first, e.g. ["MedicalBusiness", "PhysicalTherapy"]. */
	schemaType: string[];
	/**
	 * The chrome identity. `src` is the mark image; omit it for a pure text
	 * wordmark. `tile` renders a CSS glyph tile instead of an image (a dark
	 * rounded square bearing the given character in the brand's own webfont,
	 * with the accent bar beneath — an SVG-as-img mark cannot load webfonts,
	 * so a lettered mark must be real DOM text to render true). `wordmark`
	 * overrides the rendered wordmark text when it should differ from `name`
	 * (e.g. a lowercase brand treatment); `run` appends the trailing fade bar
	 * after the wordmark (the Eyebrow's signature, worn by the brand itself).
	 */
	/**
	 * The mark. `onLight` and `onDark` are the brand's own artwork for each
	 * surface, drawn as given; `src` alone is a light mark the header tints
	 * to ink on a light bar. `wordmark: false` drops the live name beside it.
	 */
	logo: {
		src?: string;
		alt: string;
		tile?: string;
		wordmark?: string | false;
		run?: boolean;
		onLight?: string;
		onDark?: string;
	};
	/**
	 * The address of a remote stylesheet that serves the theme's fonts, from
	 * any font host (an Adobe Fonts kit, Google Fonts), which the site's root
	 * route links from its head; nothing in the package reads it. Defaults to
	 * none: the site self hosts its faces, as the template does, since a
	 * remote stylesheet is a request to another host before the text is final.
	 */
	fontsHref?: string;
	nav: NavItem[];
	/** The site's primary conversion action; rendered in nav, sticky bar, and menus. */
	cta: CTA;
	/** Omit for businesses with no public phone; call surfaces render nothing. */
	/**
	 * `menuLabel` is the words set with this number, e.g. "Call / Text" for a
	 * line that answers texts, stated once for the site: the phone menu sets
	 * them when the header shows no numbers of its own (`header.phones`), on
	 * either sheet (8.4.0), and `ContactInfoCard` beside its phone row unless
	 * given its own `phoneLabel` (9.7.0). Defaults to "Call". A header number
	 * takes its own `menuLabel`.
	 */
	phone?: Phone & { menuLabel?: string };
	email: string;
	address: Address;
	geo?: { latitude: number; longitude: number };
	mapEmbedURL?: string;
	mapLinkURL?: string;
	/**
	 * Path to a static map screenshot (e.g. "/images/map.jpg"). When set, the
	 * map renders as a lightweight image linking to directions instead of the
	 * click-to-load live embed — one request, no third-party chain, and it
	 * shows a real map on first paint.
	 */
	mapImage?: string;
	hours: OpeningHours[];
	/**
	 * The clock the hours print on, wherever they appear (the footer, the
	 * hours table, the location section). "12h" (the default) reads "9:00 am
	 * to 5:00 pm"; "24h" reads "09:00 to 17:00", with leading zeros. These
	 * are the only two styles. Structured data is unaffected, since `opens`
	 * and `closes` are already 24 hour.
	 */
	clock?: Clock;
	/** Neighborhoods or cities served; feeds local SEO copy and structured data. */
	serviceAreas: string[];
	priceRange?: string;
	/** Cuisine types for a Restaurant/FoodEstablishment (schema.org servesCuisine). */
	servesCuisine?: string[];
	founder?: Founder;
	/** Names of offered services for structured data. */
	offers?: string[];
	/** The footer's Resources column (guides, financing, a patient portal). */
	footerLinks?: SiteLink[];
	/** The footer's Social column, each link printed with its icon. */
	socialLinks?: SocialLink[];
	/** The footer's Legal column. */
	legalLinks?: SiteLink[];
	/** Copyright attribution line suffix, e.g. "Dr. Alex Rivers, PT, DPT". */
	attribution?: string;
	/**
	 * What the footer needs beyond the fields above. `SiteShell` fills the
	 * default footer from the config, so a site names nothing twice: a brand
	 * column (the logo, `footer.rating` linked to the Google profile,
	 * `address` linked to `mapLinkURL`, `phone`, `email`), the `hours` (each
	 * row's `labelShort` and its range on `clock`, inside the brand column by
	 * default), four link columns (Company from the `nav` entries themselves,
	 * never a group's links, Resources from `footerLinks`, Social from
	 * `socialLinks`, and Legal from `legalLinks`), and the closing bar, whose
	 * right side is the practice's credit or `footer.note` in its place.
	 */
	footer?: {
		/** The Google rating as printed, e.g. "4.8 on Google". */
		rating?: string;
		/**
		 * Where the rating links, the profile holding the reviews. Defaults to
		 * `mapLinkURL`, the business's Google profile, whenever a rating is set.
		 */
		ratingHref?: string;
		/**
		 * The rating link's accessible name when it should say more than the
		 * rating's words, e.g. "4.8 on Google, opens the Google profile".
		 */
		ratingLabel?: string;
		/**
		 * The link columns, named outright, in place of the four the config
		 * derives, for a footer that genuinely needs other columns.
		 */
		columns?: FooterColumn[];
		/** The site's own words for the closing bar's right side, in place of the practice's credit. */
		note?: string;
		/**
		 * Set false to drop the address from the brand column and leave only
		 * the phone and email (a practice with no storefront has nothing to
		 * visit). Defaults to true.
		 */
		showAddress?: boolean;
		/**
		 * Set false to keep the hours out of the footer while `hours` still
		 * feeds the structured data and the sections that print them. Defaults
		 * to true: a site whose config holds hours shows them in its footer.
		 */
		showHours?: boolean;
		/**
		 * Where the footer's hours sit: "brand" (the default, 8.8.0), a compact
		 * list inside the brand column under the address, the phone, and the
		 * email, or "column", a column of their own beside the link columns.
		 */
		hoursPlacement?: FooterHoursPlacement;
	};
	ogImage?: string;
	/** Profile URLs for the schema.org sameAs entity graph (socials, listings). */
	sameAs?: string[];
	/**
	 * Robots meta override for every page (e.g. "noindex, nofollow" while the
	 * site lives on a preview subdomain). Defaults to indexable.
	 */
	robots?: string;
	/**
	 * Analytics wiring. When `hubspotPortalId` is set, the HubSpot tracking code
	 * loads on every page and records visits; because each prospect gets a
	 * unique preview URL, a visit is attributable to that prospect. `hubspotRegion`
	 * picks the loader host and defaults to "na1"; na2 portals (loggable via a
	 * bcc.na2 address) load from js-na2.hs-scripts.com.
	 *
	 * `identify` ties a visit to a specific prospect: when the visit arrives with
	 * `?k=<token>` (the token embedded in that prospect's outreach link), the
	 * visitor is identified to HubSpot as `email`, so the visit attaches to that
	 * prospect's contact timeline. Visits without the token stay anonymous.
	 */
	analytics?: {
		/**
		 * GA4 measurement id (e.g. "G-XXXXXXXXXX"). When set, the Google tag
		 * loads on every page and the conversion events in
		 * the site's own analytics module (the standard set in DEPLOY.md)
		 * reach GA. Independent of the HubSpot wiring; a site can carry either
		 * or both.
		 */
		googleTagId?: string;
		hubspotPortalId?: string;
		hubspotRegion?: "na1" | "na2" | "eu1";
		identify?: { token: string; email: string };
	};
	/** Copy for the access-gate login screen (see GateConfig). */
	gate?: GateConfig;
	/** The section spacing every page wears (see Density). Defaults to `default`. */
	density?: Density;
	/**
	 * Words shown beside the burger on a phone, e.g. "Menu", which then also
	 * name the button. Absent, the burger stands alone as it always has.
	 */
	menuLabel?: string;
	/** The phone menu (the sheet the burger opens). */
	menu?: {
		/**
		 * The sheet's look: `dark` (the default) is the full screen sheet on
		 * the dark surface; `light` is the page's ground with the lockup and a
		 * round close button across the top, the entries as rows, and the
		 * call to action and the header's numbers in a foot on the alternate
		 * ground.
		 */
		surface?: SiteMenuSurface;
		/**
		 * How the burger is drawn: `labelAfter` sets the lines before the
		 * words beside it (`menuLabel`), `outlined` sets it in an outlined
		 * pill. Both off by default.
		 */
		burger?: MenuBurgerStyle;
	};
	/** What the header shows beyond the nav and the CTA. */
	header?: {
		/** Up to two numbers in the bar, each a tel link; the first is the phone's call button. */
		phones?: HeaderPhone[];
		/**
		 * The name of the chevron that opens a group whose label is a link
		 * (`labelLinks`), with `{label}` standing for the group's label.
		 * Defaults to "Show {label} menu", which also stands in for words with
		 * no `{label}`, so no two chevrons share a name.
		 */
		groupToggleLabel?: string;
	};
	/**
	 * The floating Get in Touch launcher. Present, `SiteShell` mounts the
	 * dock on every page; absent, there is none.
	 */
	contactDock?: ContactDockConfig;
}
