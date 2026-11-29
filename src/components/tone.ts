/**
 * How a figure, a mark, or a bar reads: good, a warning, broken, plain
 * information, or quiet. A component sets it as `data-tone`, and
 * `styles/components.css` turns it into `--tone`, `--tone-fill`, and
 * `--tone-bg` for whatever sits inside.
 *
 * It is the one palette the package carries: good, warn, and bad read green,
 * amber, and red whatever the brand is, from `--tone-good` and its kin in
 * `styles/defaults.css`, which a site's theme may restate on `.atelic-ui`.
 * Info and muted come from the theme's own primary and neutral tokens.
 */
export type Tone = "good" | "warn" | "bad" | "info" | "muted";
