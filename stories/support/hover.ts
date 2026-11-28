/** Every style rule in a list, inside its layers and media blocks, with the media conditions each sits under. */
function styleRules(
	list: CSSRuleList,
	media: string[] = [],
): { rule: CSSStyleRule; media: string[] }[] {
	return [...list].flatMap((rule) =>
		rule instanceof CSSStyleRule
			? [{ rule, media }]
			: rule instanceof CSSMediaRule
				? styleRules(rule.cssRules, [...media, rule.conditionText])
				: "cssRules" in rule
					? styleRules((rule as CSSGroupingRule).cssRules, media)
					: [],
	);
}

/** A selector list split on its top level commas only, never one inside `:is()` or `:has()`. */
function topLevelParts(list: string): string[] {
	const parts: string[] = [];
	let depth = 0;
	let start = 0;
	for (let at = 0; at < list.length; at++) {
		const char = list[at];
		if (char === "(") depth++;
		else if (char === ")") depth--;
		else if (char === "," && depth === 0) {
			parts.push(list.slice(start, at));
			start = at + 1;
		}
	}
	parts.push(list.slice(start));
	return parts;
}

/**
 * The media conditions of each loaded rule that sets `property` to `value`
 * on `target` while `held` is in `state` (`:hover`, `:focus-visible`). The
 * test browser's pointer never sets `:hover`, and nothing focusable may sit
 * where a rule's focus reaches, so each rule's selector is matched with the
 * state taken as given: the part before the state (a bare pseudo class, or
 * an `:is()` group naming it) must match `held`, and the whole, the state
 * dropped, must match `target`. An empty list means no rule does it; each
 * entry says under which media it does.
 */
export function underState(
	state: ":hover" | ":focus-visible",
	held: Element,
	target: Element,
	property: string,
	value: string,
): string[][] {
	const found: string[][] = [];
	for (const sheet of [...document.styleSheets]) {
		for (const { rule, media } of styleRules(sheet.cssRules)) {
			if (rule.style.getPropertyValue(property) !== value) continue;
			for (const part of topLevelParts(rule.selectorText)) {
				const group = part.match(
					new RegExp(`:is\\([^()]*${state}[^()]*(?:\\([^()]*\\)[^()]*)*\\)`),
				);
				const token = group ? group[0] : part.includes(state) ? state : undefined;
				if (!token) continue;
				const at = part.indexOf(token);
				const before = part.slice(0, at).trim();
				const rested = `${part.slice(0, at)}${part.slice(at + token.length)}`.trim();
				// A state inside a negation or at the start leaves no selector to match: not a rule that holds.
				let holds = false;
				try {
					holds = before !== "" && held.matches(before) && target.matches(rested);
				} catch {
					holds = false;
				}
				if (holds) found.push(media);
			}
		}
	}
	return found;
}

/** `underState` for a resting pointer. */
export const underPointer = (held: Element, target: Element, property: string, value: string) =>
	underState(":hover", held, target, property, value);
