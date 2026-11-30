import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, spyOn, waitFor, within } from "storybook/test";
import { SiteShell } from "../../src/chrome";
import type { Density } from "../../src/sections";
import { Hero, LinkColumns, ProofStrip, ScheduleRequestForm } from "../../src/sections";
import { groupedNav, marks, phones, site } from "../fixtures/bakery";
import { exampleProvider } from "../fixtures/primitives";
import { schedule, scheduleToday } from "../fixtures/sections";
import { knownIssues } from "../support/known-issues";
import { withReducedMotion } from "../support/motion";
import { pin } from "../support/viewports";

/** A home page's body: the hero, the proof strip, and enough sections to scroll past. */
function HomeBody() {
	return (
		<>
			<Hero
				eyebrow="Alder Street, since 2014"
				title="Bread worth the early line."
				subtitle="Sourdough, morning buns, and cakes to order, baked every day but Monday."
				image={{ src: "/images/bakery-band.svg", alt: "Loaves cooling on a rack" }}
				primaryCTA={{ label: "Order ahead", href: "/order" }}
				secondaryCTA={{ label: "See the menu", href: "/menu" }}
				scrollTarget="#bread"
			/>
			<ProofStrip
				ariaLabel="Why the line is long"
				items={[
					{ value: "4.9", label: "212 reviews" },
					{ value: "Since 2014", label: "On Alder Street" },
					{ value: "11 cafes", label: "Carry the morning bake" },
				]}
			/>
			{["Bread", "Pastry", "Cakes"].map((name) => (
				<section className="section" key={name} id={name.toLowerCase()}>
					<div className="wrap">
						<h2>{name}</h2>
						<p>Baked in the back of the shop before the doors open, and gone by the afternoon.</p>
						<LinkColumns
							columns={[
								{
									heading: `${name} every day`,
									links: [
										{ label: "Country sourdough", href: "/menu/sourdough", count: "7" },
										{ label: "Morning buns", href: "/menu/buns", count: "12" },
									],
								},
							]}
						/>
					</div>
				</section>
			))}
		</>
	);
}

/**
 * Wraps a whole marketing page in its header, footer, and the rest of the
 * chrome; reach for it first, and for the pieces alone only when a page
 * differs. The page wrapper with everything it mounts: the skip link, the
 * header, the body, the phone's sticky bar, the footer and its closing bar,
 * and the contact dock. The shell renders its own `.atelic-ui` root, so these
 * stories opt out of the preview's and pass the density toolbar's setting
 * through.
 */
const meta = {
	title: "Chrome/SiteShell",
	component: SiteShell,
	tags: ["known-issue"],
	parameters: {
		root: false,
		// A checker limit, not a bug (stories/findings/chrome.md, Checker Limits).
		...knownIssues("checker-transparent-header"),
	},
	args: {
		site: { ...site, nav: groupedNav, header: { phones } },
		currentPath: "/",
		heroNav: true,
		children: <HomeBody />,
	},
	render: (args, { globals }) => (
		<SiteShell {...args} density={args.density ?? (globals.density as Density | undefined)} />
	),
	globals: pin("desktop"),
} satisfies Meta<typeof SiteShell>;

export default meta;
type Story = StoryObj<typeof meta>;

const box = (element: Element) => element.getBoundingClientRect();
const toBottom = () =>
	window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });

/**
 * The desktop page, with the footer's hours off: in the brand column they make
 * the footer taller than the room the header leaves, where the footer holds
 * the dock under the header instead (`FullPagePhoneTallFooter`), so the dock
 * is seen riding above a footer that fits.
 */
export const FullPage: Story = {
	args: {
		site: {
			...site,
			nav: groupedNav,
			header: { phones },
			footer: { ...site.footer, showHours: false },
		},
	},
	play: async ({ canvas, userEvent, step }) => {
		const launcher = canvas.getByRole("button", { name: "Talk to us" });
		await step("every landmark, once", async () => {
			await expect(canvas.getAllByRole("banner")).toHaveLength(1);
			await expect(canvas.getAllByRole("main")).toHaveLength(1);
			await expect(canvas.getAllByRole("contentinfo")).toHaveLength(1);
		});
		await step("the skip link is the first tab stop", async () => {
			await userEvent.tab();
			await expect(canvas.getByRole("link", { name: "Skip to content" })).toHaveFocus();
		});
		await step("the dock sits in its corner at the top of the page", async () => {
			await waitFor(() => expect(Math.round(window.innerHeight - box(launcher).bottom)).toBe(24));
		});
		await step("scrolled to the bottom, the dock rides above the footer", async () => {
			toBottom();
			const footer = canvas.getByRole("contentinfo");
			await waitFor(() => expect(box(launcher).bottom).toBeLessThanOrEqual(box(footer).top));
			await expect(box(footer).top).toBeLessThan(window.innerHeight);
		});
		await step("and comes back down to its corner on the way up", async () => {
			window.scrollTo({ top: 0, behavior: "instant" });
			await waitFor(() => expect(Math.round(window.innerHeight - box(launcher).bottom)).toBe(24));
		});
	},
};

/**
 * The phone's page, with the footer's hours off, so the dock can be seen
 * riding above the footer; it never rises into the header, where a footer
 * longer than the room left holds it (`FullPagePhoneTallFooter`).
 */
