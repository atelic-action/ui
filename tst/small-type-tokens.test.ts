import { readFileSync } from "node:fs";
import { join } from "node:path";

const STYLES = join(import.meta.dirname, "..", "src", "styles");
const sheet = (name: string) => readFileSync(join(STYLES, name), "utf8");

/** The body of the first rule whose selector is exactly `selector`. */
function rule(css: string, selector: string): string {
	const at = css.indexOf(`${selector} {`);
	expect(at, selector).toBeGreaterThan(-1);
	return css.slice(at, css.indexOf("}", at));
}

/*
 * The smallest type a page sets has a token for each size, so a theme can
 * raise it: each declared once in defaults.css at the size the sheets used
 * before (10.17.0), and read by the rule that used the literal.
 */
const TOKENS = [
	{
		token: "--eyebrow-size",
		value: "0.74rem",
		reads: [["primitives.css", ".atelic-ui .eyebrow", "--_eyebrow-size"]],
	},
	{
		token: "--proof-label-size",
		value: "0.86rem",
		reads: [["sections.css", ".atelic-ui .proof-strip-label", "font-size"]],
	},
	{
		token: "--footer-heading-size",
		value: "0.84rem",
		reads: [["chrome.css", ".atelic-ui .footer .footer-heading", "font-size"]],
	},
	{
		token: "--footer-brand-heading-size",
		value: "0.72rem",
		reads: [["chrome.css", ".atelic-ui .footer .footer-brand-hours .footer-heading", "font-size"]],
	},
	{
		token: "--highlight-badge-size",
		value: "12.5px",
		reads: [["primitives.css", ".atelic-ui .highlight-card-badge", "font-size"]],
	},
	{
		token: "--menu-badge-size",
		value: "0.66rem",
		reads: [
			["chrome.css", ".atelic-ui .nav-mega-badge", "font-size"],
			["chrome.css", ".atelic-ui .mobile-menu .mm-badge", "font-size"],
		],
	},
] as const;

describe("the small type tokens", () => {
	it.each(TOKENS)("declares $token at its old size in the defaults", ({ token, value }) => {
		expect(sheet("defaults.css")).toContain(`${token}: ${value};`);
	});

	it.each(TOKENS)("reads $token where the size used to be written", ({ token, value, reads }) => {
		for (const [name, selector, property] of reads) {
			const body = rule(sheet(name), selector);
			expect(body, selector).toContain(`${property}: var(${token});`);
			expect(body, selector).not.toContain(value);
		}
	});
});
