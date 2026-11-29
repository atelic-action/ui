import { Mail, Star, UserRound } from "lucide-react";
import {
	type ComponentProps,
	type CSSProperties,
	type ForwardedRef,
	forwardRef,
	type ReactNode,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { newTabProps } from "../lib/newTabProps";
import { EmailLink } from "../primitives/EmailLink";
import { PhoneLink } from "../primitives/PhoneLink";
import type {
	Brand,
	FooterColumn,
	FooterColumnLink,
	FooterHoursPlacement,
	HoursRow,
	Phone,
	PostalAddress,
} from "../types";
import { LockupParts, LogoTile, lockupWords } from "./BrandLockup";
import { resolveMark, tintClass } from "./brandMark";
import { ClosingBar } from "./ClosingBar";
import { Copyright } from "./Copyright";

/*
 * lucide-react ships no brand marks (removed upstream by policy), and a code
 * glyph standing in for GitHub or a briefcase for LinkedIn misleads the
 * reader. These are the brands' simple marks (GitHub, LinkedIn, Facebook,
 * Instagram, YouTube, and Yelp, each the brand's own mark), carried by hand
 * as a considered exception to the lucide only rule; like lucide icons they
 * take currentColor and a size prop.
 */
type MarkProps = { size?: number } & ComponentProps<"svg">;

function GitHubMark({ size = 18, ...rest }: MarkProps) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="currentColor"
			{...rest}
		>
			<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.34.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
		</svg>
	);
}

function LinkedInMark({ size = 18, ...rest }: MarkProps) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="currentColor"
			{...rest}
		>
			<path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8.1h4.56V23H.22V8.1zM8.34 8.1h4.37v2.03h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 6.99V23h-4.55v-7.28c0-1.74-.03-3.97-2.42-3.97-2.42 0-2.79 1.89-2.79 3.84V23H8.34V8.1z" />
		</svg>
	);
}

function FacebookMark({ size = 18, ...rest }: MarkProps) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.75}
			strokeLinecap="round"
			strokeLinejoin="round"
			{...rest}
		>
			<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
		</svg>
	);
}

function InstagramMark({ size = 18, ...rest }: MarkProps) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.75}
			strokeLinecap="round"
			strokeLinejoin="round"
			{...rest}
		>
			<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01" />
		</svg>
	);
}

function YouTubeMark({ size = 18, ...rest }: MarkProps) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.75}
			strokeLinecap="round"
			strokeLinejoin="round"
			{...rest}
		>
			<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17 M10 15l5-3-5-3z" />
		</svg>
	);
}

