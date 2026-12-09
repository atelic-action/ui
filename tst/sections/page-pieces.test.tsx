import { render, screen, within } from "@testing-library/react";
import {
	CalloutPanel,
	CTASection,
	Hero,
	LinkColumns,
	ProofStrip,
	ReviewCarousel,
} from "../../src/sections";

describe("LinkColumns", () => {
	it("sets a link's figure beside its label, and leaves a link without one bare", () => {
		render(
			<LinkColumns
				columns={[
					{
						heading: "North",
						href: "/areas/north",
						links: [
							{ label: "Northtown", href: "/areas/northtown", count: "1,204 jobs" },
							{ label: "Ridge", href: "/areas/ridge" },
						],
					},
				]}
			/>,
		);
		const northtown = screen.getByRole("link", { name: /Northtown/ });
		expect(northtown.querySelector(".lc-count")).toHaveTextContent("1,204 jobs");
		expect(screen.getByRole("link", { name: "Ridge" }).querySelector(".lc-count")).toBeNull();
		expect(screen.getByRole("heading", { name: "North" }).querySelector("a")).toHaveAttribute(
			"href",
			"/areas/north",
		);
	});

	it("holds two links to one page in a column, each its own row", () => {
		const errors = vi.spyOn(console, "error").mockImplementation(() => {});
		const column = (labels: string[]) => [
			{ heading: "North", links: labels.map((label) => ({ label, href: "/areas/north" })) },
		];
		const { rerender } = render(<LinkColumns columns={column(["Northtown", "The north end"])} />);
		expect(screen.getAllByRole("link")).toHaveLength(2);
		rerender(<LinkColumns columns={column(["The north end"])} />);
		expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["The north end"]);
		expect(errors).not.toHaveBeenCalled();
		errors.mockRestore();
	});
});

describe("CalloutPanel", () => {
	it("gives every item a title and a subtitle line, so the rows share both lines", () => {
		const { container } = render(
			<CalloutPanel
				items={[{ title: "Since 2009", subtitle: "Two offices" }, { title: "A longer title" }]}
			/>,
		);
		const items = container.querySelectorAll(".callout-panel li");
		expect(items).toHaveLength(2);
		// The subtitle cell renders even when empty, holding the subgrid's second row.
		expect(items[1]?.querySelector(".callout-panel-sub")).not.toBeNull();
		expect(container.querySelector(".callout-panel")).toHaveClass("on-primary");
	});
});

describe("ProofStrip", () => {
	it("lists each fact as its figure over its label, on the surface asked for", () => {
		const { container } = render(
			<ProofStrip
				ariaLabel="Why people choose us"
				surface="alt"
				items={[
					{ value: "4.9", label: "312 reviews" },
					{ value: "Since 2009", label: "Family owned" },
				]}
			/>,
		);
		const list = screen.getByRole("list", { name: "Why people choose us" });
		expect(within(list).getAllByRole("listitem")).toHaveLength(2);
		expect(container.querySelector(".proof-strip")).toHaveClass("surface-alt");
	});

	it("makes a fact with an href one link, its value and label together, and leaves the rest plain", () => {
		const { container } = render(
			<ProofStrip
				items={[
					{ value: "4.9", label: "312 reviews", href: "https://example.com/reviews" },
					{ value: "Since 2009", label: "Family owned" },
				]}
			/>,
		);
		const link = screen.getByRole("link", { name: /312 reviews/ });
		expect(link).toHaveClass("proof-fact-link");
		// A comma said between the parts, never seen; the browser's name is checked in the story.
		expect(link).toHaveTextContent("4.9, 312 reviews");
		expect(link.querySelector(".visually-hidden")).toHaveTextContent(",");
		expect(link).toHaveAttribute("href", "https://example.com/reviews");
		expect(link).not.toHaveAttribute("target");
		expect(screen.getAllByRole("link")).toHaveLength(1);
		const plain = container.querySelectorAll(".proof-fact")[1];
		expect(plain?.innerHTML).toBe(
			'<strong class="proof-strip-value">Since 2009</strong><span class="proof-strip-label">Family owned</span>',
		);
	});

	it("opens a linked fact in a new tab only when asked, and never a protocol link", () => {
		render(
			<ProofStrip
				items={[
					{ value: "4.9", label: "312 reviews", href: "https://example.com/reviews", newTab: true },
					{ value: "Call", label: "Any day", href: "tel:+15555550100", newTab: true },
				]}
			/>,
		);
		const away = screen.getByRole("link", { name: /312 reviews/ });
		expect(away).toHaveAttribute("target", "_blank");
		expect(away).toHaveAttribute("rel", "noopener");
		expect(screen.getByRole("link", { name: /Any day/ })).not.toHaveAttribute("target");
	});
});

