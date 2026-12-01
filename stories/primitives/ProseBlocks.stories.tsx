import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { type ProseBlock, ProseBlocks } from "../../src/primitives";
import {
	longURL,
	proseFigures,
	prosePost,
	proseRich,
	proseText,
	proseWideTable,
} from "../fixtures/primitives";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";
import { inWrap } from "./support";

/**
 * Renders a document body from data, for a legal page or a ported post whose
 * words must not be edited. A document body carried as data: headings,
 * paragraphs with linked phrases, bulleted and numbered lists, tables, and
 * figures, for a legal page or a ported post whose words must arrive
 * unedited. A table's columns take one width and it scrolls sideways in its
 * own box; a run of figures is one row of tiles, and each tile opens its file
 * large in a modal dialog.
 */
const meta = {
	title: "Primitives/ProseBlocks",
	component: ProseBlocks,
	decorators: [inWrap],
	args: { blocks: proseText },
	globals: pin("desktop"),
} satisfies Meta<typeof ProseBlocks>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The open lightbox, once the tile has opened it. */
function openDialog() {
	return within(document.body).queryByRole("dialog") as HTMLDialogElement | null;
}

/** The lightbox, waited for: the tile opens it in an effect after the click. */
async function opened() {
	await waitFor(() => expect(openDialog()).not.toBeNull(), { timeout: 4000 });
	return openDialog() as HTMLDialogElement;
}

/** Closed: no dialog left open. Each way out is its own story, so none reopens. */
async function closed() {
	await waitFor(() => expect(openDialog()).toBeNull(), { timeout: 4000 });
}

/** Whether a computed color paints anything. */
function paints(color: string) {
	return color !== "transparent" && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(color);
}

/** Headings, paragraphs, and a list: an `h2` by default, a block marked level 3 an `h3`. */
export const Text: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent(
			"Why our rye rests two days",
		);
		await expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(2);
		await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
		const list = canvas.getByRole("list");
		await expect(getComputedStyle(list).listStyleType).toBe("disc");
	},
};

/**
 * A numbered list counts its steps, a named phrase in a paragraph or a list
 * item is a link, and a phrase the words do not hold links nothing.
 */
export const ListsAndLinks: Story = {
	args: { blocks: proseRich },
	play: async ({ canvas }) => {
		const numbered = canvas.getAllByRole("list")[0];
		await expect(numbered.tagName).toBe("OL");
		await expect(getComputedStyle(numbered).listStyleType).toBe("decimal");
		await expect(canvas.getByRole("link", { name: "standing order" })).toHaveAttribute(
			"href",
			"/order",
		);
		await expect(canvas.getByRole("link", { name: "storage notes" })).toHaveAttribute(
			"href",
			"https://example.com/storage",
		);
		await expect(canvas.getByRole("link", { name: "linen" })).toHaveAttribute("href", "/linen");
		await expect(canvas.getAllByRole("link")).toHaveLength(3);
		await expect(canvas.getByText(/Ask at the counter for a/, { exact: false })).toHaveTextContent(
			"A loaf keeps longest whole. Ask at the counter for a standing order, or read the storage notes first.",
		);
	},
};

/** A table with a caption that names it, a heading row, and each row named by its first cell. */
export const Table: Story = {
	args: { blocks: proseRich },
	play: async ({ canvas }) => {
		const table = canvas.getByRole("table", { name: "How long each loaf keeps" });
		await expect(within(table).getAllByRole("columnheader")).toHaveLength(3);
		await expect(within(table).getAllByRole("rowheader")).toHaveLength(3);
		await expect(within(table).getAllByRole("row")).toHaveLength(4);
		// A table that fits its column is no scrolling region and no tab stop.
		await expect(canvas.queryByRole("region")).toBeNull();
		await expectEqualColumns(within(table).getAllByRole("columnheader"));
	},
};

/** Every cell of a row is one width, whatever its words: the table's columns are equal. */
async function expectEqualColumns(cells: HTMLElement[]) {
	const widths = cells.map((cell) => cell.getBoundingClientRect().width);
	for (const width of widths) await expect(Math.abs(width - widths[0])).toBeLessThan(1);
}

/** The keeping table from `proseRich`, its second column lifted out. */
const liftedTable: ProseBlock[] = proseRich
	.filter((block) => block.type === "table")
	.map((block) => ({ ...block, highlightColumn: 2 }));