export const FullPagePhone: Story = {
	args: {
		site: {
			...site,
			nav: groupedNav,
			header: { phones },
			footer: { ...site.footer, showHours: false },
		},
	},
	globals: pin("phone"),
	play: async ({ canvas, step }) => {
		const launcher = canvas.getByRole("button", { name: "Talk to us" });
		const call = canvas.getByRole("link", { name: "Call us" });
		await step("at the top the bar waits and the dock sits at its phone inset", async () => {
			await expect(box(call).top).toBeGreaterThanOrEqual(window.innerHeight);
			await waitFor(() => expect(Math.round(window.innerHeight - box(launcher).bottom)).toBe(16));
		});
		await step("once the sticky bar shows, the dock lifts above it", async () => {
			window.scrollTo({ top: 900, behavior: "instant" });
			// The bar slides in over a third of a second, longer on a loaded run.
			await waitFor(() => expect(box(call).bottom).toBeLessThanOrEqual(window.innerHeight), {
				timeout: 5000,
			});
			await waitFor(() => expect(box(launcher).bottom).toBeLessThanOrEqual(box(call).top), {
				timeout: 5000,
			});
		});
		await step("as the footer comes up the screen, the dock rides above it", async () => {
			const footer = canvas.getByRole("contentinfo");
			const footerTop = footer.getBoundingClientRect().top + window.scrollY;
			window.scrollTo({ top: footerTop - window.innerHeight / 2, behavior: "instant" });
			await waitFor(() => expect(box(launcher).bottom).toBeLessThanOrEqual(box(footer).top));
			await expect(box(launcher).bottom).toBeLessThanOrEqual(box(call).top);
		});
		await step("at the bottom it holds under the header, clear of the bar", async () => {
			toBottom();
			const header = canvas.getByRole("banner");
			await waitFor(() => expect(box(launcher).top).toBeGreaterThanOrEqual(box(header).bottom));
			await expect(box(launcher).bottom).toBeLessThanOrEqual(box(call).top);
		});
		await step("the closing bar scrolls clear of the sticky bar, its words in reach", async () => {
			const copyright = canvas.getByText(/© \d{4} Kestrel Hollow Bakehouse/);
			await waitFor(() => expect(box(copyright).bottom).toBeLessThanOrEqual(box(call).top - 12));
			// What a tap at the credit's middle lands on is the credit, not the bar.
			const credit = canvas.getByRole("link", { name: "Atelic" });
			const middle = box(credit);
			const hit = document.elementFromPoint(
				middle.left + middle.width / 2,
				middle.top + middle.height / 2,
			);
			await expect(credit.contains(hit)).toBe(true);
		});
	},
};

/**
 * A home page on a phone, its sticky bar waiting for a scroll, reached in one
 * jump from the top straight to the page's end: the page is already as long
 * as it is once the bar shows, so the jump lands at the true end and the
 * closing bar's last line sits fully above the bar with no second scroll.
 */
export const JumpToTheEndPhone: Story = {
	globals: pin("phone"),
	play: async ({ canvas, step }) => {
		const call = canvas.getByRole("link", { name: "Call us" });
		const credit = canvas.getByRole("link", { name: "Atelic" });
		const copyright = canvas.getByText(/© \d{4} Kestrel Hollow Bakehouse/);
		await step("at the top the bar waits below the screen", async () => {
			await expect(box(call).top).toBeGreaterThanOrEqual(window.innerHeight);
			// Two frames, so the page has measured what it measures on load.
			await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		});
		await step("one jump to the end, and the bar slides in", async () => {
			toBottom();
			await waitFor(() => expect(box(call).bottom).toBeLessThanOrEqual(window.innerHeight), {
				timeout: 5000,
			});
		});
		await step("with no second scroll, the closing bar's last line is above the bar", async () => {
			// Still at the page's end: its arrival made the page no longer.
			await expect(window.scrollY + window.innerHeight).toBeGreaterThanOrEqual(
				document.documentElement.scrollHeight - 1,
			);
			const lastLine = Math.max(box(copyright).bottom, box(credit).bottom);
			await expect(lastLine).toBeLessThanOrEqual(box(call).top);
		});
	},
};

/**
 * With the hours in it, the phone's footer runs taller than the screen. At
 * every scroll position sampled, from the footer's top coming up the screen
 * to the foot of the page, the launcher never rises into the header: it
 * rides above the footer until it reaches the header, then holds just under
 * it, clear of the burger and of the sticky bar.
 */
export const FullPagePhoneTallFooter: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const launcher = canvas.getByRole("button", { name: "Talk to us" });
		const burger = canvas.getByRole("button", { name: "Open menu" });
		const header = canvas.getByRole("banner");
		const footer = canvas.getByRole("contentinfo");
		const apart = (a: DOMRect, b: DOMRect) =>
			a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
		const footerTop = footer.getBoundingClientRect().top + window.scrollY;
		const end = document.documentElement.scrollHeight - window.innerHeight;
		const stops = [0.9, 0.6, 0.3, 0.1, 0].map((share) =>
			Math.min(end, Math.max(0, Math.round(footerTop - window.innerHeight * share))),
		);
		for (const top of [...stops, end, end]) {
			window.scrollTo({ top, behavior: "instant" });
			// Two frames: the scroll's measure, then any change it made to the bar.
			await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
			await waitFor(() => {
				const own = box(launcher);
				expect(apart(own, box(burger))).toBe(true);
				expect(own.top).toBeGreaterThanOrEqual(box(header).bottom);
			});
		}
		// At the foot of the page the footer runs past the header, and the
		// launcher holds 16px under the header.
		await expect(box(footer).top).toBeLessThan(box(header).bottom);
		await waitFor(() =>
			expect(Math.round(box(launcher).top)).toBe(Math.round(box(header).bottom) + 16),
		);
	},
};

/** An interior page: the bar is solid, `<main>` clears it, and the sticky bar is there from the top. */
export const InteriorPagePhone: Story = {
	args: {
		heroNav: false,
		currentPath: "/visit",
		children: (
			<section className="section">
				<div className="wrap">
					<h1>Visit the shop</h1>
					<p>418 Alder Street, by the old mill. Street parking out front.</p>
				</div>
			</section>
		),
	},
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const bar = canvas.getByRole("banner");
		await expect(box(canvas.getByRole("heading", { level: 1 })).top).toBeGreaterThanOrEqual(
			box(bar).bottom,
		);
		await waitFor(() =>
			expect(box(canvas.getByRole("link", { name: "Call us" })).bottom).toBeLessThanOrEqual(
				window.innerHeight,
			),
		);
	},
};