describe("Hero split layout", () => {
	it("sets the copy on the primary field beside the photo, with no scroll cue", () => {
		const { container } = render(
			<Hero
				layout="split"
				title="A headline"
				image={{ src: "/hero.jpg", alt: "A finished job" }}
				primaryCTA={{ label: "Get a quote", href: "/quote" }}
				scrollTarget="#next"
			/>,
		);
		expect(container.querySelector(".hero")).toHaveClass("is-split");
		expect(container.querySelector(".hero-split-copy")).toHaveClass("on-primary");
		expect(container.querySelector(".hero-split-media img")).toHaveAttribute(
			"alt",
			"A finished job",
		);
		expect(container.querySelector(".hero-scroll")).toBeNull();
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A headline");
	});

	it("keeps the overlay layout by default", () => {
		const { container } = render(<Hero title="A headline" />);
		expect(container.querySelector(".hero")).not.toHaveClass("is-split");
		expect(container.querySelector(".hero-media-fallback")).not.toBeNull();
	});
});

describe("Section surfaces", () => {
	it("takes the same surface prop on the review carousel as on the closer", () => {
		const { container } = render(
			<>
				<ReviewCarousel score="4.9" items={[{ quote: "Good work.", by: "A. N." }]} surface="alt" />
				<CTASection
					site={{ cta: { label: "Book", href: "/book" } }}
					title="Close"
					surface="default"
				/>
			</>,
		);
		expect(container.querySelector(".review-carousel")).toHaveClass("surface-alt");
		expect(container.querySelector(".final-cta")).not.toHaveClass("surface-alt");
	});
});

