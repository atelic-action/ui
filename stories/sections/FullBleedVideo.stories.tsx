import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect, type MockInstance, spyOn, waitFor } from "storybook/test";
import { FullBleedVideo } from "../../src/sections";
import { reduceMotion } from "../support/motion";
import { settled } from "../support/settle";
import { pin } from "../support/viewports";

/**
 * A silent looping band edge to edge. Whether it asks to play is read off a
 * spy on `HTMLMediaElement.prototype.play` that still calls through; the
 * test browser (Playwright's Chromium) decodes the H.264 clip, so the
 * stories also see it really play and pause.
 */
let play: MockInstance<HTMLMediaElement["play"]>;

const watchPlay = () => {
	play = spyOn(HTMLMediaElement.prototype, "play");
	return () => play.mockRestore();
};

/** Three screens of page above the band, so it starts off screen. */
const BelowTheFold: Decorator = (Story) => (
	<>
		<div style={{ height: "300vh" }}>
			<h1>Country sourdough, rye, and the morning buns.</h1>
		</div>
		<Story />
		<div style={{ height: "100vh" }} />
	</>
);

/**
 * Fills the width of a page with a silent looping clip, for atmosphere rather
 * than information.
 */
const meta = {
	title: "Sections/FullBleedVideo",
	component: FullBleedVideo,
	args: {
		src: "/video/bakery-loop.mp4",
		poster: "/images/bakery-loop-first-frame.jpg",
		label: "The ovens warming before the first bake",
	},
	beforeEach: watchPlay,
	globals: pin("desktop"),
} satisfies Meta<typeof FullBleedVideo>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The poster shows at once as a plain picture, edge to edge. The clip is not
 * fetched until the band comes within a screen of the viewport, and is not
 * shown or played until it is on screen.
 */
export const PosterFirst: Story = {
	decorators: [BelowTheFold],
	play: async ({ canvas, step }) => {
		const poster = canvas.getByRole("img", { name: "The ovens warming before the first bake" });
		// The video is aria-hidden, so it has no role to find it by; it is the poster's sibling.
		const video = () => poster.parentElement?.querySelector("video") ?? null;
		await step(
			"far down the page, the poster stands alone and the clip is not fetched",
			async () => {
				await expect(Math.round(poster.getBoundingClientRect().width)).toBe(window.innerWidth);
				await new Promise((resolve) => setTimeout(resolve, 200));
				await expect(video()).toBeNull();
				await expect(play).not.toHaveBeenCalled();
			},
		);
		// The component fetches within a screen of the viewport, but a story
		// runs in an iframe, which clips what lies past its own edge, so an
		// observer's margin never reaches beyond it here: the clip arrives once
		// the band is on screen.
		await step("on screen the clip arrives", async () => {
			poster.scrollIntoView({ behavior: "instant" });
			const clip = await waitFor(() => {
				const element = video();
				if (!element) throw new Error("No video yet");
				return element;
			});
			await expect(clip).toBeInTheDocument();
			await expect(poster).toBeVisible();
		});
	},
};

/** It asks to play once it scrolls on screen, and pauses when it scrolls away. */
export const PlaysOnScreen: Story = {
	decorators: [BelowTheFold],
	play: async ({ canvas, step }) => {
		const poster = canvas.getByRole("img", { name: "The ovens warming before the first bake" });
		await step("off screen, nothing plays", async () => {
			await new Promise((resolve) => setTimeout(resolve, 200));
			await expect(play).not.toHaveBeenCalled();
		});
		await step("on screen, it asks to play, once, and plays", async () => {
			poster.scrollIntoView({ behavior: "instant" });
			await waitFor(() => expect(play).toHaveBeenCalledOnce());
			const video = play.mock.contexts[0] as HTMLVideoElement;
			await waitFor(() => expect(video.paused).toBe(false), { timeout: 3000 });
			// Faded in over the poster once it is playing: wait for the fade to
			// begin (or to have ended already), then for it to finish.
			await waitFor(() =>
				expect(video.getAnimations().length > 0 || getComputedStyle(video).opacity === "1").toBe(
					true,
				),
			);
			await settled();
			await expect(getComputedStyle(video).opacity).toBe("1");
		});
		await step("scrolled away, it pauses", async () => {
			const video = play.mock.contexts[0] as HTMLVideoElement;
			window.scrollTo({ top: 0, behavior: "instant" });
			await waitFor(() => expect(video.paused).toBe(true));
		});
	},
};