/** A page that closes on its own ask: no footer, no sticky bar, no dock; the closing bar stays. */
export const ClosesOnItsOwnAsk: Story = {
	args: { footer: false, stickyCTA: false, contactDock: false },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("contentinfo")).toBeNull();
		await expect(canvas.queryByRole("button", { name: "Talk to us" })).toBeNull();
		await expect(canvas.queryByRole("link", { name: "Call us" })).toBeNull();
		await expect(canvas.getByText(/© \d{4} Kestrel Hollow Bakehouse/)).toBeVisible();
	},
};

/** Served under a prefix: every link the chrome builds carries it. */
export const BasePath: Story = {
	args: { basePath: "/proto", currentPath: "/proto/" },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("link", { name: "Kestrel Hollow Bakehouse home" }),
		).toHaveAttribute("href", "/proto/");
		const company = within(canvas.getByRole("navigation", { name: "Company" }));
		await expect(company.getByRole("link", { name: "Visit" })).toHaveAttribute(
			"href",
			"/proto/visit",
		);
	},
};

/**
 * The density reaches every section through the root's spacing token: at
 * 1280 pixels a band pads by 4.6vw by default, 3.2vw compact, and 9vw
 * comfortable (`Density`, in `src/sections/siteConfig.ts`).
 */
const sectionPadding = (canvas: ReturnType<typeof within>) => {
	const band = canvas.getByRole("heading", { name: "Bread" }).closest("section") as HTMLElement;
	return Number.parseFloat(getComputedStyle(band).paddingTop);
};

export const DefaultDensity: Story = {
	play: async ({ canvas }) => {
		await expect(sectionPadding(canvas)).toBeCloseTo(1280 * 0.046, 0);
	},
};

export const Compact: Story = {
	args: { density: "compact" },
	play: async ({ canvas }) => {
		await expect(sectionPadding(canvas)).toBeCloseTo(1280 * 0.032, 0);
	},
};

export const Comfortable: Story = {
	args: { density: "comfortable" },
	play: async ({ canvas }) => {
		await expect(sectionPadding(canvas)).toBeCloseTo(1280 * 0.09, 0);
	},
};

/**
 * The hero's scroll cue and the contact dock both live at the foot of a
 * desktop's first screen; on a page that wears the dock the cue moves to the
 * middle, so the launcher never covers it.
 */
export const HeroCueBesideTheDock: Story = {
	play: async ({ canvas }) => {
		const cue = canvas.getByRole("link", { name: "Scroll down" });
		const launcher = canvas.getByRole("button", { name: "Talk to us" });
		await waitFor(() => expect(Math.round(window.innerHeight - box(launcher).bottom)).toBe(24));
		const [a, b] = [box(cue), box(launcher)];
		const apart = a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
		await expect(apart).toBe(true);
		// What a click at the cue's middle lands on is the cue.
		const hit = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2);
		await expect(cue.contains(hit)).toBe(true);
	},
};

/** An interior page whose short body puts the footer on the first screen. */
const visitPage = {
	heroNav: false,
	currentPath: "/visit",
	children: (
		<section className="section">
			<div className="wrap">
				<h1>Visit the shop</h1>
				<p>418 Alder Street, by the old mill. Street parking out front.</p>
			</div>
		</section>
	),
};

/**
 * The footer the config fills by default: the hours the config already holds
 * for its structured data, under the address in the brand column, and the rating linked to the
 * Google profile (`mapLinkURL`) the address links to.
 */
export const FooterFromTheConfig: Story = {
	args: visitPage,
	play: async ({ canvas }) => {
		const footer = within(canvas.getByRole("contentinfo"));
		await expect(footer.getByRole("heading", { name: "Hours" })).toBeVisible();
		await expect(footer.getByText("Tue to Fri")).toBeVisible();
		await expect(footer.getByText("7:00 am to 3:00 pm")).toBeVisible();
		const rating = footer.getByRole("link", { name: "4.9 on Google" });
		await expect(rating).toHaveAttribute("href", site.mapLinkURL);
		await expect(rating).toHaveAttribute("target", "_blank");
	},
};

/** The same on a phone. */
export const FooterFromTheConfigPhone: Story = {
	...FooterFromTheConfig,
	globals: pin("phone"),
};

/**
 * `footer.showHours: false` keeps the hours out of the footer; the config's
 * hours still feed the structured data and the sections that print them.
 */
export const FooterHoursOff: Story = {
	args: { ...visitPage, site: { ...site, footer: { ...site.footer, showHours: false } } },
	play: async ({ canvas }) => {
		const footer = within(canvas.getByRole("contentinfo"));
		await expect(footer.queryByRole("heading", { name: "Hours" })).toBeNull();
		await expect(footer.queryByText("Tue to Fri")).toBeNull();
		await expect(footer.getAllByRole("navigation").length).toBeGreaterThan(0);
	},
};

/** Hours off on a phone. */
export const FooterHoursOffPhone: Story = {
	...FooterHoursOff,
	globals: pin("phone"),
};

/** A rating with its own link and accessible name, set in the config. */
export const FooterRatingOwnLink: Story = {
	args: {
		...visitPage,
		site: {
			...site,
			footer: {
				...site.footer,
				ratingHref: "https://reviews.example.com/kestrel-hollow",
				ratingLabel: "4.9 on Google, opens the reviews",
			},
		},
	},
	play: async ({ canvas }) => {
		const rating = within(canvas.getByRole("contentinfo")).getByRole("link", {
			name: "4.9 on Google, opens the reviews",
		});
		await expect(rating).toHaveAttribute("href", "https://reviews.example.com/kestrel-hollow");
	},
};