/**
 * One column lifted out of the rest: its heading and every cell under it wear
 * the brand's tint, and no other column does; the columns stay one width.
 */
export const HighlightColumn: Story = {
	args: { blocks: liftedTable },
	play: async ({ canvas, step }) => {
		const table = canvas.getByRole("table", { name: "How long each loaf keeps" });
		const [head, ...body] = within(table).getAllByRole("row");
		const background = (cell: Element) => getComputedStyle(cell).backgroundColor;
		await step("the lifted heading carries the mark and a ground of its own", async () => {
			const [loaf, counter, frozen] = within(head).getAllByRole("columnheader");
			await expect(counter).toHaveTextContent("On the counter");
			await expect(counter).toHaveClass("pb-lifted");
			await expect(paints(background(counter))).toBe(true);
			for (const other of [loaf, frozen]) {
				await expect(other).not.toHaveClass("pb-lifted");
				await expect(background(other)).not.toBe(background(counter));
			}
		});
		await step("every cell under it is lifted, and no other cell is", async () => {
			for (const row of body) {
				const [counter, frozen] = within(row).getAllByRole("cell");
				await expect(counter).toHaveClass("pb-lifted");
				await expect(paints(background(counter))).toBe(true);
				await expect(frozen).not.toHaveClass("pb-lifted");
				await expect(paints(background(frozen))).toBe(false);
				const name = within(row).getByRole("rowheader");
				await expect(name).not.toHaveClass("pb-lifted");
				await expect(paints(background(name))).toBe(false);
			}
		});
		await step("the columns stay one width", async () => {
			await expectEqualColumns(within(head).getAllByRole("columnheader"));
		});
	},
};

/**
 * The first column lifted where it names the rows: its heading and every row
 * heading under it wear the tint, and no cell beside them does.
 */
export const HighlightFirstColumn: Story = {
	args: { blocks: liftedTable.map((block) => ({ ...block, highlightColumn: 1 })) },
	play: async ({ canvas }) => {
		const table = canvas.getByRole("table", { name: "How long each loaf keeps" });
		const background = (cell: Element) => getComputedStyle(cell).backgroundColor;
		const [loaf] = within(table).getAllByRole("columnheader");
		await expect(loaf).toHaveTextContent("Loaf");
		await expect(loaf).toHaveClass("pb-lifted");
		await expect(paints(background(loaf))).toBe(true);
		const names = within(table).getAllByRole("rowheader");
		await expect(names).toHaveLength(3);
		for (const name of names) {
			await expect(name).toHaveClass("pb-lifted");
			await expect(paints(background(name))).toBe(true);
		}
		for (const cell of within(table).getAllByRole("cell")) {
			await expect(cell).not.toHaveClass("pb-lifted");
			await expect(paints(background(cell))).toBe(false);
		}
	},
};

/**
 * A wide table on a phone scrolls sideways inside its own box, which takes
 * focus and wears the neutral name when there is no caption; the page stays still.
 */
export const WideTableOnPhone: Story = {
	args: { blocks: proseWideTable },
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const box = canvas.getByRole("region", { name: "Table" });
		await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
		await expect(box).toHaveAttribute("tabindex", "0");
		await expectEqualColumns(within(box).getAllByRole("columnheader"));
		await expectNoSidewaysScroll();
	},
};

/** Under a page whose sections are `h2`, the default level steps down to `h3`; a level 3 block stays `h3`. */
export const HeadingLevelThree: Story = {
	args: { headingLevel: "h3" },
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
		await expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(3);
	},
};

/** No blocks: an empty body. */
export const Empty: Story = {
	args: { blocks: [] },
	play: async ({ canvasElement }) => {
		await expect(canvasElement.textContent?.trim()).toBe("");
		await expect(canvasElement.querySelector("img, video")).toBeNull();
	},
};

/**
 * A run of figures is one row: a photograph, a clip, and one still to shoot.
 * Each real tile is a button naming what it opens; the one without a file is
 * its labeled block and opens nothing.
 */
