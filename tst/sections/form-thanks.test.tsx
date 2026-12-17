import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { FormThanks as Exported } from "../../src/sections";
import { ContactForm, type ContactFormThanks } from "../../src/sections/ContactForm";
import { FormThanks, type FormThanksProps } from "../../src/sections/FormThanks";

const BASE: FormThanksProps = {
	titleRef: createRef<HTMLDivElement>(),
	headingLevel: 2,
	title: "Thanks, your note is on its way.",
	rows: [],
	summaryHeading: "What you sent",
	again: "Send another message",
	onAgain: () => {},
	markLabel: "Sent",
};

const draw = (props: Partial<FormThanksProps> = {}) =>
	render(<FormThanks {...BASE} {...props} />).container;

const nSteps = (count: number) =>
	Array.from({ length: count }, (_, at) => `Step ${at + 1} of what happens next.`);

describe("FormThanks: as the package exports it", () => {
	it("draws from the sections entry with a title alone, at its defaults", () => {
		const { container } = render(<Exported title="Thank you" />);
		expect(screen.getByRole("heading", { name: "Thank you", level: 2 })).toBeInTheDocument();
		expect(screen.getByRole("img", { name: "Sent" })).toBeInTheDocument();
		expect(container.querySelector("details")).toBeNull();
		expect(container.querySelector(".form-thanks-actions")).toBeNull();
	});

	it("names the fold What you sent by default", () => {
		render(<Exported title="Thank you" rows={[{ label: "Topic", value: "A cake" }]} />);
		expect(screen.getByText("What you sent")).toBeInTheDocument();
	});

	it("draws no again control without onAgain, since it would do nothing", () => {
		const { container } = render(<Exported title="Thank you" again="Send another message" />);
		expect(screen.queryByRole("button")).toBeNull();
		expect(container.querySelector(".form-thanks-actions")).toBeNull();
	});
});

describe("FormThanks: the band", () => {
	it("holds the lead in .form-thanks-lead, the class a site's test reads it by", () => {
		const container = draw({ lead: "I read every message myself." });
		expect(container.querySelector(".form-thanks-lead")).toHaveTextContent(
			"I read every message myself.",
		);
	});
});

describe("FormThanks: the steps", () => {
	it("draws no heading and no list with no steps", () => {
		draw({ steps: [], stepsHeading: "What Happens Next" });
		expect(screen.queryByRole("heading", { name: "What Happens Next" })).toBeNull();
		expect(screen.queryByRole("list")).toBeNull();
	});

	it.each([1, 4, 9, 12])("draws %i steps, numbered in order, under their heading", (count) => {
		draw({ steps: nSteps(count), stepsHeading: "What Happens Next" });
		expect(screen.getByRole("heading", { name: "What Happens Next", level: 3 })).toBeVisible();
		const items = within(screen.getByRole("list")).getAllByRole("listitem");
		expect(items).toHaveLength(count);
		expect(items.at(-1)).toHaveTextContent(`${count}Step ${count} of what happens next.`);
	});

	it("draws the list alone when no heading is given", () => {
		draw({ steps: nSteps(2) });
		expect(screen.getAllByRole("heading")).toHaveLength(1);
		expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
	});
});

describe("FormThanks: the buttons", () => {
	it("draws no row at all with no actions and no again", () => {
		const container = draw({ again: undefined });
		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.queryByRole("link")).toBeNull();
		expect(container.querySelector(".form-thanks-actions")).toBeNull();
	});

	it("draws the actions in order, the first primary and the rest secondary", () => {
		draw({
			actions: [
				{ label: "See how it works", href: "/how-it-works" },
				{ label: "Read the writing", href: "/writing" },
				{ label: "The person", href: "/person" },
			],
		});
		const links = screen.getAllByRole("link");
		// The arrow is hidden from the name, so the names are the labels.
		expect(links.map((link) => link.textContent?.replace("\u2192", ""))).toEqual([
			"See how it works",
			"Read the writing",
			"The person",
		]);
		expect(links[0]).toHaveClass("btn-primary");
		expect(links[1]).toHaveClass("btn-ghost");
		expect(links[2]).toHaveClass("btn-ghost");
		// Send another comes last, after the links.
		expect(screen.getByRole("button", { name: "Send another message" })).toHaveClass("btn-ghost");
	});

	it("takes each action's own look over the default", () => {
		draw({
			actions: [
				{ label: "Call", href: "/call", variant: "secondary" },
				{ label: "Book", href: "/book", variant: "primary" },
			],
		});
		expect(screen.getByRole("link", { name: "Call" })).toHaveClass("btn-ghost");
		expect(screen.getByRole("link", { name: /Book/ })).toHaveClass("btn-primary");
	});

	it("brings the form back from again", () => {
		const onAgain = vi.fn();
		draw({ onAgain });
		fireEvent.click(screen.getByRole("button", { name: "Send another message" }));
		expect(onAgain).toHaveBeenCalledOnce();
	});
});

describe("FormThanks: what was sent", () => {
	it("draws no fold with no rows", () => {
		const container = draw();
		expect(container.querySelector("details")).toBeNull();
		expect(screen.queryByText("What you sent")).toBeNull();
	});

	it("folds the rows away, closed until opened", () => {
		const container = draw({ rows: [{ label: "Topic", value: "Getting found" }] });
		const fold = container.querySelector("details");
		expect(fold).not.toBeNull();
		expect(fold).not.toHaveAttribute("open");
		expect(within(fold as HTMLElement).getByText("What you sent")).toBeInTheDocument();
		expect(within(fold as HTMLElement).getByText("Getting found")).toBeInTheDocument();
	});
});

describe("ContactForm's thanks: again and actions", () => {
	afterEach(() => vi.unstubAllGlobals());

	const sendWith = async (thanks: ContactFormThanks) => {
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
		const { container } = render(
			<ContactForm
				endpoint="/api/contact"
				successMessage="Thank you."
				thanks={thanks}
				onLead={() => {}}
			/>,
		);
		fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Robin Ash" } });
		fireEvent.change(screen.getByLabelText("Email"), { target: { value: "robin@example.com" } });
		fireEvent.change(screen.getByLabelText("Message"), { target: { value: "A round cake" } });
		fireEvent.click(screen.getByRole("button", { name: /Send Message/ }));
		await screen.findByRole("heading", { name: "Sent" });
		return container;
	};

	it("draws Send another message by default", async () => {
		await sendWith({ title: "Sent" });
		expect(screen.getByRole("button", { name: "Send another message" })).toBeInTheDocument();
	});

	it.each([false, ""] as const)(
		"draws no again for %j, and no row with no actions",
		async (again) => {
			const container = await sendWith({ title: "Sent", again });
			expect(screen.queryByRole("button")).toBeNull();
			expect(container.querySelector(".form-thanks-actions")).toBeNull();
		},
	);

	it("draws the site's actions, and names the check by markLabel", async () => {
		await sendWith({
			title: "Sent",
			again: false,
			markLabel: "Delivered",
			actions: [{ label: "See how it works", href: "/how-it-works" }],
		});
		expect(screen.getByRole("link", { name: /See how it works/ })).toHaveAttribute(
			"href",
			"/how-it-works",
		);
		expect(screen.getByRole("img", { name: "Delivered" })).toBeInTheDocument();
	});
});