function YelpMark({ size = 18, ...rest }: MarkProps) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="currentColor"
			{...rest}
		>
			<path d="m7.6885 15.1415-3.6715.8483c-.3769.0871-.755.183-1.1452.155-.2611-.0188-.5122-.0414-.7606-.213a1.179 1.179 0 0 1-.331-.3594c-.3486-.5519-.3656-1.3661-.3697-2.0004a6.2874 6.2874 0 0 1 .3314-2.0642 1.857 1.857 0 0 1 .1073-.2474 2.3426 2.3426 0 0 1 .1255-.2165 2.4572 2.4572 0 0 1 .1563-.1975 1.1736 1.1736 0 0 1 .399-.2831 1.082 1.082 0 0 1 .4592-.0837c.2355.0016.5139.052.91.1734.0555.0191.1237.0382.1856.0572.3277.1013.7048.2404 1.1499.3987.6863.2404 1.3663.487 2.0463.7397l1.2117.4423c.2217.0807.4363.18.6412.297.174.0984.3273.2298.4512.387a1.217 1.217 0 0 1 .192.4309 1.2205 1.2205 0 0 1-.872 1.4522c-.0468.0151-.0852.0239-.1085.0293l-1.105.2553-.0031-.001zM18.8208 7.565a1.8506 1.8506 0 0 0-.2042-.1754 2.4082 2.4082 0 0 0-.2077-.1394 2.3607 2.3607 0 0 0-.2269-.109 1.1705 1.1705 0 0 0-.482-.0796 1.0862 1.0862 0 0 0-.4498.1263c-.2107.1048-.4388.2732-.742.5551-.042.0417-.0947.0886-.142.133-.2502.2351-.5286.5252-.8599.863a114.6363 114.6363 0 0 0-1.5166 1.5629l-.8962.9293a4.1897 4.1897 0 0 0-.4466.5483 1.541 1.541 0 0 0-.2364.5459 1.2199 1.2199 0 0 0 .0107.4518l.0046.02a1.218 1.218 0 0 0 1.4184.923 1.162 1.162 0 0 0 .1105-.0213l4.7781-1.104c.3766-.087.7587-.1667 1.097-.3631.2269-.1316.4428-.262.5909-.5252a1.1793 1.1793 0 0 0 .1405-.4683c.0733-.6512-.2668-1.3908-.5403-1.963a6.2792 6.2792 0 0 0-1.2001-1.7103zM8.9703.0754a8.6724 8.6724 0 0 0-.83.1564c-.2754.066-.548.1383-.8146.2236-.868.2844-2.0884.8063-2.295 1.8065-.1165.5655.1595 1.1439.3737 1.66.2595.6254.614 1.1889.9373 1.7777.8543 1.5545 1.7245 3.0993 2.5922 4.6457.259.4617.5416 1.0464 1.043 1.2856a1.058 1.058 0 0 0 .1013.0383c.2248.0851.4699.1016.7041.0471a4.3015 4.3015 0 0 0 .0418-.0097 1.2136 1.2136 0 0 0 .5658-.3397 1.1033 1.1033 0 0 0 .079-.0822c.3463-.435.3454-1.0833.3764-1.6134.1042-1.771.2139-3.5423.3009-5.3142.0332-.6712.1055-1.3333.0655-2.0096-.0328-.5579-.0368-1.1984-.3891-1.6563-.6218-.8073-1.9476-.741-2.8523-.6158zm2.084 15.9505a1.1053 1.1053 0 0 0-1.2306-.4145 1.1398 1.1398 0 0 0-.1526.0633 1.4806 1.4806 0 0 0-.2171.1354c-.1992.1475-.3668.3392-.5196.5315-.0386.049-.074.1143-.12.1562l-.7686 1.0573a113.9168 113.9168 0 0 0-1.2913 1.789c-.278.3895-.5184.7184-.7083 1.0094-.036.0547-.0734.116-.1075.1647-.2277.3522-.3566.6092-.4228.8381a1.0945 1.0945 0 0 0-.046.4721c.0211.1655.0768.3246.1635.467.046.0715.0957.1406.1487.207a2.334 2.334 0 0 0 .1754.1825 1.843 1.843 0 0 0 .2108.1732c.5304.369 1.1112.6342 1.722.8391a6.0958 6.0958 0 0 0 1.5716.3004c.091.0046.1821.0025.2728-.006a2.3878 2.3878 0 0 0 .2506-.0351 2.3862 2.3862 0 0 0 .2447-.071 1.1927 1.1927 0 0 0 .4175-.2658c.1127-.113.1994-.249.2541-.3989.0889-.2214.1473-.5026.1857-.92.0034-.0593.0118-.1305.0177-.1958.0304-.3463.0443-.7531.0666-1.2315.0375-.7357.067-1.4681.0903-2.2026 0 0 .0495-1.3053.0494-1.306.0113-.3008.002-.6342-.0814-.9336a1.396 1.396 0 0 0-.1756-.4054zm8.6754 2.0439c-.1605-.176-.3878-.3514-.7462-.5682-.0518-.0288-.1124-.0674-.1684-.1009-.2985-.1795-.658-.3684-1.078-.5965a120.7615 120.7615 0 0 0-1.9427-1.042l-1.1515-.6107c-.0597-.0175-.1203-.0607-.1766-.0878-.2212-.1058-.4558-.2045-.6992-.2498a1.4915 1.4915 0 0 0-.2545-.0265 1.1527 1.1527 0 0 0-.1648.01 1.1077 1.1077 0 0 0-.9227.9133 1.4186 1.4186 0 0 0 .0159.439c.0563.3065.1932.6096.3346.875l.615 1.1526c.3422.65.6884 1.2963 1.0435 1.9406.229.4202.4196.7799.5982 1.078.0338.056.0721.1163.1011.1682.2173.3584.392.584.569.7458.1146.1107.252.195.4026.247.1583.0525.326.071.4919.0546a2.368 2.368 0 0 0 .251-.0435c.0817-.022.1622-.048.241-.0784a1.863 1.863 0 0 0 .2475-.1143 6.1018 6.1018 0 0 0 1.2818-.9597c.4596-.4522.8659-.9454 1.182-1.51.044-.08.0819-.163.1138-.2483a2.49 2.49 0 0 0 .0773-.2411c.0186-.083.033-.1669.0429-.2513a1.188 1.188 0 0 0-.0565-.491 1.0933 1.0933 0 0 0-.248-.4041zm2.86 3.742a.8523.8523 0 0 1-.111.4236c-.074.132-.178.2377-.3115.3172a.8428.8428 0 0 1-.4385.119.847.847 0 0 1-.4373-.1179.8526.8526 0 0 1-.3125-.3171.8548.8548 0 0 1-.111-.4248c0-.1526.038-.2958.1143-.4294a.8405.8405 0 0 1 .315-.3159.849.849 0 0 1 .4315-.1156.8514.8514 0 0 1 .4294.1144.84.84 0 0 1 .316.3148.8494.8494 0 0 1 .1156.4317zm-.1202 0c0-.1328-.0332-.256-.0996-.3698s-.1564-.2038-.2702-.2702a.7125.7125 0 0 0-.371-.1007.7204.7204 0 0 0-.3698.0996.7487.7487 0 0 0-.2713.2702.7181.7181 0 0 0-.0996.3709c0 .132.0332.2557.0996.371a.7355.7355 0 0 0 .2713.2713.7354.7354 0 0 0 .3698.0985.7205.7205 0 0 0 .3698-.0996.7423.7423 0 0 0 .2702-.2691.7186.7186 0 0 0 .1008-.3721zm-.577.0584.2724.4522h-.1922l-.237-.4052h-.1546v.4052h-.1695v-1.02h.2988c.1268 0 .2195.0247.2783.0744.0595.0496.0892.1252.0892.2267a.2785.2785 0 0 1-.0492.1625c-.032.0466-.0775.0813-.1362.1042zm-.0412-.1408a.1532.1532 0 0 0 .056-.1214c0-.0573-.0164-.0981-.0491-.1225-.0329-.0251-.0847-.0377-.1557-.0377h-.1214v.3285h.1237c.061 0 .1098-.0157.1465-.047z" />
		</svg>
	);
}

