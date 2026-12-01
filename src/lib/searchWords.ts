/**
 * Text as a search compares it: in lower case, with its accents taken off,
 * so "Café" and "cafe" read the same.
 */
export function foldText(text: string): string {
	return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * The words of what a reader typed, folded as `foldText` folds them: split on
 * any run of white space, so leading, trailing, and repeated spaces add no
 * word, and nothing typed but spaces is no words at all.
 */
export function searchWords(typed: string): string[] {
	return foldText(typed).split(/\s+/).filter(Boolean);
}

/**
 * Whether one item's text holds every word: each word is found somewhere in
 * one field or another, in any order, so a question holding one word and its
 * answer the other is a match. A field left out is read as empty. No words
 * match everything.
 */
export function matchesEveryWord(fields: Array<string | undefined>, words: string[]): boolean {
	const folded = fields.flatMap((field) => (field ? [foldText(field)] : []));
	return words.every((word) => folded.some((field) => field.includes(word)));
}