export const Figures: Story = {
	args: { blocks: proseFigures },
	play: async ({ canvas }) => {
		const photo = canvas.getByRole("button", {
			name: "Open larger: The ovens at dawn, the first trays going in",
		});
		const clip = canvas.getByRole("button", {
			name: "Open larger: A baker scoring loaves on the bench",
		});
		// Two wide files outgrow one line of the column, so the row wraps inside it.
		const row = photo.closest("figure")?.parentElement as HTMLElement;
		await expect(clip.getBoundingClientRect().right).toBeLessThanOrEqual(
			row.getBoundingClientRect().right,
		);
		await expect(photo.getBoundingClientRect().height).toBe(240);
		await expect(canvas.getByText("The rye resting in linen on the rack")).toBeVisible();
		await expect(canvas.getAllByRole("button")).toHaveLength(2);
		await expect(canvas.getByText("The first trays, at five")).toBeVisible();
	},
};

/** The whole post: text, the row of figures, and more text. */
export const Post: Story = { args: { blocks: prosePost } };

const tileName = "Open larger: The ovens at dawn, the first trays going in";

/** The tile opens its picture large in a modal dialog, named by the picture, with focus inside. */
export const LightboxOpens: Story = {
	args: { blocks: proseFigures.slice(0, 1) },
	play: async ({ canvas, userEvent, step }) => {
		await step("nothing large is loaded until a reader asks", async () => {
			await expect(document.querySelectorAll("img")).toHaveLength(1);
		});
		await step("the tile opens the dialog with focus inside it", async () => {
			await userEvent.click(canvas.getByRole("button", { name: tileName }));
			const dialog = await opened();
			await expect(dialog).toHaveAccessibleName("The ovens at dawn, the first trays going in");
			await expect(dialog.contains(document.activeElement)).toBe(true);
			await expect(dialog.querySelector("img")).toBeVisible();
			await expect(dialog).toHaveTextContent("The first trays, at five");
		});
	},
};

/** The close button closes it, and focus returns to the tile. */
export const LightboxClosesByButton: Story = {
	args: { blocks: proseFigures.slice(0, 1) },
	play: async ({ canvas, userEvent }) => {
		const tile = canvas.getByRole("button", { name: tileName });
		await userEvent.click(tile);
		const dialog = await opened();
		const close = within(dialog).getByRole("button", { name: "Close" });
		await userEvent.click(close);
		await closed();
		await expect(tile).toHaveFocus();
	},
};

/** Escape closes it, and focus returns to the tile. */
export const LightboxClosesByEscape: Story = {
	args: { blocks: proseFigures.slice(0, 1) },
	play: async ({ canvas, userEvent }) => {
		const tile = canvas.getByRole("button", { name: tileName });
		await userEvent.click(tile);
		(await opened()).requestClose();
		await closed();
		await expect(tile).toHaveFocus();
	},
};

/** A click on the backdrop closes it; a click on the panel's own padding does not. */
export const LightboxClosesByBackdrop: Story = {
	args: { blocks: proseFigures.slice(0, 1) },
	play: async ({ canvas, userEvent, step }) => {
		const tile = canvas.getByRole("button", { name: tileName });
		await userEvent.click(tile);
		const dialog = await opened();
		await step("a click on the panel's own padding keeps it open", async () => {
			const box = dialog.getBoundingClientRect();
			fireEvent.click(dialog, { clientX: box.left + 4, clientY: box.bottom - 4 });
			await expect(openDialog()).toBe(dialog);
		});
		await step("a click on the backdrop closes it, focus back on the tile", async () => {
			const box = dialog.getBoundingClientRect();
			fireEvent.click(dialog, { clientX: box.left - 10, clientY: box.top - 10 });
			await closed();
			await expect(tile).toHaveFocus();
		});
	},
};

/** The open lightbox dims the page behind it: its backdrop paints the shade. */
export const LightboxBackdrop: Story = {
	args: { blocks: proseFigures.slice(0, 1) },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: /Open larger/ }));
		const dialog = await opened();
		const backdrop = getComputedStyle(dialog, "::backdrop").backgroundColor;
		await expect(paints(backdrop)).toBe(true);
		dialog.requestClose();
	},
};

/**
 * The backdrop where `--shade` is undefined: it still dims the page, from
 * `--backdrop-shade`, the default every sheet with the lightbox carries.
 * Simulated by unsetting `--shade` on a wrapper.
 */
export const LightboxBackdropWithoutShadeToken: Story = {
	args: { blocks: proseFigures.slice(0, 1) },
	decorators: [
		(Story) => (
			<div style={{ "--shade": "initial" } as CSSProperties}>
				<Story />
			</div>
		),
	],
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: /Open larger/ }));
		const dialog = await opened();
		await expect(paints(getComputedStyle(dialog, "::backdrop").backgroundColor)).toBe(true);
		dialog.requestClose();
	},
};