const LINK_ICONS = {
	facebook: FacebookMark,
	github: GitHubMark,
	instagram: InstagramMark,
	linkedin: LinkedInMark,
	mail: Mail,
	star: Star,
	user: UserRound,
	yelp: YelpMark,
	youtube: YouTubeMark,
} as const;

function ColumnLink({ link }: { link: FooterColumnLink }) {
	const Icon = link.icon ? LINK_ICONS[link.icon] : null;
	return (
		<a href={link.href} {...newTabProps(link.href, link.external)}>
			{Icon && <Icon aria-hidden size={18} />}
			{link.label}
		</a>
	);
}

const STARS = [1, 2, 3, 4, 5];

export interface FooterProps {
	/** The identity at the head of the brand column. */
	brand: Brand;
	/**
	 * The Google rating as printed, e.g. "4.8 on Google". It sits under the
	 * logo beside five stars, which are hidden from assistive technology, so
	 * the line is named by these words. Plain text unless `ratingHref` is given.
	 * The stars read `--star-fill`, the token `StarRating`'s filled star reads,
	 * and fall back to `--review-gold` (`#f5b301`), so one line in a theme
	 * recolors every star on a site.
	 */
	rating?: string;
	/**
	 * Where the rating links: the business's Google profile, where the
	 * reviews are. Given, the whole line (the stars and the words) is one
	 * link, opening in a new tab as the address does.
	 */
	ratingHref?: string;
	/**
	 * The rating link's accessible name, when it should say more than the
	 * words shown, e.g. "4.8 on Google, opens the Google profile". Defaults
	 * to `rating`.
	 */
	ratingLabel?: string;
	/**
	 * The one address, the headquarters. Omit it for a business with no
	 * storefront, and the phone and email stand alone.
	 */
	address?: PostalAddress;
	/** Where the address links: the business's Google profile. */
	addressHref?: string;
	phone?: Phone;
	email?: string;
	/**
	 * The opening hours, already formatted by the site (`SiteShell` formats
	 * the config's `hours`): each row's days and its range, under the brand
	 * column's address by default (see `hoursPlacement`). Optional, and left
	 * out when empty.
	 */
	hours?: HoursRow[];
	/** The hours' heading, the small label over them in either placement. Defaults to "Hours". */
	hoursHeading?: string;
	/**
	 * Where the hours sit: `brand` (the default, 8.8.0) sets them inside the
	 * brand column, under the address, the phone, and the email, as a compact
	 * list of two columns under a small label, so the link columns keep the
	 * row's room; `column` is a column of their own beside the link columns.
	 */
	hoursPlacement?: FooterHoursPlacement;
	/**
	 * The link columns beside the brand column. The default footer carries
	 * four: Company, Resources, Social, and Legal. A column with no links is
	 * left out.
	 */
	columns?: FooterColumn[];
	/** Suffix on the copyright line, e.g. "Dr. Alex Rivers, PT, DPT". */
	attribution?: string;
	/** The site's own words for the closing bar's right side, in place of the practice's credit. */
	note?: string;
	/**
	 * The practice's credit on the closing bar's right side. Defaults on; off
	 * leaves the right side empty unless the site gives a note. The copyright
	 * prints either way.
	 */
	credit?: boolean;
	/**
	 * The level of the link columns' headings. Defaults to 2: the footer is a
	 * landmark beside the page's main content, so its sections sit one level
	 * under the page's `h1` whatever the page's own outline ends on, and a
	 * page never skips a level into its footer. A site whose footer sits
	 * inside a deeper outline passes its own.
	 */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * The gaps the footer is laid out with, read from the stylesheet's own
 * custom properties on the grid (chrome.css, the brand placement), so the
 * measure and the sheet never disagree: between the brand and the box and
 * between two columns when every column sits across, and the same two and
 * the gap between the rows when the columns sit two by two beside the brand.
 */
export interface FooterGaps {
	brand: number;
	link: number;
	brandTwo: number;
	linkTwo: number;
}

/**
 * One pixel of room a column keeps past its widest label: the sheet sets
 * each column a hair under its share so rounding never drops one, and the
 * headroom keeps that hair from wrapping the widest label.
 */
const HEADROOM = 1;

/** A column's width for the decision: the wider of its floor and the widest label, rounded up, with the headroom. */
function columnWidth(widest: number, floor: number): number {
	return Math.ceil(Math.max(widest, floor)) + HEADROOM;
}

/**
 * How many link columns sit across a box: all of them when every column at
 * the wider of its floor and the widest column's real width fits the box's
 * width with the gaps between, else two, so four columns are only ever four
 * across or two by two. Two or fewer always sit across.
 */
export function linkColumnsFor({
	box,
	widest,
	floor,
	count,
	gap,
}: {
	/** The box's used width, in pixels, fractions kept. */
	box: number;
	/** The widest column's max-content width, in pixels. */
	widest: number;
	/** Each column's floor: ten of its link text's size, in pixels. */
	floor: number;
	count: number;
	/** The gap between two columns. */
	gap: number;
}): number {
	if (count <= 2) return count;
	return count * columnWidth(widest, floor) + (count - 1) * gap <= box ? count : 2;
}

/**
 * Where the link columns sit against the brand column: `beside`, every
 * column across beside the brand; `beside-two`, two by two beside it; and
 * `stacked`, the brand on a row of its own with the columns under it.
 */
export type FooterLayout = "beside" | "beside-two" | "stacked";

/**
 * The footer's layout with the hours in the brand column, from real widths:
 * every column beside the brand when the brand at its own width, the gap,
 * and every column at the wider of its floor and the widest column fit the
 * row; else, for four columns, two by two beside the brand when that fits
 * (9.11.0); else the brand takes a row of its own, with the columns under it
 * every one across when they fit the row and two by two when they do not.
 * Two by two beside the brand is for four columns alone: three would leave
 * one alone under two, so three keep the brand above them, as before.
 * Discrete, so the columns are never three and a lone fourth, and the brand
 * never sits beside some of them. `breaks` are the row widths at which the
 * layout changes, for a test to look at closely.
 */
export function footerLayoutFor({
	row,
	brand,
	widest,
	floor,
	count,
	gaps,
}: {
	/** The row's content width, in pixels, fractions kept. */
	row: number;
	/** The brand column's own width with nothing to wrap it. */
	brand: number;
	/** The widest link column's max-content width. */
	widest: number;
	/** Each column's floor: ten of its link text's size. */
	floor: number;
	count: number;
	gaps: FooterGaps;
}): { layout: FooterLayout; columns: number; breaks: number[] } {
	const column = columnWidth(widest, floor);
	const beside = brand + gaps.brand + count * column + (count - 1) * gaps.link;
	const besideTwo = brand + gaps.brandTwo + 2 * column + gaps.linkTwo;
	const across = count * column + (count - 1) * gaps.link;
	const twoBesideAllowed = count === 4;
	const breaks = [beside, ...(twoBesideAllowed ? [besideTwo] : []), across];
	if (beside <= row) return { layout: "beside", columns: count, breaks };
	if (twoBesideAllowed && besideTwo <= row) return { layout: "beside-two", columns: 2, breaks };
	return {
		layout: "stacked",
		columns: linkColumnsFor({ box: row, widest, floor, count, gap: gaps.link }),
		breaks,
	};
}

/** A measure of the footer: the widest column, the columns across, the layout, and where it changes. */
export interface LinkColumnsMeasure {
	widest: number;
	columns: number;
	layout: FooterLayout;
	breaks: number[];
}

/**
 * Measures the footer and decides its layout. Every piece (the brand and
 * each link column) is set to max-content first, then every width and the
 * row are read, then every piece is handed back its own style, so the
 * measure costs one forced layout, before anything paints. The widths are
 * used widths (`getComputedStyle`), fractions kept, which a transform on an
 * ancestor (a scaled preview, an animation) leaves as they are. Null on a
 * phone, where the box is `display: contents` and the columns pair in the
 * footer's own grid, and whenever there is no layout to read, so nothing is
 * set and nothing renders again there.
 */
export function measureLinkColumns(footer: Element): LinkColumnsMeasure | null {
	const box = footer.querySelector<HTMLElement>(".footer-links");
	const grid = box?.parentElement;
	const brand = grid?.querySelector<HTMLElement>(":scope > .footer-brand");
	const view = footer.ownerDocument.defaultView;
	if (!box || !grid || !brand || !view) return null;
	const boxStyle = view.getComputedStyle(box);
	if (boxStyle.display === "contents" || boxStyle.display === "") return null;
	const gridStyle = view.getComputedStyle(grid);
	const read = (name: string) => Number.parseFloat(gridStyle.getPropertyValue(name));
	const gaps: FooterGaps = {
		brand: read("--_brand-gap"),
		link: read("--_link-gap"),
		brandTwo: read("--_brand-gap-two"),
		linkTwo: read("--_link-gap-two"),
	};
	const width = (element: Element) => Number.parseFloat(view.getComputedStyle(element).width);
	const columns = Array.from(box.querySelectorAll<HTMLElement>(":scope > .footer-column"));
	const link = box.querySelector("a") ?? box;
	const floor = 10 * Number.parseFloat(view.getComputedStyle(link).fontSize);
	// Every piece at its own width at once, everything read, then handed back.
	const pieces = [brand, ...columns];
	const kept = pieces.map(({ style }) => ({
		width: style.width,
		flex: style.flex,
		minWidth: style.minWidth,
	}));
	for (const { style } of pieces) {
		style.flex = "none";
		style.minWidth = "0";
		style.width = "max-content";
	}
	const row =
		width(grid) -
		(gridStyle.boxSizing === "border-box"
			? Number.parseFloat(gridStyle.paddingLeft) + Number.parseFloat(gridStyle.paddingRight)
			: 0);
	const brandWidth = width(brand);
	const widths = columns.map(width);
	pieces.forEach(({ style }, at) => {
		const own = kept[at];
		if (!own) return;
		style.width = own.width;
		style.flex = own.flex;
		style.minWidth = own.minWidth;
	});
	if (
		!(row > 0) ||
		!Number.isFinite(floor) ||
		!Number.isFinite(brandWidth) ||
		!widths.every(Number.isFinite) ||
		!Object.values(gaps).every(Number.isFinite)
	) {
		return null;
	}
	const widest = Math.max(0, ...widths);
	return {
		widest,
		...footerLayoutFor({ row, brand: brandWidth, widest, floor, count: columns.length, gaps }),
	};
}

// Before paint on the client, so the first frame already has the measured
// columns; the prerender has no layout to read and runs a plain effect.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The link box's measure, taken on the client while the hours sit in the
 * brand column, and again whenever the footer or the box changes size, the
 * fonts finish loading, or the columns or their labels change. Null before
 * the first measure, so the prerender and the first paint keep the
 * stylesheet's own choice.
 */
function useLinkColumns(active: boolean, labels: string) {
	const [measure, setMeasure] = useState<LinkColumnsMeasure | null>(null);
	// The footer element, held in a ref rather than state, so handing it over
	// renders nothing again.
	const footerRef = useRef<HTMLElement | null>(null);
	const setFooter = useCallback((element: HTMLElement | null) => {
		footerRef.current = element;
	}, []);
	// The labels are the trigger; the measure reads the DOM they drew.
	useBeforePaint(() => {
		const footer = footerRef.current;
		if (!active || !footer) return;
		const run = () => {
			const next = measureLinkColumns(footer);
			// Nothing to measure (a phone, where the box is display: contents):
			// what a wider footer measured is let go, so no tablet choice is left
			// on the page, and an unchanged null renders nothing again.
			if (!next) {
				setMeasure((was) => (was === null ? was : null));
				return;
			}
			setMeasure((was) =>
				was &&
				was.widest === next.widest &&
				was.columns === next.columns &&
				was.layout === next.layout
					? was
					: next,
			);
		};
		run();
		// A resize is measured on the next frame, never inside the observer's
		// own callback: the measure's choice can resize the box it observes,
		// and a size changed inside the callback is the loop the browser
		// reports ("ResizeObserver loop completed with undelivered
		// notifications"). Several in one frame make one measure.
		let frame = 0;
		const later = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				run();
			});
		};
		const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(later);
		sizes?.observe(footer);
		const box = footer.querySelector(".footer-links");
		if (box) sizes?.observe(box);
		// The brand block too: a change in what it holds (a longer address, the
		// hours) changes its own width, which the layout is decided against.
		const brandBlock = footer.querySelector(".footer-grid > .footer-brand");
		if (brandBlock) sizes?.observe(brandBlock);
		let live = true;
		document.fonts?.ready.then(() => live && later()).catch(() => {});
		return () => {
			live = false;
			if (frame) cancelAnimationFrame(frame);
			sizes?.disconnect();
		};
	}, [active, labels]);
	return { measure: active ? measure : null, setFooter };
}

