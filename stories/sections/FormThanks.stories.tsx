import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";
import { FormThanks } from "../../src/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

const onAgain = fn();

/**
 * Thanks a visitor in a form's place once it is sent, with what they sent
 * folded away, the steps that follow, and the buttons on; `ContactForm` and
 * `ScheduleRequestForm` draw it. A band in the good tone carries a check, the
 * heading, and the lead; what was sent folds under it, closed until opened;
 * then any number of numbered steps; then a row of buttons that stacks full
 * width on a phone. A part left empty draws nothing.
 */
const meta = {
	title: "Sections/FormThanks",
	component: FormThanks,
	args: {
		title: "Thank you",
		lead: "We answer within a day, from seven to three.",
		rows: [
			{ label: "Topic", value: "A cake" },
			{ label: "Reply to", value: <a href="mailto:robin@example.com">robin@example.com</a> },
		],
		stepsHeading: "What happens next",
		steps: ["We read your note.", "We write back within a day."],
		actions: [{ label: "See the menu", href: "/menu" }],
		again: "Send another message",
		onAgain,
	},
	beforeEach: () => {
		onAgain.mockClear();
	},
	decorators: [
		(Story) => (
			<section className="section">
				<div className="wrap" style={{ maxWidth: 560 }}>
					<h2>Send us a note</h2>
					<Story />
				</div>
			</section>
		),
	],
	globals: pin("desktop"),
} satisfies Meta<typeof FormThanks>;

export default meta;
type Story = StoryObj<typeof meta>;

type Canvas = Parameters<NonNullable<Story["play"]>>[0]["canvas"];

/** The buttons under the thanks, in the order drawn. */
const buttonRow = (canvas: Canvas) =>
	Array.from(
		canvas
			.getByRole("heading", { name: "Thank you" })
			.closest(".form-thanks")
			?.querySelectorAll(".form-thanks-actions > *") ?? [],
	) as HTMLElement[];

/** A button's words, without the primary's arrow. */
const words = (button: HTMLElement) => button.textContent?.replace("→", "").trim();

/** Every part: the band, the closed fold, the steps, an action, and Send another. */
export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		const title = canvas.getByRole("heading", { name: "Thank you", level: 2 });
		await expect(title).toHaveAttribute("tabindex", "-1");
		await expect(canvas.getByRole("img", { name: "Sent" })).toBeVisible();
		await expect(canvas.getByText("We answer within a day, from seven to three.")).toBeVisible();
		await expect(canvas.getByText("A cake")).not.toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "What happens next", level: 3 }),
		).toBeVisible();
		await expect(buttonRow(canvas).map(words)).toEqual(["See the menu", "Send another message"]);
		await userEvent.click(canvas.getByRole("button", { name: "Send another message" }));
		await expect(onAgain).toHaveBeenCalledOnce();
	},
};

/** The band alone: no rows, no steps, no actions, and no again. */
export const BandAlone: Story = {
	args: { lead: undefined, rows: [], steps: [], actions: [], again: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { name: "Thank you" })).toBeVisible();
		await expect(canvas.queryByRole("group")).toBeNull();
		await expect(canvas.queryByRole("list")).toBeNull();
		await expect(canvas.queryByRole("button")).toBeNull();
		await expect(canvas.queryByRole("link")).toBeNull();
	},
};

/**
 * What was sent folds under the band, closed: the fold is a native details
 * element, so its label is a control a keyboard reaches and a screen reader
 * hears as collapsed or expanded.
 */
export const FoldOpens: Story = {
	play: async ({ canvas, userEvent, step }) => {
		const fold = canvas.getByText("What you sent").closest("details") as HTMLDetailsElement;
		const label = fold.querySelector("summary") as HTMLElement;
		await step("closed at first, the rows out of sight", async () => {
			await expect(fold.open).toBe(false);
			await expect(canvas.getByText("A cake")).not.toBeVisible();
		});
		await step("the keyboard reaches the label, which opens it", async () => {
			canvas.getByRole("heading", { name: "Thank you" }).focus();
			await userEvent.tab();
			await expect(label).toHaveFocus();
			await userEvent.click(label);
			await waitFor(() => expect(fold.open).toBe(true));
			await expect(canvas.getByText("A cake")).toBeVisible();
			await expect(canvas.getByRole("link", { name: "robin@example.com" })).toBeVisible();
		});
		await step("and closes it again", async () => {
			await userEvent.click(label);
			await waitFor(() => expect(fold.open).toBe(false));
		});
	},
};

