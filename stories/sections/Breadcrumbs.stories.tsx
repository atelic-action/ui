import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BasePathProvider } from "../../src/routing";
import { Breadcrumbs } from "../../src/sections";
import { unbroken } from "../fixtures/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

const trail = [
	{ label: "Home", href: "/" },
	{ label: "Menu", href: "/menu" },
	{ label: "Bread", href: "/menu/bread" },
	{ label: "Country sourdough", href: "/menu/bread/sourdough" },
];

/**
 * Shows where a page sits under the site, as a trail of links back up to
 * the home page, in a full width band under the header. Each step before the
 * last is a link; the last is the current page, in the ink and never a link;
 * a slash the sheet draws sits between the steps.
 */
const meta = {
	title: "Sections/Breadcrumbs",
	component: Breadcrumbs,
	args: { items: trail },
	globals: pin("desktop"),
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

const nav = (canvas: ReturnType<typeof within>, name = "Breadcrumb") =>
	canvas.getByRole("navigation", { name });

/** Every step but the last is a link, the last the current page, one row across the band. */
export const Default: Story = {
	play: async ({ canvas, step }) => {
		const trailNav = nav(canvas);
		const steps = within(trailNav).getAllByRole("listitem");
		await step("a list of four steps", async () => {
			await expect(within(trailNav).getByRole("list")).toBeVisible();
			await expect(steps).toHaveLength(4);
		});
		await step("the steps before the last are links to their pages", async () => {
			const links = within(trailNav).getAllByRole("link");
			await expect(links.map((link) => link.getAttribute("href"))).toEqual([
				"/",
				"/menu",
				"/menu/bread",
			]);
		});
		await step("the last is the current page, words and no link", async () => {
			const current = steps[3];
			await expect(current).toHaveAttribute("aria-current", "page");
			await expect(within(current).queryByRole("link")).toBeNull();
			await expect(current).toHaveTextContent("Country sourdough");
		});
		await step("a slash before every step but the first, its alternative text empty", async () => {
			await expect(within(steps[1]).getByRole("link")).toHaveAccessibleName("Menu");
			// The drawn slash, then the empty words a screen reader hears in its place.
			await expect(getComputedStyle(steps[1], "::before").content).toMatch(/^"\/"\s*\/\s*""$/);
			await expect(getComputedStyle(steps[0], "::before").content).toBe("none");
		});
		await step("the steps share one line", async () => {
			const tops = new Set(steps.map((item) => Math.round(item.getBoundingClientRect().top)));
			await expect(tops.size).toBe(1);
		});
		await step("the band spans the page", async () => {
			await expect(Math.round(trailNav.getBoundingClientRect().width)).toBe(
				document.documentElement.clientWidth,
			);
		});
	},
};

/** A link carries no underline at rest, and a visible ring under the keyboard. */
export const Focus: Story = {
	play: async ({ canvas, userEvent }) => {
		const home = within(nav(canvas)).getByRole("link", { name: "Home" });
		await expect(getComputedStyle(home).textDecorationLine).toBe("none");
		await userEvent.tab();
		await expect(home).toHaveFocus();
		await expect(getComputedStyle(home).outlineStyle).toBe("solid");
	},
};

/** Two steps: the home page and the page itself. */
export const TwoSteps: Story = {
	args: { items: [trail[0], { label: "Bread" }] },
	play: async ({ canvas }) => {
		await expect(within(nav(canvas)).getAllByRole("link")).toHaveLength(1);
		await expect(within(nav(canvas)).getByText("Bread")).toHaveAttribute("aria-current", "page");
	},
};

/** A step with no page of its own is words, not a link. */
export const StepWithoutPage: Story = {
	args: { items: [trail[0], { label: "Menu" }, { label: "Bread" }] },
	play: async ({ canvas }) => {
		const trailNav = nav(canvas);
		await expect(within(trailNav).getAllByRole("link")).toHaveLength(1);
		await expect(within(trailNav).getByText("Menu")).not.toHaveAttribute("aria-current");
	},
};

/** The trail's name set by the page, for a page with two trails. */
export const Named: Story = {
	args: { ariaLabel: "You are here" },
	play: async ({ canvas }) => {
		await expect(nav(canvas, "You are here")).toBeVisible();
	},
};

/** Under a base path every link carries it. */
export const BasePath: Story = {
	decorators: [
		(Story) => (
			<BasePathProvider base="/proto">
				<Story />
			</BasePathProvider>
		),
	],
	play: async ({ canvas }) => {
		await expect(within(nav(canvas)).getByRole("link", { name: "Bread" })).toHaveAttribute(
			"href",
			"/proto/menu/bread",
		);
	},
};

/** A long trail on a phone wraps to a second line and never scrolls sideways. */
export const LongestContent: Story = {
	globals: pin("phone"),
	args: {
		items: [
			...trail.slice(0, 3),
			{ label: "Seasonal loaves", href: "/menu/bread/seasonal" },
			{ label: unbroken },
		],
	},
	play: async ({ canvas }) => {
		const steps = within(nav(canvas)).getAllByRole("listitem");
		await expect(steps.at(-1)?.getBoundingClientRect().top).toBeGreaterThan(
			steps[0].getBoundingClientRect().top,
		);
		await expectNoSidewaysScroll();
	},
};

/** With no steps the trail draws nothing. */
export const Empty: Story = {
	args: { items: [] },
	play: async ({ canvas }) => {
		await expect(canvas.queryByRole("navigation")).toBeNull();
	},
};