/**
 * Hands the footer element to the caller's ref and to the footer's own
 * measure. A callback ref that returns a cleanup (React 19) has it called on
 * detach, in place of a call with null, as React would itself.
 */
function useBothRefs(outer: ForwardedRef<HTMLElement>, own: (element: HTMLElement | null) => void) {
	const cleanupRef = useRef<(() => void) | undefined>(undefined);
	// Made again when either ref changes, so React detaches the one it
	// replaces and attaches the new one.
	return useCallback(
		(element: HTMLElement | null) => {
			own(element);
			if (typeof outer === "function") {
				if (element) {
					const returned: unknown = outer(element);
					cleanupRef.current =
						typeof returned === "function" ? (returned as () => void) : undefined;
				} else {
					const cleanup = cleanupRef.current;
					cleanupRef.current = undefined;
					if (cleanup) cleanup();
					else outer(null);
				}
			} else if (outer) {
				outer.current = element;
			}
		},
		[own, outer],
	);
}

/**
 * The site footer: a brand column (the logo, the Google rating, the address
 * linked to the Google profile, the phone, and the email), the hours when the
 * site gives them, the link columns beside it, and the closing bar under it
 * all. The logo is the header's lockup drawn on the dark band: the mark the
 * dark surface resolves to by the header's own order (`resolveMark`), with
 * the wordmark beside it, its picture silent since the words name it. With
 * `logo.wordmark` false the mark stands alone, named by `logo.alt`; a glyph
 * tile keeps the name beside it, and a logo with no picture is the words
 * alone. A Social link carries its icon in front of its words.
 *
 * The layout. A phone sets the brand column over the link columns two
 * across. From 760px the columns share one row at their shares but never
 * narrower than their longest word, wrapping a column to a second row before
 * a label breaks inside itself. With the hours in the brand column (the
 * default), the link columns share one box beside the brand column, so the
 * brand sits beside all of them or above all of them, never beside some.
 * Each link column is at least ten times its link text's size wide (so
 * `--footer-link-size` scales it), and once measured on the client as wide
 * as the widest column's longest label; the brand column is as wide as its
 * longest line set whole, and `--footer-brand-width` shares out the rest.
 * Once measured, the footer decides among three layouts from real widths,
 * named on the grid as `data-footer-layout` (9.11.0): `beside`, every link
 * column beside the brand; `beside-two`, four columns two by two beside the
 * brand, 32px from it, the columns 40px between the rows and 32px apart; and
 * `stacked`, the brand on a row of its own with the columns under it, four
 * across while they fit and two by two below that. Three columns never sit
 * two by two beside the brand, which would leave one alone. It names its
 * choice of four across or two by two on the box (`data-link-columns`),
 * which the sheet sets as exactly a quarter or a half, so a fourth column is
 * never left alone. It measures again when the footer, the box, or the brand
 * column changes size, the fonts load, or the columns or their labels change.
 * Before that (the prerender, a page with no script) the sheet chooses on
 * its own, labels held whole, so a site whose labels fit sees nothing move
 * on load. On a phone the measure does nothing and sets nothing.
 *
 * With the hours as a column of their own (`hoursPlacement: "column"`) the
 * footer holds six columns: from 760px to 1100px the brand column keeps a row
 * of its own above the other five, and from 1100px all six share one row with
 * the brand column a little wider (a share of 2). On a phone the cells under
 * the brand pair up with none left alone: beside an even count of link
 * columns the hours take the row's whole width with their rows two across,
 * and beside an odd count they stay a column of their own, paired with the
 * first link column.
 *
 * A column with no links is left out, and with no link column the box is not
 * drawn. The column headings are a `div` with `role="heading"` and
 * `aria-level` (`headingLevel`), wearing `.footer-heading`, so a site's own
 * bare `h2` rule never restyles them. The footer holds no blurb, no call to
 * action, and no credential badges.
 *
 * Its `ref` reaches the footer element, for a caller that measures it
 * (`SiteShell` hands it to the contact dock). It is forwarded rather than
 * read as a prop, so a React 18 host, which strips `ref` from a plain
 * function component's props, still delivers it.
 */
