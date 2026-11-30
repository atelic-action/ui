import { render, screen, waitFor, within } from "@testing-library/react";
import { SiteShell } from "../../src/chrome";
import { Button } from "../../src/primitives";
import type { SiteConfig } from "../../src/sections";
import { testSite } from "../sections/site-fixture";

// The package imports no router: a site's wrapper reads the path and passes it.
function renderShell(props: Partial<Parameters<typeof SiteShell>[0]> = {}, site = testSite) {
	return render(
		<SiteShell site={site} currentPath="/about" {...props}>
			<p>Page body</p>
		</SiteShell>,
	);
}

const closingBar = (container: HTMLElement) => container.querySelector(".closing-bar");

/*
 * The chrome's own behavior is tested beside each piece. What is worth locking
 * here is the composition: which pieces SiteShell renders for each of its
 * props, and that SiteConfig reaches them intact.
 */
describe("SiteShell", () => {
	it("renders the header, the page, the footer, and the closing bar beneath it", () => {
		const { container } = renderShell();

		const header = screen.getByRole("banner");
		expect(within(header).getByRole("link", { name: "Test Practice home" })).toHaveAttribute(
			"href",
			"/",
		);
		expect(screen.getByText("Page body").closest("main")).toHaveAttribute("id", "main");

		const footer = screen.getByRole("contentinfo");
		expect(footer.querySelector("address.nap")?.textContent).toContain("Denver, CO 80205");
		const company = within(footer).getByRole("navigation", { name: "Company" });
		expect(within(company).getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");

		const credit = closingBar(container);
		expect(credit).not.toBeNull();
		expect(footer.compareDocumentPosition(credit as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
	});

	it("maps the nav onto the header and marks the current path", () => {
		renderShell();
		const primary = screen.getByRole("navigation", { name: "Primary" });
		expect(within(primary).getByRole("link", { name: "About" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		expect(within(primary).getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
	});

	it("keeps a standalone closing bar when the footer is off", () => {
		const { container } = renderShell({ footer: false });
		expect(screen.queryByRole("contentinfo")).toBeNull();
		expect(closingBar(container)).not.toBeNull();
	});

	it("drops the practice's credit when credit is off, and keeps the copyright with the footer off too", () => {
		const withFooter = renderShell({ credit: false });
		expect(screen.getByRole("contentinfo")).toBeInTheDocument();
		expect(closingBar(withFooter.container)?.textContent).toContain("Test Practice");
		expect(closingBar(withFooter.container)?.querySelector(".closing-bar-right")).toBeNull();
		withFooter.unmount();

		const bare = renderShell({ footer: false, credit: false });
		expect(screen.queryByRole("contentinfo")).toBeNull();
		expect(closingBar(bare.container)?.textContent).toContain("Test Practice");
		expect(closingBar(bare.container)?.querySelector(".closing-bar-right")).toBeNull();
	});

	it("puts the site CTA in the bar and the menu, and hideNavCTA clears only the bar", () => {
		const shown = renderShell();
		expect(shown.container.querySelector(".nav-cta a")).toHaveAttribute("href", testSite.cta.href);
		expect(shown.container.querySelector(".mm-cta")).toHaveAttribute("href", testSite.cta.href);
		shown.unmount();

		const hidden = renderShell({ hideNavCTA: true });
		expect(hidden.container.querySelector(".nav-cta")).toBeNull();
		expect(hidden.container.querySelector(".mm-cta")).not.toBeNull();
	});

	it("puts a page's own action in the header, the menu, and the sticky bar, its own sticky words and timing too", () => {
		const pageCTA = {
			label: "Order wholesale",
			href: "/wholesale/order",
			stickyLabel: "Order",
			stickyFromTop: false,
		};
		const { container } = renderShell({ pageCTA });
		expect(container.querySelector(".nav-cta a")).toHaveAttribute("href", "/wholesale/order");
		expect(container.querySelector(".mm-cta")).toHaveAttribute("href", "/wholesale/order");
		const bar = container.querySelector(".sticky-cta") as HTMLElement;
		expect(within(bar).getByRole("link", { name: "Order" })).toHaveAttribute(
			"href",
			"/wholesale/order",
		);
		// The page's timing, not the interior page default of showing from the top.
		expect(bar).not.toHaveClass("show");
		expect(container.querySelector(`a[href="${testSite.cta.href}"]`)).toBeNull();
	});

	it("puts a page's own sticky action in the bar alone, the header and the menu keeping theirs", () => {
		const pageCTA = { label: "Get a Quote", href: "/quote" };
		const pageStickyCTA = {
			label: "Book a Visit",
			href: "/visit",
			stickyLabel: "Book",
			stickyFromTop: false,
		};
		const { container } = renderShell({ basePath: "/proto", pageCTA, pageStickyCTA });
		const bar = container.querySelector(".sticky-cta") as HTMLElement;
		const link = bar.querySelector("a.btn-primary");
		expect(link).toHaveAttribute("href", "/proto/visit");
		expect(link).toHaveTextContent(/^Book$/);
		// The sticky action's timing, not the interior page default.
		expect(bar).not.toHaveClass("show");
		expect(container.querySelector(".nav-cta a")).toHaveAttribute("href", "/proto/quote");
		expect(container.querySelector(".mm-cta")).toHaveAttribute("href", "/proto/quote");
		expect(container.querySelector('.nav-cta a[href="/proto/visit"]')).toBeNull();
		expect(container.querySelector('.mm-cta[href="/proto/visit"]')).toBeNull();
		// The call button beside it is the site's, as before.
		expect(within(bar).getByRole("link", { name: "Call us" })).toBeInTheDocument();
	});

	it("takes the bar's timing from the sticky action, not from the page's header action", () => {
		const pageCTA = { label: "Get a Quote", href: "/quote", stickyFromTop: true };
		const pageStickyCTA = { label: "Book a Visit", href: "/visit", stickyFromTop: false };
		const { container } = renderShell({ pageCTA, pageStickyCTA });
		expect(container.querySelector(".sticky-cta")).not.toHaveClass("show");
	});

	it("opens a page's own sticky action in a new tab when it is external, and takes its label without sticky words", () => {
		const pageStickyCTA = {
			label: "Book a Visit",
			href: "https://example.com/book",
			external: true,
		};
		const { container } = renderShell({ pageStickyCTA });
		const link = container.querySelector(".sticky-cta a.btn-primary");
		expect(link).toHaveAttribute("href", "https://example.com/book");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveTextContent(/^Book a Visit$/);
		// The interior page default, since the sticky action sets no timing.
		expect(container.querySelector(".sticky-cta")).toHaveClass("show");
		expect(container.querySelector(".nav-cta a")).toHaveAttribute("href", testSite.cta.href);
	});

	it("leaves the bar on the header's action when no sticky action is given", () => {
		const pageCTA = { label: "Get a Quote", href: "/quote", stickyLabel: "Quote" };
		const { container } = renderShell({ basePath: "/proto", pageCTA });
		const link = container.querySelector(".sticky-cta a.btn-primary");
		expect(link).toHaveAttribute("href", "/proto/quote");
		expect(link).toHaveTextContent(/^Quote$/);
		expect(container.querySelector(".nav-cta a")).toHaveAttribute("href", "/proto/quote");
	});

	it("bases a page's own action and logo under the base path", () => {
		const { container } = renderShell({
			basePath: "/proto",
			pageCTA: { label: "Order wholesale", href: "/wholesale/order" },
			pageLogo: { alt: "Wholesale", onLight: "/marks/ink.svg", onDark: "/marks/light.svg" },
		});
		expect(container.querySelector(".nav-cta a")).toHaveAttribute("href", "/proto/wholesale/order");
		const marks = [...container.querySelectorAll(".nav-logo img")].map((img) =>
			img.getAttribute("src"),
		);
		expect(marks).toContain("/proto/marks/ink.svg");
		expect(marks).toContain("/proto/marks/light.svg");
	});

	it("wears a page's own logo in the header only, the footer keeping the site's", () => {
		const pageLogo = { alt: "Wholesale", onLight: "/marks/ink.svg", onDark: "/marks/light.svg" };
		const { container } = renderShell({ pageLogo });
		const header = [...container.querySelectorAll(".nav-logo img")].map((img) =>
			img.getAttribute("src"),
		);
		expect(header).toEqual(expect.arrayContaining(["/marks/ink.svg", "/marks/light.svg"]));
		expect(header).not.toContain(testSite.logo.src);
		const footer = [...(container.querySelector("footer")?.querySelectorAll("img") ?? [])].map(
			(img) => img.getAttribute("src"),
		);
		expect(footer).toContain(testSite.logo.src);
		expect(footer).not.toContain("/marks/ink.svg");
		expect(footer).not.toContain("/marks/light.svg");
		// The lockup still links home under the site's name.
		const home = container.querySelector(".nav-logo") as HTMLElement;
		expect(home).toHaveAttribute("href", "/");
	});

	it("leaves the header and the sticky bar on the site's logo and action with neither given", () => {
		const { container } = renderShell();
		const header = [...container.querySelectorAll(".nav-logo img")].map((img) =>
			img.getAttribute("src"),
		);
		expect(header).toContain(testSite.logo.src);
		expect(container.querySelector(".sticky-cta a.btn-primary")).toHaveAttribute(
			"href",
			testSite.cta.href,
		);
	});

	it("carries a group's labelLinks and the site's chevron name to the bar and the menu", () => {
		const site: SiteConfig = {
			...testSite,
			nav: [
				{
					label: "Bread",
					to: "/bread",
					labelLinks: true,
					columns: [{ heading: "Services", links: [{ label: "Rye", href: "/bread/rye" }] }],
				},
				{
					label: "Cakes",
					to: "/cakes",
					columns: [{ heading: "Services", links: [{ label: "Wedding", href: "/cakes/wedding" }] }],
				},
			],
			header: { groupToggleLabel: "Open the {label} list" },
		};
		renderShell({ basePath: "/proto" }, site);
		const bar = within(screen.getByRole("navigation", { name: "Primary" }));
		expect(bar.getByRole("link", { name: "Bread" })).toHaveAttribute("href", "/proto/bread");
		expect(bar.getByRole("button", { name: "Open the Bread list" })).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		// A group left alone keeps its label as the control.
		expect(bar.getByRole("button", { name: "Cakes" })).toBeInTheDocument();
		expect(bar.queryByRole("link", { name: "Cakes" })).toBeNull();
		const menu = within(screen.getByRole("dialog", { hidden: true }));
		expect(menu.getByRole("link", { name: "Bread", hidden: true })).toHaveAttribute(
			"href",
			"/proto/bread",
		);
		expect(
			menu.getByRole("button", { name: "Open the Bread list", hidden: true }),
		).toBeInTheDocument();
	});

	it("names every chevron apart when the site's words have no {label}", () => {
		const group = (label: string) => ({
			label,
			to: `/${label.toLowerCase()}`,
			labelLinks: true,
			columns: [{ heading: label, links: [{ label: "All", href: `/${label.toLowerCase()}/all` }] }],
		});
		const site: SiteConfig = {
			...testSite,
			nav: [group("Bread"), group("Cakes")],
			header: { groupToggleLabel: "Open submenu" },
		};
		renderShell({}, site);
		const bar = within(screen.getByRole("navigation", { name: "Primary" }));
		expect(bar.getByRole("button", { name: "Show Bread menu" })).toBeInTheDocument();
		expect(bar.getByRole("button", { name: "Show Cakes menu" })).toBeInTheDocument();
		expect(bar.queryByRole("button", { name: "Open submenu" })).toBeNull();
	});

	it("names a linked group's chevron Show {label} menu by default", () => {
		const site: SiteConfig = {
			...testSite,
			nav: [
				{
					label: "Bread",
					to: "/bread",
					labelLinks: true,
					columns: [{ heading: "Services", links: [{ label: "Rye", href: "/bread/rye" }] }],
				},
			],
		};
		renderShell({}, site);
		const bar = within(screen.getByRole("navigation", { name: "Primary" }));
		expect(bar.getByRole("button", { name: "Show Bread menu" })).toBeInTheDocument();
	});

	it("renders the sticky CTA bar unless stickyCTA is off", () => {
		const shown = renderShell();
		expect(shown.container.querySelector(".sticky-cta")).not.toBeNull();
		shown.unmount();
	});

	it("shows the bar from the top on an interior page, and waits for a scroll on a hero page", () => {
		const interior = renderShell();
		expect(interior.container.querySelector(".sticky-cta")).toHaveClass("show");
		interior.unmount();

		const hero = renderShell({ heroNav: true });
		expect(hero.container.querySelector(".sticky-cta")).not.toHaveClass("show");
		hero.unmount();

		const hidden = renderShell({ stickyCTA: false });
		expect(hidden.container.querySelector(".sticky-cta")).toBeNull();
	});

	it("swaps the nav and the CTA for the page's stops in presentation mode", () => {
		const { container } = renderShell({ pageNav: [{ id: "one", label: "One" }] });
		const stops = screen.getByRole("navigation", { name: "Page sections" });
		expect(within(stops).getByRole("link", { name: "One" })).toHaveAttribute("href", "#one");
		expect(screen.queryByRole("navigation", { name: "Primary" })).toBeNull();
		expect(container.querySelector(".nav-cta")).toBeNull();
		expect(container.querySelector(".mm-cta")).toBeNull();
		expect(container.querySelector(".mm-contact")).toBeNull();
	});

	it("clears the fixed header in main, except on a hero page whose hero runs under it", () => {
		const page = renderShell({});
		expect(page.container.querySelector("main#main")).toHaveClass("clears-nav");
		page.unmount();

		const hero = renderShell({ heroNav: true });
		expect(hero.container.querySelector("main#main")).not.toHaveClass("clears-nav");
	});

	it("maps heroNav to the transparent header and navOnDark to the dark one", () => {
		const hero = renderShell({ heroNav: true });
		expect(hero.container.querySelector("header.nav")).toHaveClass("is-transparent");
		hero.unmount();

		const dark = renderShell({ navOnDark: true });
		expect(dark.container.querySelector("header.nav")).toHaveClass("is-solid", "nav-dark");
	});

	it("draws the default footer from the config: the rating, the linked address, and the four columns", () => {
		const site: SiteConfig = {
			...testSite,
			mapLinkURL: "https://maps.example/profile",
			footerLinks: [{ label: "Financing", href: "/financing" }],
			socialLinks: [
				{ label: "Instagram", href: "https://instagram.example/test", icon: "instagram" },
			],
			legalLinks: [{ label: "Privacy", href: "/privacy" }],
			footer: { rating: "4.8 on Google", note: "A closing note" },
		};
		renderShell({}, site);

		const footer = screen.getByRole("contentinfo");
		expect(footer.querySelector(".footer-rating")?.textContent).toBe("4.8 on Google");
		expect(within(footer).getByRole("link", { name: "4.8 on Google" })).toHaveAttribute(
			"href",
			"https://maps.example/profile",
		);
		expect(within(footer).getByRole("link", { name: /123 Main St/ })).toHaveAttribute(
			"href",
			"https://maps.example/profile",
		);
		const headings = Array.from(
			footer.querySelectorAll(".footer-column .footer-heading"),
			(h) => h.textContent,
		);
		expect(headings).toEqual(["Company", "Resources", "Social", "Legal"]);
		const social = within(footer).getByRole("navigation", { name: "Social" });
		expect(within(social).getByRole("link", { name: "Instagram" })).toHaveAttribute(
			"target",
			"_blank",
		);
		expect(screen.getByText("A closing note")).toHaveClass("closing-bar-right");
	});

	it("links the rating to the Google profile, the site's own link first", () => {
		const site: SiteConfig = {
			...testSite,
			mapLinkURL: "https://maps.example/profile",
			footer: { rating: "4.8 on Google" },
		};
		const { unmount } = renderShell({}, site);
		expect(screen.getByRole("link", { name: "4.8 on Google" })).toHaveAttribute(
			"href",
			"https://maps.example/profile",
		);
		unmount();

		renderShell(
			{},
			{
				...site,
				footer: {
					rating: "4.8 on Google",
					ratingHref: "https://reviews.example/test",
					ratingLabel: "4.8 on Google, opens the reviews",
				},
			},
		);
		expect(screen.getByRole("link", { name: "4.8 on Google, opens the reviews" })).toHaveAttribute(
			"href",
			"https://reviews.example/test",
		);
	});

	it("leaves the rating plain when there is no profile to link", () => {
		renderShell({}, { ...testSite, mapLinkURL: undefined, footer: { rating: "4.8 on Google" } });
		const footer = screen.getByRole("contentinfo");
		expect(footer.querySelector(".footer-rating")?.textContent).toBe("4.8 on Google");
		expect(within(footer).queryByRole("link", { name: "4.8 on Google" })).toBeNull();
	});

	it("puts the config's hours in the footer by default, on its clock, and keeps them out when told", () => {
		const site: SiteConfig = {
			...testSite,
			clock: "24h",
			hours: [
				{
					label: "Monday to Friday",
					labelShort: "Mon to Fri",
					days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
					opens: "09:00",
					closes: "17:00",
				},
				{ label: "Saturday", labelShort: "Sat", days: [] },
			],
		};
		const { unmount } = renderShell({}, site);
		const column = screen.getByRole("heading", { name: "Hours" }).parentElement as HTMLElement;
		expect(
			within(column)
				.getAllByRole("term")
				.map((term) => term.textContent),
		).toEqual(["Mon to Fri", "Sat"]);
		expect(
			within(column)
				.getAllByRole("definition")
				.map((d) => d.textContent),
		).toEqual(["09:00 to 17:00", "Closed"]);
		unmount();

		renderShell({}, { ...site, footer: { showHours: false } });
		expect(screen.queryByRole("heading", { name: "Hours" })).toBeNull();
	});

	it("prints the footer's hours as 8:00 am to 5:00 pm by default, inside the brand column, and on the 24 hour clock when asked", () => {
		const hours = [
			{
				label: "Monday to Friday",
				labelShort: "Mon to Fri",
				days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
				opens: "08:00",
				closes: "17:00",
			},
		];
		const ranges = () =>
			within(screen.getByRole("heading", { name: "Hours" }).parentElement as HTMLElement)
				.getAllByRole("definition")
				.map((d) => d.textContent);
		const { unmount } = renderShell({}, { ...testSite, hours });
		expect(ranges()).toEqual(["8:00\u00a0am to 5:00\u00a0pm"]);
		const footer = screen.getByRole("contentinfo");
		// Inside the brand column: the address's block holds the hours' heading.
		const nap = footer.querySelector("address") as HTMLElement;
		expect(nap.parentElement).toContainElement(screen.getByRole("heading", { name: "Hours" }));
		unmount();

		const twentyFour = renderShell({}, { ...testSite, hours, clock: "24h" });
		expect(ranges()).toEqual(["08:00 to 17:00"]);
		twentyFour.unmount();
	});

	it("leaves out the columns the config has nothing for, and the address when told to", () => {
		const site: SiteConfig = { ...testSite, footer: { showAddress: false } };
		renderShell({}, site);

		const footer = screen.getByRole("contentinfo");
		const headings = Array.from(
			footer.querySelectorAll(".footer-column .footer-heading"),
			(h) => h.textContent,
		);
		expect(headings).toEqual(["Company"]);
		expect(footer.querySelector("address.nap")?.textContent).not.toContain("123 Main St");
		expect(footer.querySelector(`a[href="mailto:${testSite.email}"]`)?.textContent).toBe(
			testSite.email,
		);
	});

	it("takes the columns a site names outright in place of the derived four", () => {
		const site: SiteConfig = {
			...testSite,
			legalLinks: [{ label: "Privacy", href: "/privacy" }],
			footer: { columns: [{ heading: "Guides", links: [{ label: "Hail", href: "/hail" }] }] },
		};
		renderShell({}, site);

		const footer = screen.getByRole("contentinfo");
		const headings = Array.from(
			footer.querySelectorAll(".footer-column .footer-heading"),
			(h) => h.textContent,
		);
		expect(headings).toEqual(["Guides"]);
	});

	it("wears the .atelic-ui scope", () => {
		const { container } = renderShell();
		expect(container.firstElementChild).toHaveClass("atelic-ui");
	});

	it("takes the header links from nav when given, over site.nav", () => {
		renderShell({ nav: [{ label: "Menu", to: "/menu" }] });
		const primary = screen.getByRole("navigation", { name: "Primary" });
		expect(within(primary).getByRole("link", { name: "Menu" })).toHaveAttribute("href", "/menu");
		expect(within(primary).queryByRole("link", { name: "About" })).toBeNull();
	});

	it("puts the base path on every chrome link and hands it to the page inside", () => {
		const { container } = render(
			<SiteShell site={{ ...testSite, basePath: "/proto" }} currentPath="/proto/about">
				<Button href="/contact">Contact</Button>
			</SiteShell>,
		);
		const header = screen.getByRole("banner");
		expect(within(header).getByRole("link", { name: "Test Practice home" })).toHaveAttribute(
			"href",
			"/proto/",
		);
		const primary = screen.getByRole("navigation", { name: "Primary" });
		const about = within(primary).getByRole("link", { name: "About" });
		expect(about).toHaveAttribute("href", "/proto/about");
		expect(about).toHaveAttribute("aria-current", "page");
		expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/proto/contact");
		// An external CTA is left as written.
		expect(container.querySelector(".nav-cta a")).toHaveAttribute("href", testSite.cta.href);
	});

	describe("the watermark", () => {
		const reader = "reader@example.com";
		beforeEach(() => {
			// biome-ignore lint/suspicious/noDocumentCookie: the watermark reads document.cookie, so the test writes it the same way
			document.cookie = `gate_email=${encodeURIComponent(reader)}; path=/`;
		});
		afterEach(() => {
			// biome-ignore lint/suspicious/noDocumentCookie: clearing the cookie the test set
			document.cookie = "gate_email=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
		});
		const gate = { headline: "Private preview", lead: "Sign in to see it." };

		it("draws no watermark by default, even for a signed in reader (9.6.0)", async () => {
			const { container } = renderShell({}, { ...testSite, gate });
			// A moment past the effect where the watermark would read its cookie.
			await new Promise((resolve) => setTimeout(resolve, 20));
			expect(container.querySelector(".gate-wm")).toBeNull();
			expect(screen.queryByText(reader)).toBeNull();
		});

		it("draws no watermark with no gate block at all", async () => {
			const { container } = renderShell();
			await new Promise((resolve) => setTimeout(resolve, 20));
			expect(container.querySelector(".gate-wm")).toBeNull();
		});

		it("draws the signed in reader's pill when gate.watermark is on", async () => {
			const { container } = renderShell({}, { ...testSite, gate: { ...gate, watermark: true } });
			await waitFor(() => expect(screen.getByText(reader)).toBeInTheDocument());
			// Inside the shell's own root, where its styles are scoped.
			expect(container.querySelector(".atelic-ui > .gate-wm")).not.toBeNull();
		});
	});

	it("marks the current path whether or not the router reports the base, and basePath wins", () => {
		render(
			<SiteShell site={testSite} basePath="/proto" currentPath="/about">
				<p>Page body</p>
			</SiteShell>,
		);
		const primary = screen.getByRole("navigation", { name: "Primary" });
		expect(within(primary).getByRole("link", { name: "About" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		expect(within(primary).getByRole("link", { name: "About" })).toHaveAttribute(
			"href",
			"/proto/about",
		);
	});
});
