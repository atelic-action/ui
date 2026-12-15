import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { MarkRow } from "../../src/primitives";
import { marks } from "../fixtures/sections";

/**
 * Shows the marks a business has earned and is licensed to show (a
 * certification, an accreditation, a membership), each whole and unaltered
 * at one height. The row wraps where its marks do not fit.
 */
const meta = {
	title: "Primitives/MarkRow",
	component: MarkRow,
	parameters: { layout: "padded" },
	args: { marks },
} satisfies Meta<typeof MarkRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const box = (canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"], name: string) =>
	canvas.getByRole("img", { name }).getBoundingClientRect();

/** Two marks of different shapes at one height, each at its own ratio. */
export const Default: Story = {
	play: async ({ canvas }) => {
		const guild = box(canvas, "Guild of Master Bakers, certified member");
		const grain = box(canvas, "Whole Grain Council, stamped");
		await expect(guild.height).toBe(88);
		await expect(grain.height).toBe(88);
		await expect(guild.width / guild.height).toBeCloseTo(300 / 120, 1);
		await expect(grain.width / grain.height).toBeCloseTo(200 / 120, 1);
		await expect(canvas.queryByRole("link")).toBeNull();
	},
};

/** A mark with a page that bears it out is a link to it, in a new tab. */
export const Linked: Story = {
	args: { marks: [{ ...marks[0], href: "https://example.com/members/kestrel-hollow" }] },
	play: async ({ canvas }) => {
		const link = canvas.getByRole("link", { name: "Guild of Master Bakers, certified member" });
		await expect(link).toHaveAttribute("href", "https://example.com/members/kestrel-hollow");
		await expect(link).toHaveAttribute("target", "_blank");
	},
};