/** The fold and the check take their own words. */
export const OwnWords: Story = {
	args: { summaryHeading: "Your request", markLabel: "Received", headingLevel: 3 },
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { name: "Thank you", level: 3 })).toBeVisible();
		await expect(canvas.getByText("Your request")).toBeVisible();
		await expect(canvas.getByRole("img", { name: "Received" })).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "What happens next", level: 4 }),
		).toBeVisible();
	},
};

const stepWords = (count: number) =>
	Array.from({ length: count }, (_, at) =>
		at % 3 === 2
			? `Step ${at + 1}: a longer step, so a line wraps under its own words and never under its number.`
			: `Step ${at + 1} of what happens next.`,
	);

/** Each step's number and the start of its words, as drawn. */
const stepBoxes = (canvas: Canvas) =>
	within(canvas.getByRole("list"))
		.getAllByRole("listitem")
		.map((item) => ({
			number: (item.firstElementChild as HTMLElement).getBoundingClientRect(),
			words: (item.lastElementChild as HTMLElement).getBoundingClientRect(),
		}));

/** Every step's words start on one line, whatever its number's digits. */
async function expectStepsAligned(canvas: Canvas, count: number) {
	const boxes = stepBoxes(canvas);
	await expect(boxes).toHaveLength(count);
	const left = Math.round(boxes[0]?.words.left ?? 0);
	for (const box of boxes) {
		await expect(Math.round(box.words.left)).toBe(left);
		// A circle wide enough for its digits: as wide as it is tall.
		await expect(Math.round(box.number.width)).toBe(Math.round(box.number.height));
	}
}

/** No steps: an empty list draws neither the steps' heading nor a list. */
export const WithoutSteps: Story = {
	args: { steps: [] },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("heading", { name: "What happens next" })).toBeNull();
		await expect(canvas.queryByRole("list")).toBeNull();
	},
};

/** One step, numbered, under its heading. */
export const OneStep: Story = {
	args: { steps: stepWords(1) },
	play: async ({ canvas }) => {
		await expectStepsAligned(canvas, 1);
		await expect(within(canvas.getByRole("list")).getByText("1")).toBeVisible();
	},
};

/** Four steps, one of them long enough to wrap under its own words. */
export const FourSteps: Story = {
	args: { steps: stepWords(4) },
	play: async ({ canvas }) => {
		await expectStepsAligned(canvas, 4);
	},
};

/** Nine steps, in order. */
export const NineSteps: Story = {
	args: { steps: stepWords(9) },
	play: async ({ canvas }) => {
		await expectStepsAligned(canvas, 9);
	},
};

/** Twelve steps: a two digit number keeps its circle, and the words keep their line. */
export const TwelveSteps: Story = {
	args: { steps: stepWords(12) },
	play: async ({ canvas }) => {
		await expectStepsAligned(canvas, 12);
		const last = within(canvas.getByRole("list")).getAllByRole("listitem").at(-1) as HTMLElement;
		const number = last.firstElementChild as HTMLElement;
		await expect(number).toHaveTextContent("12");
		await expect(number.scrollWidth).toBeLessThanOrEqual(number.clientWidth);
	},
};

/** Twelve steps on a phone: the words wrap beside their numbers, never sideways. */
export const TwelveStepsPhone: Story = {
	args: { steps: stepWords(12) },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		await expectStepsAligned(canvas, 12);
		await expectNoSidewaysScroll();
	},
};

/** The steps with no heading over them: the list alone. */
export const StepsWithoutHeading: Story = {
	args: { stepsHeading: undefined, steps: stepWords(2) },
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("heading")).toHaveLength(2);
		await expect(within(canvas.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
	},
};

const threeActions = [
	{ label: "See the menu", href: "/menu" },
	{ label: "Read the story", href: "/story" },
	{ label: "Find the shop", href: "/visit" },
];