/**
 * A clip opens large with its controls, and mounts only while the dialog is
 * open. The tile's own clip has no controls, since it sits inside a button.
 */
export const LightboxClip: Story = {
	args: { blocks: proseFigures.slice(1, 2) },
	play: async ({ canvas, userEvent, step }) => {
		const tile = canvas.getByRole("button", { name: /Open larger/ });
		await step("the tile's clip carries no controls of its own", async () => {
			await expect(tile.querySelector("video")).not.toHaveAttribute("controls");
			await expect(document.querySelectorAll("video")).toHaveLength(1);
		});
		await step("opened, the large clip mounts with controls, and goes when closed", async () => {
			await userEvent.click(tile);
			const dialog = await opened();
			const large = dialog.querySelector("video") as HTMLVideoElement;
			await expect(large).toHaveAttribute("controls");
			await expect(large).toHaveAccessibleName("A baker scoring loaves on the bench");
			dialog.requestClose();
			await closed();
			await waitFor(() => expect(dialog.querySelector("video")).toBeNull());
		});
	},
};

/**
 * A clip plays only while it is on screen: still below the fold, playing
 * once scrolled to, and paused again when it leaves.
 */
export const ClipPlaysOnlyOnScreen: Story = {
	args: { blocks: proseFigures.slice(1, 2) },
	decorators: [
		(Story) => (
			<>
				<div style={{ height: "250vh" }} />
				<Story />
				<div style={{ height: "250vh" }} />
			</>
		),
	],
	play: async ({ canvas, step }) => {
		const tile = canvas.getByRole("button", { name: /Open larger/ });
		const video = tile.querySelector("video") as HTMLVideoElement;
		await step("below the fold, it has not started", async () => {
			await expect(video.paused).toBe(true);
		});
		await step("scrolled onto the screen, it plays", async () => {
			video.scrollIntoView({ block: "center", behavior: "instant" });
			await waitFor(() => expect(video.paused).toBe(false), { timeout: 4000 });
			await expect(video.muted).toBe(true);
		});
		await step("scrolled away, it pauses", async () => {
			window.scrollTo({ top: 0, behavior: "instant" });
			await waitFor(() => expect(video.paused).toBe(true), { timeout: 4000 });
		});
	},
};

/** A figure with no size of its own is four by five; with a size it keeps the file's shape. */
export const TileShapes: Story = {
	args: {
		blocks: [
			{ type: "figure", src: "/images/bakery-loop-first-frame.jpg", alt: "The ovens, unsized" },
			{
				type: "figure",
				src: "/images/bakery-loop-first-frame.jpg",
				alt: "The ovens, sized",
				width: 960,
				height: 400,
			},
		],
	},
	play: async ({ canvas }) => {
		const [plain, sized] = canvas.getAllByRole("button");
		const ratio = (el?: HTMLElement) => {
			const box = (el as HTMLElement).getBoundingClientRect();
			return box.width / box.height;
		};
		await expect(Math.abs(ratio(plain) - 0.8)).toBeLessThan(0.02);
		await expect(Math.abs(ratio(sized) - 2.4)).toBeLessThan(0.05);
	},
};

/** The post on a phone: the row of figures wraps and nothing scrolls sideways. */
export const PostOnPhone: Story = {
	globals: pin("phone"),
	args: { blocks: prosePost },
	play: async ({ canvas }) => {
		const [photo, clip] = canvas.getAllByRole("button");
		await expect((clip as HTMLElement).getBoundingClientRect().top).toBeGreaterThan(
			(photo as HTMLElement).getBoundingClientRect().top,
		);
		await expectNoSidewaysScroll();
	},
};

/** The longest prose a port carries, a bare address in a paragraph and a list, wraps on a phone. */
export const LongestOnPhone: Story = {
	globals: pin("phone"),
	args: {
		blocks: [
			{ type: "h", text: "Where the list lives" },
			{ type: "p", text: `The whole autumn list is at ${longURL} and changes every Thursday.` },
			{ type: "ul", items: [longURL, "Ask at the counter for a printed copy"] },
		],
	},
	play: async () => {
		await expectNoSidewaysScroll();
	},
};
