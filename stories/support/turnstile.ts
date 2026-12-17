import type { TurnstileAPI, TurnstileRenderOptions } from "../../src/lib/turnstile";

/** One widget the stand in rendered: where it went and what it was handed. */
interface Rendered {
	container: HTMLElement;
	options: TurnstileRenderOptions;
}

/**
 * Puts a stand in for Cloudflare Turnstile on the page, for a story's
 * `beforeEach`, and takes it off after. `first` decides how the first
 * widget answers its challenge; every later one passes with `token-2`,
 * `token-3`, and on, as a person's does. No story loads the real script.
 */
export function turnstileOnce(first: (widget: Rendered, id: string) => void) {
	return () => {
		const rendered: Rendered[] = [];
		const at = (id: string) => rendered[Number(id.split("-")[1]) - 1];
		const api: TurnstileAPI = {
			render: (container, options) => {
				rendered.push({ container, options });
				return `widget-${rendered.length}`;
			},
			execute: (id) => {
				const widget = at(id);
				if (!widget) return;
				if (id === "widget-1") first(widget, id);
				else widget.options.callback(`token-${id.split("-")[1]}`);
			},
			reset: (id) => at(id)?.container.replaceChildren(),
			remove: (id) => at(id)?.container.replaceChildren(),
		};
		window.turnstile = api;
		return () => {
			delete window.turnstile;
		};
	};
}

/** The first challenge fails with Cloudflare's `600010`, as a headless browser's does. */
export const failingOnce = turnstileOnce(({ options }) => options["error-callback"]("600010"));

/**
 * The first check gives no answer: the widget errors with Cloudflare's
 * `110200`, a domain it does not allow, which is no failed challenge.
 */
export const unansweredOnce = turnstileOnce(({ options }) => options["error-callback"]("110200"));

/**
 * The first challenge asks the visitor to act, as a managed widget does for
 * a visitor Cloudflare doubts: it says so, draws a checkbox the size of
 * Cloudflare's widget (300 by 65) into the form's container a frame later,
 * as the real widget takes its height only after saying so, and answers
 * with `token-1` once the box is ticked.
 */
export const askingOnce = turnstileOnce(({ container, options }) => {
	options["before-interactive-callback"]();
	requestAnimationFrame(() => drawCheckbox(container, options));
});

function drawCheckbox(container: HTMLElement, options: TurnstileRenderOptions) {
	const box = document.createElement("label");
	box.style.cssText =
		"display: flex; align-items: center; gap: 10px; box-sizing: border-box; width: 300px; height: 65px; padding: 0 14px; border: 1px solid; border-radius: 4px;";
	const tick = document.createElement("input");
	tick.type = "checkbox";
	tick.addEventListener(
		"change",
		() => {
			options["after-interactive-callback"]();
			options.callback("token-1");
		},
		{ once: true },
	);
	box.append(tick, "Verify you are human");
	container.replaceChildren(box);
}
