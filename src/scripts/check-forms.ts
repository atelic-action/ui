/**
 * The forms canary (10.15.0): runs the relay canary against each form
 * endpoint a site names, one after another, and fails when any fails. Each
 * check asserts what `atelic-contact-canary` asserts of the contact form:
 * the function is deployed, Resend accepted the message (200 plus an id),
 * and the inbox the function is configured with is the one expected. Every
 * canary lands in CONTACT_CANARY_TO and reaches no other destination, so it
 * never creates a lead in a CRM.
 *
 * Env:
 * - SITE_URL              the live site; a `.invalid` host is the off switch
 * - CONTACT_CANARY_TOKEN  the canary's shared secret, the same for every form
 * - CANARY_FORMS          the forms to check, split by commas: `contact`,
 *                         `schedule`, or both. Defaults to `contact`
 * - CONTACT_EXPECTED_TO   the inbox the contact form is configured with
 * - SCHEDULE_EXPECTED_TO  the inbox the schedule form is configured with
 *                         (its SCHEDULE_TO); unset, CONTACT_EXPECTED_TO,
 *                         since the endpoint falls back to CONTACT_TO
 *
 * Usage: atelic-check-forms   (a site's daily canary workflow runs it)
 * Exits 1 when any form fails, naming the form and the failed assertion.
 */
import {
	CANARY_FORMS,
	type CanaryEnv,
	type CanaryForm,
	type CanaryResult,
	canarySite,
	runFormCanary,
} from "./contact-canary";

/** One form's outcome. */
export interface FormCheck {
	form: CanaryForm | string;
	result: CanaryResult;
}

/** The forms CANARY_FORMS names, `contact` when it names none. */
export function formsToCheck(env: CanaryEnv): string[] {
	const named = (env.CANARY_FORMS ?? "")
		.split(",")
		.map((form) => form.trim().toLowerCase())
		.filter(Boolean);
	return named.length > 0 ? [...new Set(named)] : ["contact"];
}

function isForm(form: string): form is CanaryForm {
	return (CANARY_FORMS as string[]).includes(form);
}

const fail = (reason: string): CanaryResult => ({ verdict: "fail", message: `FAIL: ${reason}` });

/**
 * Checks each form the environment names, in order, and says what each made
 * of it. A skip (the off switch) skips every form. `fetcher` is the fetch to
 * send with, so a test can stand in for the network.
 */
export async function runFormChecks(
	env: CanaryEnv,
	fetcher: typeof fetch = fetch,
	now: Date = new Date(),
): Promise<FormCheck[]> {
	const forms = formsToCheck(env);
	const found = canarySite(env);
	if (!("site" in found)) return forms.map((form) => ({ form, result: found }));
	const token = env.CONTACT_CANARY_TOKEN;
	const checks: FormCheck[] = [];
	for (const form of forms) {
		if (!isForm(form)) {
			checks.push({
				form,
				result: fail(`CANARY_FORMS names ${form}, which is not one of ${CANARY_FORMS.join(", ")}`),
			});
			continue;
		}
		const expectedTo =
			form === "schedule"
				? env.SCHEDULE_EXPECTED_TO || env.CONTACT_EXPECTED_TO
				: env.CONTACT_EXPECTED_TO;
		if (!expectedTo) {
			checks.push({
				form,
				result: fail(
					form === "schedule"
						? "SCHEDULE_EXPECTED_TO is not set, nor CONTACT_EXPECTED_TO"
						: "CONTACT_EXPECTED_TO is not set",
				),
			});
			continue;
		}
		if (!token) {
			checks.push({ form, result: fail("CONTACT_CANARY_TOKEN is not set") });
			continue;
		}
		checks.push({
			form,
			result: await runFormCanary(form, found.site, expectedTo, token, fetcher, now),
		});
	}
	return checks;
}

/** The command: checks every form the environment names, and fails when any fails. */
export async function main(): Promise<void> {
	const checks = await runFormChecks(process.env);
	for (const { form, result } of checks) {
		const line = `[check-forms] ${form}: ${result.message}`;
		if (result.verdict === "fail") console.error(line);
		else console.log(line);
	}
	if (checks.some(({ result }) => result.verdict === "fail")) process.exit(1);
}