/**
 * The config's phone options: the sticky bar's own words (`cta.stickyLabel`),
 * the burger's words (`menuLabel`), and the header's arrow (`cta.arrow`).
 */
export const PhoneOptionsFromTheConfig: Story = {
	args: {
		...visitPage,
		site: {
			...site,
			menuLabel: "Menu",
			cta: { ...site.cta, stickyLabel: "Order", arrow: true },
		},
	},
	globals: pin("phone"),
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("button", { name: "Menu" })).toBeVisible();
		const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
		await waitFor(() =>
			expect(within(bar).getByRole("link", { name: "Order" })).toHaveAttribute("href", "/order"),
		);
	},
};

/** The sticky bar keeps the call to action's own words when the config gives no other. */
export const StickyLabelDefault: Story = {
	args: visitPage,
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
		await expect(within(bar).getByRole("link", { name: site.cta.label })).toBeVisible();
	},
};

/**
 * The phone menu from the config: `menu.surface` sets the light sheet,
 * `cta.menuLabel` gives the menu's call to action its own words where the
 * sticky bar keeps the label, and a header number's `menuLabel` names its
 * card where the bar's pill keeps `label`.
 */
export const LightMenuFromTheConfig: Story = {
	args: {
		...visitPage,
		site: {
			...site,
			menu: { surface: "light" },
			cta: { ...site.cta, menuLabel: "Order ahead for Saturday", arrow: true },
			header: { phones: [{ ...phones[0], menuLabel: "Call the shop" }] },
		},
	},
	globals: pin("phone"),
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
		const dialog = canvas.getByRole("dialog", { name: "Menu" });
		const menu = within(dialog);
		await expect(menu.getByRole("link", { name: /Kestrel Hollow/ })).toHaveAttribute("href", "/");
		await expect(menu.getByRole("link", { name: /Order ahead for Saturday/ })).toBeVisible();
		await expect(
			menu.getByRole("link", { name: `Call the shop ${phones[0]?.display}` }),
		).toHaveAttribute("href", `tel:${phones[0]?.e164}`);
		const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
		await expect(within(bar).getByRole("link", { name: site.cta.label })).toBeInTheDocument();
	},
};

/** Steps through opening and closing the menu, the launcher hidden only while it shows. */
async function dockStepsAside(
	canvas: ReturnType<typeof within>,
	userEvent: { click: (element: Element) => Promise<void> },
) {
	const launcher = canvas.getByRole("button", { name: "Talk to us" });
	await expect(launcher).toBeVisible();
	const at = box(launcher);
	await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
	const dialog = canvas.getByRole("dialog", { name: "Menu" });
	await waitFor(() => expect(launcher).not.toBeVisible());
	// What a tap where the launcher sat lands on is the sheet, never the launcher.
	await waitFor(() => {
		const hit = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2);
		expect(dialog.contains(hit)).toBe(true);
	});
	await userEvent.click(within(dialog).getByRole("button", { name: "Close menu" }));
	await waitFor(() => expect(launcher).toBeVisible());
}

/**
 * While the phone menu is open the contact dock's launcher steps aside, so
 * it never sits over the menu's foot: on the dark sheet, where the sheet
 * always covered it from the top layer, and now hidden outright too.
 */
export const DockStepsAsideForTheMenu: Story = {
	args: visitPage,
	globals: pin("phone"),
	play: async ({ canvas, userEvent }) => {
		await dockStepsAside(canvas, userEvent);
	},
};

/** The same on the light sheet, whose foot holds the call to action and the numbers. */
export const DockStepsAsideForTheLightMenu: Story = {
	args: { ...visitPage, site: { ...site, menu: { surface: "light" }, header: { phones } } },
	globals: pin("phone"),
	play: async ({ canvas, userEvent }) => {
		await dockStepsAside(canvas, userEvent);
	},
};

/**
 * A page with a hero under a solid bar (`heroNav` off) whose config sets
 * `cta.stickyFromTop: false`: the phone's sticky bar waits until the page
 * scrolls, where by default such a page shows it from the first paint.
 */
export const StickyBarSlidesInUnderASolidBar: Story = {
	args: {
		...visitPage,
		site: { ...site, cta: { ...site.cta, stickyFromTop: false } },
		children: <HomeBody />,
	},
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const call = canvas.getByRole("link", { name: "Call us" });
		await expect(box(call).top).toBeGreaterThanOrEqual(window.innerHeight);
		window.scrollTo({ top: 900, behavior: "instant" });
		await waitFor(() => expect(box(call).bottom).toBeLessThanOrEqual(window.innerHeight), {
			timeout: 5000,
		});
	},
};

/** The footer's hours' ranges, as a reader finds them under their heading. */
function footerRanges(canvas: ReturnType<typeof within>) {
	const footer = within(canvas.getByRole("contentinfo"));
	const hours = footer.getByRole("heading", { name: "Hours" }).parentElement as HTMLElement;
	return within(hours)
		.getAllByRole("definition")
		.map((range) => range.textContent);
}

/** Whether the footer's hours sit inside the brand column, under the address. */
function hoursInBrand(canvas: ReturnType<typeof within>) {
	const footer = canvas.getByRole("contentinfo");
	const heading = within(footer).getByRole("heading", { name: "Hours" });
	const brand = footer.querySelector("address")?.parentElement;
	return brand ? brand.contains(heading) : false;
}