/** No actions and no again: no row of buttons at all. */
export const NoButtons: Story = {
	args: { rows: [], actions: [], again: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("button")).toBeNull();
		await expect(canvas.queryByRole("link")).toBeNull();
		await expect(buttonRow(canvas)).toHaveLength(0);
	},
};

/** No actions, with Send another alone. */
export const SendAnotherOnly: Story = {
	args: { actions: [] },
	play: async ({ canvas, userEvent }) => {
		await expect(buttonRow(canvas).map(words)).toEqual(["Send another message"]);
		await userEvent.click(canvas.getByRole("button", { name: "Send another message" }));
		await expect(onAgain).toHaveBeenCalledOnce();
	},
};

/** Again without `onAgain` draws no control, since it would do nothing. */
export const AgainWithoutHandler: Story = {
	args: { actions: [], onAgain: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("button", { name: "Send another message" })).toBeNull();
		await expect(buttonRow(canvas)).toHaveLength(0);
	},
};

/** One action and no again: a lone primary with its arrow. */
export const OneActionAlone: Story = {
	args: { actions: threeActions.slice(0, 1), again: undefined },
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		await expect(row).toHaveLength(1);
		await expect(row[0]).toHaveClass("btn-primary");
		await expect(row[0]).toHaveAttribute("href", "/menu");
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** One action, primary, beside Send another, on one line. */
export const OneAction: Story = {
	args: { actions: threeActions.slice(0, 1) },
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		await expect(row).toHaveLength(2);
		await expect(row[0]).toHaveClass("btn-primary");
		await expect(row[1]).toHaveClass("btn-ghost");
		await expect(Math.round(row[0]?.getBoundingClientRect().top ?? 0)).toBe(
			Math.round(row[1]?.getBoundingClientRect().top ?? 1),
		);
	},
};

/** Two actions and no again: the first primary, the second secondary. */
export const TwoActions: Story = {
	args: { actions: threeActions.slice(0, 2), again: undefined },
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		await expect(row.map((button) => button.getAttribute("href"))).toEqual(["/menu", "/story"]);
		await expect(row[1]).toHaveClass("btn-ghost");
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** Two actions and Send another: the primary, the secondary, then Send another. */
export const TwoActionsAndAnother: Story = {
	args: { actions: threeActions.slice(0, 2) },
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		await expect(row.map(words)).toEqual([
			"See the menu",
			"Read the story",
			"Send another message",
		]);
		await expect(row.map((button) => button.classList.contains("btn-primary"))).toEqual([
			true,
			false,
			false,
		]);
	},
};

/** Three actions and no again: the three alone, in order. */
export const ThreeActionsAlone: Story = {
	args: { actions: threeActions, again: undefined },
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		await expect(row.map((button) => button.getAttribute("href"))).toEqual([
			"/menu",
			"/story",
			"/visit",
		]);
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** Three actions and Send another, the second set primary by its own look. */
export const ThreeActions: Story = {
	args: {
		actions: [
			threeActions[0] as (typeof threeActions)[number],
			{ ...(threeActions[1] as (typeof threeActions)[number]), variant: "primary" },
			threeActions[2] as (typeof threeActions)[number],
		],
	},
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		await expect(row).toHaveLength(4);
		await expect(row.map((button) => button.classList.contains("btn-primary"))).toEqual([
			true,
			true,
			false,
			false,
		]);
		await expect(row[3]).toHaveAccessibleName("Send another message");
	},
};

/** Three actions and Send another on a phone: each a full width line, in order. */
export const ThreeActionsPhone: Story = {
	args: { actions: threeActions },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const row = buttonRow(canvas);
		const rowBox = ((row[0] as HTMLElement).parentElement as HTMLElement).getBoundingClientRect();
		let above = 0;
		for (const button of row) {
			const box = button.getBoundingClientRect();
			await expect(Math.round(box.width)).toBe(Math.round(rowBox.width));
			await expect(box.top).toBeGreaterThanOrEqual(above);
			above = box.bottom;
		}
		await expectNoSidewaysScroll();
	},
};