export const Footer = forwardRef<HTMLElement, FooterProps>(function Footer(
	{
		brand,
		rating,
		ratingHref,
		ratingLabel,
		address,
		addressHref,
		phone,
		email,
		hours,
		hoursHeading = "Hours",
		hoursPlacement = "brand",
		columns,
		attribution,
		note,
		credit = true,
		headingLevel = 2,
	},
	ref,
) {
	const { name, logo } = brand;
	// The footer always names the business beside a glyph tile.
	const wordmark = logo?.wordmark === false ? name : (logo?.wordmark ?? name);
	// The band is a dark surface, resolved by the order the header uses.
	const mark = resolveMark(logo, "dark");
	const shown = (columns ?? []).filter((column) => column.links.length > 0);
	const hoursGiven = hours && hours.length > 0 ? hours : null;
	// The hours inside the brand column, or as a column of their own.
	// Any value but "column" (a typo, a value from a later version) takes the
	// default, the brand column.
	const inBrand = hoursPlacement !== "column";
	const hoursShown = inBrand ? null : hoursGiven;
	const hoursInBrand = inBrand ? hoursGiven : null;
	const hoursList = (rows: HoursRow[]) => (
		<dl>
			{rows.map((row, at) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: two rows may share a label (a split day), so the place keeps the key unique; rows never reorder
				<div key={`${at} ${row.label}`}>
					<dt>{row.label}</dt>
					<dd>{row.range}</dd>
				</div>
			))}
		</dl>
	);
	// With the hours in the brand column the link columns share one box, so
	// the row is the brand column and that box: the two sit side by side or
	// each takes a row, and the box alone decides four across or two by two
	// (chrome.css). Anywhere else, and on a phone, the columns stand in the
	// grid as they always have. With no link column there is no box, so it
	// takes no gap in the row (9.7.0).
	const linkBox = Boolean(hoursInBrand) && shown.length > 0;
	const wrapLinks = (links: ReactNode) =>
		linkBox ? (
			<div className="footer-links" data-link-columns={measure?.columns}>
				{links}
			</div>
		) : (
			links
		);
	// Before the client measures, the stylesheet chooses four across or two
	// by two as it always has. Once measured, the box's floor holds the
	// widest column's real width and the measure's own choice is set on the
	// box, which the stylesheet sets as exactly a quarter or exactly a half,
	// so a fourth column is never left alone. The labels drawn start the
	// measure again when they change.
	const labels = linkBox
		? JSON.stringify(
				shown.map((column) => [column.heading, column.links.map((link) => link.label)]),
			)
		: "";
	const { measure, setFooter } = useLinkColumns(linkBox, labels);
	const footerRef = useBothRefs(ref, setFooter);
	const gridStyle = linkBox
		? ({
				"--_link-count": shown.length,
				...(measure &&
					measure.widest > 0 && {
						// The widest column as the decision took it, rounded up and
						// with its pixel of headroom, so every basis built on the
						// floor keeps the room the decision counted on.
						"--_link-floor": `max(calc(10 * var(--footer-link-size)), ${columnWidth(measure.widest, 0)}px)`,
					}),
			} as CSSProperties)
		: undefined;
	const stars = (
		<span className="footer-stars" aria-hidden="true">
			{STARS.map((star) => (
				<Star key={star} size={16} fill="currentColor" />
			))}
		</span>
	);
	const addressLines = address && (
		<>
			{/* A business that publishes a service area but no storefront leaves
			    street empty; a blank line reads as a broken block. */}
			{address.street && <span>{address.street}</span>}
			<span>
				{address.locality}, {address.region}
				{address.postalCode ? ` ${address.postalCode}` : ""}
			</span>
		</>
	);

	return (
		<>
			<footer ref={footerRef} className="footer">
				<div className="wrap">
					<div
						className={[
							"footer-grid",
							hoursShown && "has-hours",
							// Two across, the hours span the row only beside an even count of
							// link columns, so no cell is left alone (chrome.css, the footer).
							hoursShown && shown.length % 2 === 0 && "has-even-columns",
							hoursInBrand && "has-brand-hours",
						]
							.filter(Boolean)
							.join(" ")}
						// The link columns drawn, which the brand placement's floors are
						// measured for (chrome.css), so two or three columns keep the
						// brand column beside them as long as theirs fit, and the widest
						// column's measured width once there is one.
						style={gridStyle}
						// The measure's layout (9.11.0): every column beside the brand,
						// two by two beside it, or the brand on a row of its own.
						data-footer-layout={measure?.layout}
					>
						<div className="footer-brand">
							{logo?.tile ? (
								<p className="footer-wordmark">
									<LogoTile glyph={logo.tile} />
									{wordmark}
									{logo.run && <span className="wordmark-run" aria-hidden="true" />}
								</p>
							) : mark && lockupWords(name, logo) === null ? (
								// Artwork that already spells the name stands alone, named by its alt.
								<img className={tintClass(mark)} src={mark.src} alt={logo?.alt ?? name} />
							) : (
								// The header's lockup on the dark band: the mark with the wordmark
								// beside it, or the words alone when there is no image.
								<p className={mark ? "footer-wordmark footer-lockup" : "footer-wordmark"}>
									<LockupParts name={name} logo={logo} surface="dark" />
								</p>
							)}
							{rating &&
								(ratingHref ? (
									<p className="footer-rating">
										<a
											className="footer-rating-link"
											href={ratingHref}
											aria-label={ratingLabel}
											{...newTabProps(ratingHref, true)}
										>
											{stars}
											{rating}
										</a>
									</p>
								) : (
									<p className="footer-rating">
										{stars}
										{rating}
									</p>
								))}
							{(address || phone || email) && (
								<address className="nap">
									{address &&
										(addressHref ? (
											<a
												className="nap-address"
												href={addressHref}
												{...newTabProps(addressHref, true)}
											>
												{addressLines}
											</a>
										) : (
											<span className="nap-address">{addressLines}</span>
										))}
									{phone && <PhoneLink phone={phone} />}
									{email && <EmailLink email={email} />}
								</address>
							)}
							{hoursInBrand && (
								<div className="footer-brand-hours">
									{/* biome-ignore lint/a11y/useSemanticElements: a heading by role, as the link columns' are (see below) */}
									<div className="footer-heading" role="heading" aria-level={headingLevel}>
										{hoursHeading}
									</div>
									{hoursList(hoursInBrand)}
								</div>
							)}
						</div>
						{hoursShown && (
							<div className="footer-column footer-hours">
								{/* biome-ignore lint/a11y/useSemanticElements: a heading by role, as the link columns' are (see below) */}
								<div className="footer-heading" role="heading" aria-level={headingLevel}>
									{hoursHeading}
								</div>
								{hoursList(hoursShown)}
							</div>
						)}
						{wrapLinks(
							shown.map((column) => (
								<nav key={column.heading} className="footer-column" aria-label={column.heading}>
									{/* A heading by role rather than by element: a site's own bare
								    h2 rule (unlayered, so it beats any rule in the package's
								    layer whatever its weight) is written for a page's section
								    titles and would restyle these small labels. A div that says
								    it is a heading keeps the outline and matches no such rule. */}
									{/* biome-ignore lint/a11y/useSemanticElements: an h2 element would take a site's bare h2 rules, see above */}
									<div className="footer-heading" role="heading" aria-level={headingLevel}>
										{column.heading}
									</div>
									{column.links.map((link, at) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: two links may share a label and a page, so the place keeps the key unique; links never reorder
										<ColumnLink key={at} link={link} />
									))}
								</nav>
							)),
						)}
					</div>
				</div>
			</footer>
			<ClosingBar
				left={<Copyright name={name} attribution={attribution} />}
				right={note ?? (credit ? undefined : null)}
			/>
		</>
	);
});
Footer.displayName = "Footer";