/** The 12 hour clock, the default: the footer's hours read "7:00 am to 3:00 pm", in their own column. */
export const HoursTwelveColumn: Story = {
	args: {
		...visitPage,
		site: { ...site, footer: { ...site.footer, hoursPlacement: "column" } },
	},
	play: async ({ canvas }) => {
		await expect(footerRanges(canvas)).toEqual([
			"7:00\u00a0am to 3:00\u00a0pm",
			"8:00\u00a0am to 2:00\u00a0pm",
			"Closed",
		]);
		await expect(hoursInBrand(canvas)).toBe(false);
	},
};

/** The same in the brand column, the default placement. */
export const HoursTwelveBrand: Story = {
	args: visitPage,
	play: async ({ canvas }) => {
		await expect(footerRanges(canvas)).toEqual([
			"7:00\u00a0am to 3:00\u00a0pm",
			"8:00\u00a0am to 2:00\u00a0pm",
			"Closed",
		]);
		await expect(hoursInBrand(canvas)).toBe(true);
	},
};

/** `clock: "24h"`, the one alternative: "07:00 to 15:00", in their own column. */
export const HoursTwentyFourColumn: Story = {
	args: {
		...visitPage,
		site: { ...site, clock: "24h", footer: { ...site.footer, hoursPlacement: "column" } },
	},
	play: async ({ canvas }) => {
		await expect(footerRanges(canvas)).toEqual(["07:00 to 15:00", "08:00 to 14:00", "Closed"]);
		await expect(hoursInBrand(canvas)).toBe(false);
	},
};

/** The same in the brand column. */
export const HoursTwentyFourBrand: Story = {
	args: { ...visitPage, site: { ...site, clock: "24h" } },
	play: async ({ canvas }) => {
		await expect(footerRanges(canvas)).toEqual(["07:00 to 15:00", "08:00 to 14:00", "Closed"]);
		await expect(hoursInBrand(canvas)).toBe(true);
	},
};

/**
 * The address the story is read at, its query included, so a link to it is a
 * link to the page being read. Read at render, in the browser.
 */
const thisPage = () => `${window.location.pathname}${window.location.search}`;

/**
 * Records, for each click on the page, whether the shell had cancelled it, read
 * on the document after the shell's own listener there, which the shell added
 * when it mounted, and before the preview cancels every link click for itself
 * at the window.
 */
function watchClicks() {
	const cancelled: boolean[] = [];
	const record = (event: MouseEvent) => cancelled.push(event.defaultPrevented);
	document.addEventListener("click", record);
	return { cancelled, stop: () => document.removeEventListener("click", record) };
}

const orderToday = { label: "Order for today", href: "/order" };

/**
 * A page whose call to action links to the page itself, as a page holding a
 * vendor's tool does. Clicked, the link does not load the page again: the
 * click is cancelled and the window goes back to the top. A link to another
 * page goes where it points.
 */
export const LinkToThisPage: Story = {
	render: (args, { globals }) => (
		<SiteShell
			{...args}
			site={{ ...args.site, cta: { ...orderToday, href: thisPage() } }}
			density={args.density ?? (globals.density as Density | undefined)}
		/>
	),
	play: async ({ canvas, userEvent, step }) => {
		const clicks = watchClicks();
		try {
			await step("scrolled down, the header's link to this page goes back to the top", async () => {
				toBottom();
				await waitFor(() => expect(window.scrollY).toBeGreaterThan(0));
				const banner = within(canvas.getByRole("banner"));
				// The hero page's bar shows its call to action once the page scrolls.
				await userEvent.click(await banner.findByRole("link", { name: /Order for today/ }));
				await expect(clicks.cancelled).toEqual([true]);
				await waitFor(() => expect(window.scrollY).toBe(0));
			});
			await step("a pointer click leaves focus where it was", async () => {
				await expect(canvas.getByRole("main")).not.toHaveFocus();
			});
			await step("from the keyboard, focus moves to the top, with no ring", async () => {
				toBottom();
				await waitFor(() => expect(window.scrollY).toBeGreaterThan(0));
				const banner = within(canvas.getByRole("banner"));
				const link = await banner.findByRole("link", { name: /Order for today/ });
				link.focus();
				await userEvent.keyboard("{Enter}");
				await expect(clicks.cancelled).toEqual([true, true]);
				const page = canvas.getByRole("main");
				await expect(page).toHaveFocus();
				await expect(getComputedStyle(page).outlineStyle).toBe("none");
				await waitFor(() => expect(window.scrollY).toBe(0));
			});
			await step("a link to another page is left to the browser", async () => {
				const footer = within(canvas.getByRole("contentinfo"));
				await userEvent.click(footer.getByRole("link", { name: "Privacy" }));
				await expect(clicks.cancelled).toEqual([true, true, false]);
			});
		} finally {
			clicks.stop();
		}
	},
};

/**
 * The same on a phone, under reduced motion, where the window jumps to the top
 * at once: scrolled down, the menu's call to action and the contact dock's
 * item to this page each close their panel, load nothing, and go back to the
 * top.
 */