describe("CTASection", () => {
	const site = { cta: { label: "Book", href: "/book" } };

	it("opens an outside primary in a new tab with rel noopener, in place of the site's action", () => {
		render(
			<CTASection
				site={site}
				title="Refer a friend"
				primary={{ label: "Share your story", href: "https://refer.example.com/", newTab: true }}
			/>,
		);
		const link = screen.getByRole("link", { name: /Share your story/ });
		expect(link).toHaveAttribute("href", "https://refer.example.com/");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveAttribute("rel", "noopener");
		expect(screen.queryByRole("link", { name: /Book/ })).toBeNull();
	});

	it("draws the footnote after the actions, inside the band", () => {
		const { container } = render(
			<CTASection site={site} title="Refer a friend" footnote="Valid for any finished job." />,
		);
		const note = screen.getByText("Valid for any finished job.");
		const link = screen.getByRole("link", { name: /Book/ });
		expect(link.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(container.querySelector("section")).toContainElement(note);
	});

	it("renders exactly as before with no footnote", () => {
		const { container } = render(<CTASection site={site} title="Close" />);
		const wrap = container.querySelector(".wrap");
		expect(wrap?.lastElementChild).toHaveClass("cta-row");
		expect(container.querySelector(".cta-footnote")).toBeNull();
	});

	// The markup 10.13.0 rendered, held byte for byte with neither image nor align.
	it("renders the 10.13.0 markup with neither an image nor an alignment", () => {
		const { container } = render(
			<CTASection
				site={site}
				eyebrow="Eb"
				title="Close"
				lead="Lead"
				secondary={{ label: "Two", href: "https://x.example.com", newTab: true }}
				footnote="Small"
				surface="default"
			/>,
		);
		expect(container.innerHTML).toBe(
			'<section class="section final-cta"><div class="wrap center"><p class="eyebrow center">Eb</p><h2>Close</h2><p class="lead cta-lead">Lead</p><div class="cta-row center"><a href="/book" class="btn btn-primary btn-lg">Book<span class="arrow" aria-hidden="true">→</span></a><a href="https://x.example.com" class="btn btn-ghost btn-lg" target="_blank" rel="noopener">Two</a></div><p class="muted cta-footnote">Small</p></div></section>',
		);
	});

	const promo = {
		src: "/images/promo.png",
		alt: "Refer a friend for a gift card",
		width: 1920,
		height: 1372,
	};

	it("sets the words beside a picture, left aligned, the words first", () => {
		const { container } = render(
			<CTASection site={site} eyebrow="Eb" title="Refer a friend" image={promo} />,
		);
		const section = container.querySelector("section");
		expect(section).toHaveClass("final-cta", "is-start", "has-media");
		expect(section).not.toHaveClass("flip");
		const split = section?.querySelector(".wrap.final-cta-split");
		expect(split?.children).toHaveLength(2);
		const [copy, media] = Array.from(split?.children ?? []);
		expect(copy).toHaveClass("final-cta-copy");
		expect(copy).not.toHaveClass("center");
		expect(copy.querySelector(".eyebrow")).not.toHaveClass("center");
		expect(copy.querySelector(".cta-row")).not.toHaveClass("center");
		expect(media).toHaveClass("final-cta-media");
		const picture = screen.getByRole("img", { name: promo.alt });
		expect(media).toContainElement(picture);
		expect(picture).toHaveAttribute("width", "1920");
		expect(picture).toHaveAttribute("height", "1372");
		expect(picture).toHaveAttribute("loading", "lazy");
		expect(picture.parentElement).toHaveStyle({ aspectRatio: "1920 / 1372" });
	});

	it("defaults the alignment to center without a picture and start with one, either overridable", () => {
		const centered = render(<CTASection site={site} title="A" />);
		expect(centered.container.querySelector("section")).not.toHaveClass("is-start");
		expect(centered.container.querySelector(".wrap")).toHaveClass("center");
		centered.unmount();

		const start = render(<CTASection site={site} eyebrow="Eb" title="B" align="start" />);
		expect(start.container.querySelector("section")).toHaveClass("is-start");
		expect(start.container.querySelector("section")).not.toHaveClass("has-media");
		expect(start.container.querySelector(".wrap")).not.toHaveClass("center");
		expect(start.container.querySelector(".eyebrow")).not.toHaveClass("center");
		expect(start.container.querySelector(".cta-row")).not.toHaveClass("center");
		start.unmount();

		const pictured = render(<CTASection site={site} title="C" image={promo} align="center" />);
		expect(pictured.container.querySelector("section")).not.toHaveClass("is-start");
		expect(pictured.container.querySelector(".final-cta-copy")).toHaveClass("center");
		expect(pictured.container.querySelector(".cta-row")).toHaveClass("center");
	});

	it("makes the picture a link named by its alt when given an href", () => {
		render(
			<CTASection
				site={site}
				title="Refer a friend"
				image={{ ...promo, href: "https://refer.example.com/", newTab: true }}
			/>,
		);
		const link = screen.getByRole("link", { name: promo.alt });
		expect(link).toHaveAttribute("href", "https://refer.example.com/");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveAttribute("rel", "noopener");
		expect(link).toContainElement(screen.getByRole("img", { name: promo.alt }));
	});

	it("draws a plain picture, no link, without an href", () => {
		render(<CTASection site={site} title="Refer a friend" image={promo} flip />);
		expect(screen.getByRole("img", { name: promo.alt }).closest("a")).toBeNull();
		expect(screen.queryByRole("link", { name: promo.alt })).toBeNull();
		expect(document.querySelector("section")).toHaveClass("flip");
	});

	it("holds the picture's place with its shot brief until it exists", () => {
		const { container } = render(
			<CTASection site={site} title="Refer a friend" placeholder="Referral card" />,
		);
		expect(container.querySelector("section")).toHaveClass("has-media", "is-start");
		const brief = screen.getByText("Referral card");
		expect(brief).toHaveClass("ph");
		expect(brief).toHaveStyle({ aspectRatio: "4 / 3" });
	});
});
