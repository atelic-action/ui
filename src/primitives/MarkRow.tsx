import { newTabProps } from "../lib/newTabProps";
import { useWithBase } from "../routing/BasePathProvider";

/** One mark: another organization's logo, shown as that organization supplies it. */
export interface Mark {
	/** The logo file, as the organization supplies it, on its own white ground. Under the points it draws on the page as is; the media card sets it on `--mark-ground`. */
	src: string;
	/** What the mark says, for a reader who cannot see it. */
	alt: string;
	/** The file's own width in pixels, so the page holds its place before it loads. Required. */
	width: number;
	/** The file's own height in pixels, with `width`. Required; the row draws every mark at `--mark-height`. */
	height: number;
	/** The organization's page that bears the mark out. Left out, the mark is a picture alone. */
	href?: string;
}

/** What `MarkRow` takes: its marks in order. */
export interface MarkRowProps {
	/** The marks, drawn in this order. Required. */
	marks: Mark[];
	/** An extra class on the list, for a parent's spacing. Default: none. */
	className?: string;
}

/**
 * A row of marks a business has earned and is licensed to show: a
 * certification, an accreditation, a membership. Each is drawn at one
 * height, whole and unaltered, never tinted or cropped, since a mark's
 * license usually forbids both. The row wraps where its marks do not fit.
 */
export function MarkRow({ marks, className }: MarkRowProps) {
	const withBase = useWithBase();
	return (
		<ul className={["mark-row", className].filter(Boolean).join(" ")}>
			{marks.map((mark) => {
				const image = (
					<img
						src={withBase(mark.src)}
						alt={mark.alt}
						width={mark.width}
						height={mark.height}
						loading="lazy"
						decoding="async"
					/>
				);
				return (
					<li key={mark.src}>
						{mark.href ? (
							<a href={withBase(mark.href)} {...newTabProps(mark.href, true)}>
								{image}
							</a>
						) : (
							image
						)}
					</li>
				);
			})}
		</ul>
	);
}