export const LinkToThisPagePhone: Story = {
	render: (args, { globals }) => {
		const here = thisPage();
		const dock = site.contactDock;
		return (
			<SiteShell
				{...args}
				site={{
					...args.site,
					cta: { ...orderToday, href: here },
					contactDock: dock && {
						...dock,
						// The first item, the dock's lead, now points at this page.
						items: dock.items.map((item, at) =>
							at === 0
								? {
										label: item.label,
										description: item.description,
										icon: item.icon,
										lead: item.lead,
										href: here,
									}
								: item,
						),
					},
				}}
				density={args.density ?? (globals.density as Density | undefined)}
			/>
		);
	},
	args: {
		...visitPage,
		children: (
			<section className="section">
				<div className="wrap">
					<h1>Visit the shop</h1>
					<p>418 Alder Street, by the old mill. Street parking out front.</p>
					{/* Room enough to scroll the page down before each tap. */}
					<div style={{ height: "200vh" }} />
				</div>
			</section>
		),
	},
	globals: pin("phone"),
	beforeEach: withReducedMotion,
	play: async ({ canvas, userEvent, step }) => {
		const clicks = watchClicks();
		try {
			const scrolledDown = async () => {
				toBottom();
				await waitFor(() => expect(window.scrollY).toBeGreaterThan(0));
			};
			await step("the menu's call to action closes the menu and stays on the page", async () => {
				await scrolledDown();
				await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
				const dialog = canvas.getByRole("dialog", { name: "Menu" });
				await userEvent.click(within(dialog).getByRole("link", { name: /Order for today/ }));
				await expect(clicks.cancelled.at(-1)).toBe(true);
				await waitFor(() => expect(dialog).not.toHaveAttribute("open"));
				await waitFor(() => expect(window.scrollY).toBe(0));
			});
			await step("the dock's item to this page closes the dock and stays on the page", async () => {
				await scrolledDown();
				const launcher = canvas.getByRole("button", { name: "Talk to us" });
				await userEvent.click(launcher);
				await expect(launcher).toHaveAttribute("aria-expanded", "true");
				await userEvent.click(canvas.getByRole("link", { name: /Order ahead/ }));
				await expect(clicks.cancelled.at(-1)).toBe(true);
				await waitFor(() => expect(launcher).toHaveAttribute("aria-expanded", "false"));
				await waitFor(() => expect(window.scrollY).toBe(0));
			});
		} finally {
			clicks.stop();
		}
	},
};

/** The signed in reader the gate's readable cookie names, set the way the gate sets it. */
const reader = "reader@example.com";
const signedIn = () => {
	// biome-ignore lint/suspicious/noDocumentCookie: the watermark reads document.cookie, so the story writes it the same way
	document.cookie = `gate_email=${encodeURIComponent(reader)}; path=/`;
	return () => {
		// biome-ignore lint/suspicious/noDocumentCookie: clearing the cookie the story set
		document.cookie = "gate_email=; path=/; max-age=0";
	};
};
const gate = { headline: "Private preview", lead: "Sign in to see the new site." };

/**
 * A gated site's page for a signed in reader: no watermark, the default since
 * 9.6.0. A marketing site's preview is the business's own future public site,
 * so nothing on it is confidential, and the pill sat over the page's own
 * controls on a phone.
 */
export const NoWatermarkByDefault: Story = {
	args: { ...visitPage, site: { ...site, gate } },
	beforeEach: signedIn,
	play: async ({ canvasElement }) => {
		// Two frames, past the effect where the watermark would read its cookie.
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		await expect(canvasElement.querySelector(".gate-wm")).toBeNull();
		await expect(within(canvasElement).queryByText(reader)).toBeNull();
	},
};

/** `gate.watermark: true` draws the signed in reader's pill on every page, as before 9.6.0. */
export const WatermarkOn: Story = {
	args: { ...visitPage, site: { ...site, gate: { ...gate, watermark: true } } },
	beforeEach: signedIn,
	play: async ({ canvas }) => {
		await waitFor(() => expect(canvas.getByText(reader)).toBeInTheDocument());
		await expect(canvas.getByText(/Confidential preview/)).toBeInTheDocument();
	},
};

/** A page holding the schedule request form, opened on its last step with every answer in. */
const schedulePage = {
	heroNav: false,
	currentPath: "/schedule",
	children: (
		<section className="section">
			<div className="wrap">
				<ScheduleRequestForm
					config={schedule}
					endpoint="/api/schedule"
					today={scheduleToday}
					address={{ provider: exampleProvider(), states: ["CO"] }}
					initial={{
						kind: "wedding",
						material: "buttercream",
						mode: "visit",
						day: "2026-12-02",
						time: "09:00",
						firstName: "Robin",
						lastName: "Ash",
						phone: "(555) 555-0177",
						email: "robin@example.com",
						address: { street: "418 Alder Street", city: "Fairhaven", state: "CO", zip: "80000" },
					}}
					initialStep={2}
				/>
			</div>
		</section>
	),
};

/** The schedule endpoint, answered as the site's function would, so no story sends a real request. */
const scheduleAnswers = () => {
	const spy = spyOn(window, "fetch").mockImplementation(() =>
		Promise.resolve(new Response(JSON.stringify({ ok: true, receipt: true }), { status: 200 })),
	);
	return () => spy.mockRestore();
};

/**
 * On a phone, a page holding the schedule request form leaves the contact dock
 * and the sticky call bar off at every state, the request received included,
 * where the form's own bar is gone (9.6.0). The room kept under the page for
 * that bar goes with it.
 */
export const ScheduleFormPagePhone: Story = {
	args: schedulePage,
	globals: pin("phone"),
	beforeEach: scheduleAnswers,
	play: async ({ canvas, canvasElement, userEvent, step }) => {
		// Hidden from the accessibility tree while the rule holds, so found with `hidden`.
		const launcher = canvas.getByRole("button", { name: "Talk to us", hidden: true });
		const call = canvas.getByRole("link", { name: "Call us", hidden: true });
		const root = canvasElement.querySelector(".atelic-ui") as HTMLElement;
		await step("while the form's bar shows, the dock and the sticky bar are off", async () => {
			await expect(launcher).not.toBeVisible();
			await expect(call).not.toBeVisible();
			await expect(Number.parseFloat(getComputedStyle(root).paddingBottom)).toBe(150);
		});
		await step("sent, the request received shows and the form's bar is gone", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Send Request" }));
			await expect(
				await canvas.findByRole("heading", { name: "We have your request, Robin." }),
			).toBeVisible();
			await expect(canvasElement.querySelector(".stf-bar")).toBeNull();
		});
		await step("and the dock and the sticky bar stay off on the sent screen", async () => {
			await expect(launcher).not.toBeVisible();
			await expect(call).not.toBeVisible();
			await expect(Number.parseFloat(getComputedStyle(root).paddingBottom)).toBe(0);
		});
	},
};