/**
 * Under `prefers-reduced-motion` the clip is never asked for and the poster
 * stays. The component decides in script, so the shared reduced motion
 * helper's answer to `matchMedia` is the path a reader's setting takes; it
 * turns the sheets' reduced motion rules on as well.
 */
export const ReducedMotion: Story = {
	beforeEach: () => {
		const restorePlay = watchPlay();
		const restoreMotion = reduceMotion();
		return () => {
			restoreMotion();
			restorePlay();
		};
	},
	play: async ({ canvas }) => {
		const poster = canvas.getByRole("img", { name: "The ovens warming before the first bake" });
		poster.scrollIntoView({ behavior: "instant" });
		await new Promise((resolve) => setTimeout(resolve, 300));
		await expect(play).not.toHaveBeenCalled();
		await expect(poster).toBeVisible();
		await expect(canvas.queryByRole("button")).toBeNull();
	},
};

/** With `controls`, a button over the corner pauses and plays it, and a pause holds. */
export const Controls: Story = {
	args: { controls: true },
	play: async ({ canvas, userEvent, step }) => {
		const pause = await waitFor(() => canvas.getByRole("button", { name: "Pause the video" }), {
			timeout: 3000,
		});
		const video = play.mock.contexts[0] as HTMLVideoElement;
		await step("the button pauses it, and the pause holds", async () => {
			await userEvent.click(pause);
			await waitFor(() => expect(video.paused).toBe(true));
			await new Promise((resolve) => setTimeout(resolve, 300));
			await expect(video.paused).toBe(true);
		});
		await step("and plays it again", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Play the video" }));
			await waitFor(() => expect(video.paused).toBe(false));
			await expect(canvas.getByRole("button", { name: "Pause the video" })).toBeVisible();
		});
	},
};

/**
 * Before the footage exists: the shot brief as a labeled block, at the height
 * asked for, and the clip never requested, on screen or not.
 */
export const Placeholder: Story = {
	args: {
		poster: undefined,
		placeholder: "Video: the ovens at dawn, one slow pan, no people",
		height: "220px",
	},
	play: async ({ canvas }) => {
		const block = canvas.getByRole("img", { name: "The ovens warming before the first bake" });
		await expect(block).toHaveTextContent("Video: the ovens at dawn, one slow pan, no people");
		await expect(Math.round(block.getBoundingClientRect().height)).toBe(220);
		// On screen from the start, so a band that had footage would fetch it now.
		await new Promise((resolve) => setTimeout(resolve, 300));
		await expect(block.parentElement?.querySelector("video") ?? null).toBeNull();
		await expect(play).not.toHaveBeenCalled();
	},
};

export const Phone: Story = {
	globals: pin("phone"),
	play: async ({ canvas }) => {
		const poster = canvas.getByRole("img", { name: "The ovens warming before the first bake" });
		await expect(Math.round(poster.getBoundingClientRect().width)).toBe(390);
		// The default height's floor, clamp(260px, 42vw, 560px), on a phone.
		await expect(Math.round(poster.getBoundingClientRect().height)).toBe(260);
	},
};

/**
 * The poster given as a set of widths: a phone fetches the 640 pixel cut of
 * the first frame, where one file would have sent it the desktop's.
 */
export const PosterWidthsPhone: Story = {
	globals: pin("phone"),
	args: {
		posterSet: {
			sources: [
				{
					src: "/images/bakery-loop-first-frame.jpg?cut=poster-640",
					width: 640,
				},
				{
					src: "/images/bakery-loop-first-frame.jpg?cut=poster-1600",
					width: 1600,
				},
			],
		},
	},
	play: async ({ canvas }) => {
		const poster = canvas.getByRole<HTMLImageElement>("img", {
			name: "The ovens warming before the first bake",
		});
		await expect(poster).not.toHaveAttribute("loading");
		await waitFor(() => expect(poster.currentSrc).toMatch(/cut=poster-640$/));
	},
};

/**
 * A band that opens its page (`priority`) fetches its poster at high
 * priority, since the poster is then the largest thing painted first. Left
 * out, the poster still loads at once, at the browser's own priority.
 */
export const LeadPoster: Story = {
	args: { priority: true },
	play: async ({ canvas }) => {
		const poster = canvas.getByRole("img", { name: "The ovens warming before the first bake" });
		await expect(poster).toHaveAttribute("fetchpriority", "high");
		await expect(poster).not.toHaveAttribute("loading");
	},
};
