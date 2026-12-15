import { newTabProps } from "../lib/newTabProps";
import { useWithBase } from "../routing/BasePathProvider";

/** One mark: another organization's logo, shown as that organization supplies it. */
export interface Mark {
	/** The logo file, on a clear ground: the row sets it on the page's own. */
	src: string;
	/** What the mark says, for a reader who cannot see it. */
	alt: string;
	/** The file's own width and height in pixels, so the page holds its place before it loads. */
	width: number;
	height: number;
	/** The organization's page that bears the mark out. Left out, the mark is a picture alone. */
	href?: string;
}

/** What `MarkRow` takes: its marks in order. */
export interface MarkRowProps {
	marks: Mark[];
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