/** From 900px the same page keeps its contact dock, sent or not; the rule is a phone's alone. */
export const ScheduleFormPage: Story = {
	args: schedulePage,
	beforeEach: scheduleAnswers,
	play: async ({ canvas, userEvent }) => {
		const launcher = canvas.getByRole("button", { name: "Talk to us" });
		await expect(launcher).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Send Request" }));
		await expect(
			await canvas.findByRole("heading", { name: "We have your request, Robin." }),
		).toBeVisible();
		await expect(launcher).toBeVisible();
	},
};

/** The site's own marks, one cut per ground, and a page's that differ from them. */
const markedSite = {
	...site,
	nav: groupedNav,
	logo: {
		alt: "Kestrel Hollow Bakehouse",
		onLight: marks.wideOnLight,
		onDark: marks.wideOnDark,
		wordmark: false as const,
	},
};
const pageLogo = {
	alt: "Kestrel Hollow Wholesale",
	onLight: marks.glyphOnLight,
	onDark: marks.glyphOnDark,
	wordmark: false as const,
};
const pageCTA = {
	label: "Open a wholesale account",
	href: "/wholesale/apply",
	stickyLabel: "Open an account",
};

// A mark carries empty alt text, since the lockup's link names it, so it has
// no role to find it by; it is reached from the landmark that holds it.
const marksIn = (landmark: HTMLElement) => [...landmark.querySelectorAll("img")];
/** The marks a reader sees in a landmark, among the cuts the lockup draws. */
const shownMarks = (landmark: HTMLElement) =>
	marksIn(landmark)
		.filter((img) => img.getBoundingClientRect().width > 0)
		.map((img) => img.getAttribute("src"));

/**
 * A page wears its own logo in the header over a light band (`pageLogo`):
 * the page's mark for a light ground, the lockup still linking home under
 * the site's name; the footer keeps the site's mark.
 */
export const PageLogoOnLight: Story = {
	args: { ...visitPage, site: markedSite, pageLogo },
	play: async ({ canvas }) => {
		const header = canvas.getByRole("banner");
		// A mark is measured once its picture has loaded, which a loaded run makes slow.
		await waitFor(() => expect(shownMarks(header)).toEqual([marks.glyphOnLight]), {
			timeout: 5000,
		});
		await expect(within(header).getByRole("link", { name: `${site.name} home` })).toHaveAttribute(
			"href",
			"/",
		);
		const footer = marksIn(canvas.getByRole("contentinfo")).map((img) => img.getAttribute("src"));
		await expect(footer).toContain(marks.wideOnDark);
		await expect(footer).not.toContain(marks.glyphOnDark);
	},
};

/** Over a dark hero the header wears the page's mark for a dark ground, and on scrolling, its light one. */
export const PageLogoOverHero: Story = {
	args: { site: markedSite, pageLogo, heroNav: true },
	play: async ({ canvas, step }) => {
		const header = canvas.getByRole("banner");
		await step("over the hero, the page's dark ground mark", async () => {
			// A mark is measured once its picture has loaded, which a loaded run makes slow.
			await waitFor(() => expect(shownMarks(header)).toEqual([marks.glyphOnDark]), {
				timeout: 5000,
			});
		});
		await step("scrolled onto the solid bar, the page's light ground mark", async () => {
			window.scrollTo({ top: 600, behavior: "instant" });
			// A mark is measured once its picture has loaded, which a loaded run makes slow.
			await waitFor(() => expect(shownMarks(header)).toEqual([marks.glyphOnLight]), {
				timeout: 5000,
			});
			window.scrollTo({ top: 0, behavior: "instant" });
		});
	},
};

/** A page's own call to action in the header on a desktop (`pageCTA`), where the site's would sit. */
export const PageCTADesktop: Story = {
	args: { ...visitPage, site: markedSite, pageCTA },
	play: async ({ canvas }) => {
		const header = within(canvas.getByRole("banner"));
		await expect(header.getByRole("link", { name: /Open a wholesale account/ })).toHaveAttribute(
			"href",
			"/wholesale/apply",
		);
		await expect(header.queryByRole("link", { name: site.cta.label })).toBeNull();
	},
};

/**
 * On a phone the page's action is in the sticky bar, in its own sticky
 * words, and in the open menu, which wears the header's action and, on the
 * light sheet that draws a lockup, the header's lockup with the page's mark.
 */
export const PageCTAPhone: Story = {
	args: { ...visitPage, site: { ...markedSite, menu: { surface: "light" } }, pageLogo, pageCTA },
	globals: pin("phone"),
	play: async ({ canvas, userEvent, step }) => {
		await step("the sticky bar shows the page's action in its own words", async () => {
			const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
			await waitFor(() => expect(box(bar).bottom).toBeLessThanOrEqual(window.innerHeight));
			await expect(within(bar).getByRole("link", { name: /Open an account/ })).toHaveAttribute(
				"href",
				"/wholesale/apply",
			);
			await expect(within(bar).queryByRole("link", { name: site.cta.label })).toBeNull();
		});
		await step("the open menu shows the page's action and the page's mark", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
			const dialog = canvas.getByRole("dialog", { name: "Menu" });
			const menu = within(dialog);
			await expect(menu.getByRole("link", { name: /Open a wholesale account/ })).toBeVisible();
			await waitFor(() => expect(shownMarks(dialog).includes(marks.glyphOnLight)).toBe(true));
			await expect(shownMarks(dialog).some((src) => src?.includes("kestrel-mark"))).toBe(false);
			await userEvent.click(menu.getByRole("button", { name: "Close menu" }));
		});
	},
};

