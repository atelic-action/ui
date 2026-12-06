/**
 * The forms' spam trap, a field no person sees. Any value in it marks a bot,
 * unless the spam guard vouches for the sender: a browser's autofill or a
 * password manager can fill a hidden field for a real person, so the
 * endpoints (`createContact`, `createScheduleRequest`) deliver a filled trap
 * the guard passed like any other submission, and drop one no check passed
 * behind the same quiet success a real send gets, so the bot learns nothing
 * (10.14.0). Both endpoints and both forms read it through these predicates,
 * so the two halves never disagree about a bot.
 *
 * The value travels under `TRAP_KEY` ("company") in the JSON a form posts,
 * so pages deployed before 10.14.0 and the canary keep working. The input
 * itself is named for nothing autofill fills (`TRAP_FIELD`), labelled in
 * words no autofill heuristic reads as a field it knows, and carries every
 * hint current browsers and password managers honor (`TRAP_INPUT_PROPS`).
 */

/** The key the trap's value is posted under. */
export const TRAP_KEY = "company";

/**
 * The input's `name`, and the stem of its `id`: no word a browser's autofill
 * or a password manager targets (not company, organization, name, email,
 * phone, address, url, or their kin).
 */
export const TRAP_FIELD = "leave-empty";

/** The trap's label, read by nobody, in words no autofill heuristic matches. */
export const TRAP_LABEL = "Leave this empty";

/**
 * What the trap's input carries so autofill and password managers skip it:
 * `autocomplete="off"`, out of the tab order, hidden from assistive
 * technology, and the ignore attribute of each password manager that
 * documents one (1Password `data-1p-ignore`, LastPass `data-lpignore`, which
 * must say "true", Bitwarden `data-bwignore`, Dashlane `data-form-type`,
 * which must say "other", and Proton Pass `data-protonpass-ignore`).
 */
export const TRAP_INPUT_PROPS = {
	type: "text",
	tabIndex: -1,
	autoComplete: "off",
	"aria-hidden": true,
	"data-1p-ignore": "",
	"data-lpignore": "true",
	"data-bwignore": "",
	"data-form-type": "other",
	"data-protonpass-ignore": "",
} as const;

/** Whether the trap holds anything. */
export function isHoneypotFilled(value: unknown): boolean {
	return String(value ?? "").trim() !== "";
}

/**
 * Whether the endpoint will drop a submission as spam, as best the browser
 * can know: the trap is filled and no guard token went with it. A filled
 * trap sent with a token may yet be passed by the guard and delivered, so a
 * form counts its lead.
 */
export function isTrapDrop(trap: unknown, token: unknown): boolean {
	return isHoneypotFilled(trap) && !(typeof token === "string" && token !== "");
}
