import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { imageSetAttributes } from "../lib/imageSet";
import { frameSizes, PICTURE_FRAMES } from "../lib/pictures";
import { useWithBase } from "../routing/BasePathProvider";
import type { ImageSet } from "../types";

export interface FullBleedVideoProps {
	/** The video file, e.g. "/video/crew.mp4". */
	src: string;
	/** Its MIME type, when the file's extension does not say it. */
	type?: string;
	/** The video's first frame as a picture, shown at once and kept for reduced motion. */
	poster?: string;
	/**
	 * The poster cut at several widths (`sources`, `sizes`, the `ImageSet`
	 * every lead picture takes), for the browser to fetch the cut the screen
	 * needs; `poster` stays the picture for a browser that reads no `srcset`.
	 * The band runs edge to edge, so `sizes` defaults to `100vw`; the poster
	 * covers a band taller than its shape on a phone, so `leadPoster` from
	 * `@atelic-action/ui/pictures` gives a set the drawn width. Read only
	 * with `poster`; defaults to none, the poster alone.
	 */
	posterSet?: ImageSet;
	/** What the video shows, for a screen reader. Site copy, so it always comes in as a prop. */
	label: string;
	/**
	 * A shot brief rendered as a labeled block until the first frame exists.
	 * Given without a `poster`, it says the footage does not exist yet, so the
	 * band draws the brief alone and never requests `src`.
	 */
	placeholder?: string;
	/** The band's height, any CSS length. Defaults to clamp(260px, 42vw, 560px). */
	height?: string;
	/** Shows a pause and play button over the band's corner. Off by default. */
	controls?: boolean;
	/**
	 * Fetches the poster at high priority, for a band that opens its page,
	 * where the poster is the largest thing a phone paints first. A component
	 * cannot tell where on a page it sits, so the page says so. Defaults to
	 * false: the poster still loads at once, at the browser's own priority,
	 * and never competes with a lead picture above it.
	 */
	priority?: boolean;
	/** The button's names while playing and while paused. */
	pauseLabel?: string;
	playLabel?: string;
	id?: string;
}

/** How wide the band draws its poster's box: the full width. */
const BAND_SIZES = frameSizes(PICTURE_FRAMES.band);

/**
 * A silent, looping video band that runs edge to edge. The poster (the
 * first frame) shows at once as a plain picture, so the page never waits on
 * the video. The video element, and with it the clip's download, arrives
 * only once the band comes within a screen's height of the viewport,
 * wherever on the page it sits; it then starts as soon as it is on screen
 * (an iPhone buffers nothing until play is asked for), fading in over the
 * picture, and plays only while it is on screen.
 * Under `prefers-reduced-motion` it never loads and stays on the poster.
 * Muted, looping, and inline, with no controls unless asked for.
 */
export function FullBleedVideo({
	src,
	type,
	poster,
	posterSet,
	label,
	placeholder,
	height = "clamp(260px, 42vw, 560px)",
	controls = false,
	priority = false,
	pauseLabel = "Pause the video",
	playLabel = "Play the video",
	id,
}: FullBleedVideoProps) {
	const withBase = useWithBase();
	const ref = useRef<HTMLVideoElement>(null);
	const bandRef = useRef<HTMLElement>(null);
	// Off until the effect has asked the reader's device: a reduced motion
	// reader never gets the video's source at all.
	const [load, setLoad] = useState(false);
	// Whether the band has come near the viewport, which is when the clip is
	// fetched. Once near, the video stays, so scrolling back never fetches again.
	const [near, setNear] = useState(false);
	const [visible, setVisible] = useState(false);
	const [playing, setPlaying] = useState(false);
	// A pause the reader asked for holds until they ask to play again.
	const [held, setHeld] = useState(false);

	// A brief with no first frame is a band whose footage is not shot yet:
	// there is no clip to fetch, so the video never mounts.
	const footage = src !== "" && (poster !== undefined || placeholder === undefined);

	useEffect(() => {
		if (!footage) return;
		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
		setLoad(true);
	}, [footage]);

	useEffect(() => {
		const band = bandRef.current;
		if (!load || !band) return;
		if (typeof IntersectionObserver === "undefined") {
			setNear(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				setNear(true);
				observer.disconnect();
			},
			{ rootMargin: "100% 0px" },
		);
		observer.observe(band);
		return () => observer.disconnect();
	}, [load]);

	useEffect(() => {
		const video = ref.current;
		if (!load || !near || !video) return;
		// React sets muted as a property and never renders the attribute, and an
		// iPhone browser's autoplay check reads the attribute, so set both.
		video.muted = true;
		video.setAttribute("muted", "");
		if (typeof IntersectionObserver === "undefined") {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => setVisible(entries[entries.length - 1]?.isIntersecting ?? false),
			{ rootMargin: "120px 0px" },
		);
		observer.observe(video);
		return () => observer.disconnect();
	}, [load, near]);

	useEffect(() => {
		const video = ref.current;
		if (!video) return;
		if (visible && !held) {
			video.play()?.catch((err: unknown) => {
				// A pause that interrupts a pending play is the reader scrolling past.
				if ((err as { name?: string } | null)?.name === "AbortError") return;
				// Autoplay refused: the poster stays, which is the reduced motion look.
				setHeld(true);
			});
		} else if (!video.paused) {
			video.pause();
		}
	}, [visible, held]);

	return (
		<section ref={bandRef} className="fbv" id={id} style={{ height }}>
			{poster ? (
				<img
					className="fbv-poster"
					{...imageSetAttributes(posterSet, withBase, BAND_SIZES)}
					src={withBase(poster)}
					alt={label}
					decoding="async"
					fetchPriority={priority ? "high" : undefined}
				/>
			) : (
				<div className="fbv-poster ph" role="img" aria-label={label}>
					{placeholder ?? label}
				</div>
			)}
			{footage && load && near && (
				<video
					ref={ref}
					className={["fbv-video", playing && "is-on"].filter(Boolean).join(" ")}
					aria-hidden="true"
					tabIndex={-1}
					muted
					loop
					playsInline
					preload="auto"
					onPlaying={() => setPlaying(true)}
					onPause={() => setPlaying(false)}
				>
					<source src={withBase(src)} type={type} />
				</video>
			)}
			{controls && footage && load && near && (
				<button
					type="button"
					className="fbv-toggle"
					aria-label={playing ? pauseLabel : playLabel}
					onClick={() => setHeld(playing)}
				>
					{playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
				</button>
			)}
		</section>
	);
}