/** A page's own action for the phone's sticky bar alone, where its header keeps another. */
const pageStickyCTA = {
	label: "Book a Visit",
	href: "/wholesale/visit",
	stickyLabel: "Book a visit",
};

/**
 * A page whose sticky bar leads somewhere other than its header
 * (`pageStickyCTA`): the bar carries the page's sticky action in its own
 * words, while the open menu, which wears the header's action, keeps the
 * page's header action (`pageCTA`). The call button is the site's, as on
 * every page.
 */
export const PageStickyCTAPhone: Story = {
	args: { ...visitPage, site: markedSite, pageCTA, pageStickyCTA },
	globals: pin("phone"),
	play: async ({ canvas, userEvent, step }) => {
		await step("the sticky bar shows the page's sticky action", async () => {
			const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
			await waitFor(() => expect(box(bar).bottom).toBeLessThanOrEqual(window.innerHeight));
			await expect(within(bar).getByRole("link", { name: "Book a visit" })).toHaveAttribute(
				"href",
				"/wholesale/visit",
			);
			await expect(
				within(bar).queryByRole("link", { name: /Open a wholesale account|Open an account/ }),
			).toBeNull();
		});
		await step("the open menu keeps the header's action, not the bar's", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
			const menu = within(canvas.getByRole("dialog", { name: "Menu" }));
			await expect(menu.getByRole("link", { name: /Open a wholesale account/ })).toHaveAttribute(
				"href",
				"/wholesale/apply",
			);
			await expect(menu.queryByRole("link", { name: /Book a visit/i })).toBeNull();
			await userEvent.click(menu.getByRole("button", { name: "Close menu" }));
		});
	},
};

/**
 * A page that sets only `pageStickyCTA`: the header and the open menu keep
 * the site's action, and the bar leads to the page's own.
 */
export const PageStickyCTAOnly: Story = {
	args: { ...visitPage, site: markedSite, pageStickyCTA },
	globals: pin("phone"),
	play: async ({ canvas, userEvent, step }) => {
		await step("the sticky bar shows the page's sticky action, not the site's", async () => {
			const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
			await waitFor(() => expect(box(bar).bottom).toBeLessThanOrEqual(window.innerHeight));
			await expect(within(bar).getByRole("link", { name: "Book a visit" })).toHaveAttribute(
				"href",
				"/wholesale/visit",
			);
			await expect(within(bar).queryByRole("link", { name: site.cta.label })).toBeNull();
		});
		await step("the open menu keeps the site's action", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
			const menu = within(canvas.getByRole("dialog", { name: "Menu" }));
			await expect(menu.getByRole("link", { name: site.cta.label })).toBeVisible();
			await expect(menu.queryByRole("link", { name: /Book a visit/i })).toBeNull();
			await userEvent.click(menu.getByRole("button", { name: "Close menu" }));
		});
	},
};

/** An external `pageStickyCTA` opens in a new tab from the bar. */
export const PageStickyCTAExternal: Story = {
	args: {
		...visitPage,
		site: markedSite,
		pageStickyCTA: { ...pageStickyCTA, href: "https://example.com/book", external: true },
	},
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const bar = canvas.getByRole("link", { name: "Call us" }).parentElement as HTMLElement;
		await waitFor(() => expect(box(bar).bottom).toBeLessThanOrEqual(window.innerHeight));
		const link = within(bar).getByRole("link", { name: "Book a visit" });
		await expect(link).toHaveAttribute("href", "https://example.com/book");
		await expect(link).toHaveAttribute("target", "_blank");
	},
};

/**
 * A page whose sticky bar has its own action that sets `stickyFromTop: false`:
 * the phone's bar waits until the page scrolls, whatever the page's header
 * action says about timing.
 */
export const PageStickyCTASlidesIn: Story = {
	args: {
		...visitPage,
		site: markedSite,
		pageCTA: { ...pageCTA, stickyFromTop: true },
		pageStickyCTA: { ...pageStickyCTA, stickyFromTop: false },
		children: <HomeBody />,
	},
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const call = canvas.getByRole("link", { name: "Call us" });
		await expect(box(call).top).toBeGreaterThanOrEqual(window.innerHeight);
		window.scrollTo({ top: 900, behavior: "instant" });
		await waitFor(() => expect(box(call).bottom).toBeLessThanOrEqual(window.innerHeight), {
			timeout: 5000,
		});
	},
};

/** On a desktop the header keeps the page's header action when the bar has its own. */
export const PageStickyCTADesktop: Story = {
	args: { ...visitPage, site: markedSite, pageCTA, pageStickyCTA },
	play: async ({ canvas }) => {
		const header = within(canvas.getByRole("banner"));
		await expect(header.getByRole("link", { name: /Open a wholesale account/ })).toHaveAttribute(
			"href",
			"/wholesale/apply",
		);
		await expect(header.queryByRole("link", { name: /Book a visit/i })).toBeNull();
	},
};

/**
 * With a page's logo and action, the footer still wears the site's mark and
 * carries none of the page's action, as the footer carries no action at all.
 */
export const PageOwnsHeaderFooterKeepsSite: Story = {
	args: { ...visitPage, site: markedSite, pageLogo, pageCTA },
	play: async ({ canvas }) => {
		const landmark = canvas.getByRole("contentinfo");
		const footer = marksIn(landmark).map((img) => img.getAttribute("src"));
		await expect(footer).toContain(marks.wideOnDark);
		await expect(footer.some((src) => src?.includes("glyph"))).toBe(false);
		await expect(
			within(landmark).queryByRole("link", { name: /Open a wholesale account|Open an account/ }),
		).toBeNull();
	},
};
