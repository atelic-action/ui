import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Gallery } from "../../src/sections";
import { image, photos, unbroken } from "../fixtures/sections";
import { expectNoSidewaysScroll } from "../support/geometry";
import { pin } from "../support/viewports";

/**
 * Shows a business's own work as a captioned grid of photos. A captioned grid
 * of the business's own photos, every tile cropped to one shape. It opens no
 * lightbox: a tile is a picture and its caption.
 */
const meta = {
	title: "Sections/Gallery",
	component: Gallery,
	args: {
		id: "the-bake",
		eyebrow: "From the back of the shop",
		title: "This week's bake",
		lead: "Every picture is ours, taken on the bench between batches.",
		photos,
		footnote: "Photos by the bakers, October 2026.",
	},
	globals: pin("desktop"),
} satisfies Meta<typeof Gallery>;

export default meta;
type Story = StoryObj<typeof meta>;

const tiles = (canvas: ReturnType<typeof within>) =>
	within(canvas.getByRole("list")).getAllByRole("listitem");
const tops = (canvas: ReturnType<typeof within>) =>
	tiles(canvas).map((tile) => Math.round(tile.getBoundingClientRect().top));

/** Three across, every tile the same shape, each caption under its photo. */
export const Default: Story = {
	play: async ({ canvas }) => {
		const rows = tops(canvas);
		await expect(new Set(rows.slice(0, 3)).size).toBe(1);
		await expect(rows[3]).toBeGreaterThan(rows[0]);
		const sizes = tiles(canvas).map((tile) => {
			const box = within(tile).getByRole("img").getBoundingClientRect();
			return `${Math.round(box.width)}x${Math.round(box.height)}`;
		});
		await expect(new Set(sizes).size).toBe(1);
		const first = within(tiles(canvas)[0]);
		const caption = first.getByText("Tuesday's country loaves").getBoundingClientRect();
		await expect(caption.top).toBeGreaterThanOrEqual(
			first.getByRole("img").getBoundingClientRect().bottom - 1,
		);
		await expect(canvas.getByText("Photos by the bakers, October 2026.")).toBeVisible();
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** Two across. */
export const TwoColumns: Story = {
	args: { columns: 2 },
	play: async ({ canvas }) => {
		const rows = tops(canvas);
		await expect(rows[0]).toBe(rows[1]);
		await expect(rows[2]).toBeGreaterThan(rows[1]);
	},
};

export const AltSurface: Story = { args: { surface: "alt" } };

/** Before the photography exists: each tile its shot brief, the same shape as a photo. */
export const Placeholders: Story = {
	args: {
		photos: [
			{ placeholder: "Photo: the levain at ten at night", caption: "The levain" },
			{ placeholder: "Photo: buns on the tray", caption: "The buns" },
			{ placeholder: "Photo: the counter at seven" },
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Photo: the levain at ten at night")).toBeVisible();
		await expect(canvas.queryByRole("img")).toBeNull();
	},
};

/** Photos with no caption and no alt text: decorative, with nothing under them. */
export const NoCaptions: Story = {
	args: { photos: photos.map(({ src }) => ({ src })), footnote: undefined },
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("img")).toHaveLength(0);
	},
};

/** Only the title over the grid. */
export const TitleOnly: Story = {
	args: { eyebrow: undefined, lead: undefined, footnote: undefined },
};

/** The tablet sits between the grid's steps: two across. */
export const Tablet: Story = {
	globals: pin("tablet"),
	play: async ({ canvas }) => {
		const rows = tops(canvas);
		await expect(rows[0]).toBe(rows[1]);
		await expect(rows[2]).toBeGreaterThan(rows[1]);
	},
};

/** One to a row on a phone, the longest captions inside the page. */
export const Phone: Story = {
	globals: pin("phone"),
	args: {
		photos: photos.map((photo) => ({
			...photo,
			caption: `${photo.caption}, out of the deck ovens before the doors open on Alder Street`,
		})),
	},
	play: async ({ canvas }) => {
		const rows = tops(canvas);
		await expect(rows[1]).toBeGreaterThan(rows[0]);
		await expectNoSidewaysScroll();
	},
};

/** Twelve small photos, each with one line under it, for the small size. */
const smallPhotos = [
	...photos,
	{ src: image("rye"), alt: "Rye loaves proofing in baskets", caption: "Rye in the baskets" },
	{ src: image("loaves"), alt: "Loaves scored before the oven", caption: "Scored and ready" },
	{ src: image("ovens"), alt: "Bread coming out of the oven", caption: "Out of the oven" },
	{ src: image("buns"), alt: "Buns glazed with orange syrup", caption: "Orange glaze" },
	{ src: image("counter"), alt: "Bread bagged on the counter", caption: "Bagged for pickup" },
	{ src: image("cake"), alt: "A sheet cake with berries", caption: "A sheet cake" },
];

/** The widest photo on the page, which fills its frame; the small size holds it to 200px. */
const widest = (canvas: ReturnType<typeof within>) =>
	Math.max(
		...tiles(canvas).map((tile) => within(tile).getByRole("img").getBoundingClientRect().width),
	);
const perRow = (canvas: ReturnType<typeof within>) => {
	const rows = tops(canvas);
	return rows.filter((top) => top === rows[0]).length;
};

/**
 * Small square tiles for photos that arrive small: six to a row on a desktop,
 * each never wider than 200px, a tighter gap, and a smaller caption.
 */
export const Small: Story = {
	args: { size: "sm", photos: smallPhotos },
	play: async ({ canvas }) => {
		await expect(perRow(canvas)).toBe(6);
		await expect(widest(canvas)).toBeLessThanOrEqual(200);
		const frame = within(tiles(canvas)[0]).getByRole("img").getBoundingClientRect();
		await expect(Math.round(frame.width)).toBe(Math.round(frame.height));
		await expect(canvas.getByText("Photos by the bakers, October 2026.")).toBeVisible();
	},
};

/** The small size ignores `columns`: still six to a row. */
export const SmallIgnoresColumns: Story = {
	args: { size: "sm", photos: smallPhotos, columns: 2 },
	play: async ({ canvas }) => {
		await expect(perRow(canvas)).toBe(6);
	},
};

/** Small tiles on a tablet: four to a row. */
export const SmallTablet: Story = {
	globals: pin("tablet"),
	args: { size: "sm", photos: smallPhotos },
	play: async ({ canvas }) => {
		await expect(perRow(canvas)).toBe(4);
		await expect(widest(canvas)).toBeLessThanOrEqual(200);
	},
};

/** Small tiles on a phone: two to a row, inside the page. */
export const SmallPhone: Story = {
	globals: pin("phone"),
	args: { size: "sm", photos: smallPhotos },
	play: async ({ canvas }) => {
		await expect(perRow(canvas)).toBe(2);
		await expect(widest(canvas)).toBeLessThanOrEqual(200);
		await expectNoSidewaysScroll();
	},
};

/** Small tiles on the narrowest phone, with an unbroken caption: still two, inside the page. */
export const SmallNarrowPhone: Story = {
	globals: pin("smallPhone"),
	args: {
		size: "sm",
		photos: [{ ...smallPhotos[0], caption: unbroken }, ...smallPhotos.slice(1)],
	},
	play: async ({ canvas }) => {
		await expect(perRow(canvas)).toBe(2);
		await expectNoSidewaysScroll();
	},
};

/** Small tiles before the photography exists: each a square shot brief. */
export const SmallPlaceholders: Story = {
	args: {
		size: "sm",
		surface: "alt",
		photos: [
			{ placeholder: "Photo: the levain", caption: "The levain" },
			{ placeholder: "Photo: the buns", caption: "The buns" },
			{ placeholder: "Photo: the counter" },
			{ placeholder: "Photo: the ovens", caption: "The ovens" },
		],
	},
	play: async ({ canvas }) => {
		const brief = canvas.getByText("Photo: the levain").getBoundingClientRect();
		await expect(brief.width).toBeLessThanOrEqual(200);
		await expect(Math.round(brief.width)).toBe(Math.round(brief.height));
		await expect(canvas.queryByRole("img")).toBeNull();
	},
};

/** One unbroken word in a caption, on a phone. */
export const UnbrokenCaption: Story = {
	globals: pin("phone"),
	args: { photos: [{ ...photos[0], caption: unbroken }] },
	play: async () => {
		await expectNoSidewaysScroll();
	},
};

/** A lazy picture under a full run's load can take longer than the default second to load. */
const LAZY = { timeout: 5000 };

/**
 * A picture cut at three widths, named in the query so each story's cuts are
 * its own and the one the browser chose can be read off `currentSrc`.
 */
const cuts = (src: string, story: string) =>
	[400, 640, 1024].map((width) => ({ src: `${src}?cut=${story}-${width}`, width }));

/**
 * The tiles given as sets of widths: three across a desktop, each tile drawn
 * under 420px, so the browser takes the 640 pixel cut.
 */
export const Widths: Story = {
	args: {
		photos: photos.slice(0, 3).map((photo, at) => ({
			...photo,
			sources: cuts(photo.src ?? "", `tile${at}`),
		})),
	},
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "Loaves cooling on a rack" });
		await expect(img).toHaveAttribute("loading", "lazy");
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=tile0-640$/), LAZY);
	},
};

/** The same tiles on a phone, one to a row: the 400 pixel cut. */
export const WidthsPhone: Story = {
	globals: pin("phone"),
	args: {
		photos: photos.slice(0, 1).map((photo) => ({
			...photo,
			sources: cuts(photo.src ?? "", "tile-phone"),
		})),
	},
	play: async ({ canvas }) => {
		const img = canvas.getByRole<HTMLImageElement>("img", { name: "Loaves cooling on a rack" });
		await waitFor(() => expect(img.currentSrc).toMatch(/cut=tile-phone-400$/), LAZY);
	},
};
