import "@testing-library/jest-dom/vitest";

/*
 * jsdom ships HTMLDialogElement with none of its behavior. These stand ins
 * follow the platform closely enough for the menu's tests: `open` reflects
 * the attribute, showModal opens, and close closes and fires the close
 * event. Escape stays the platform's job, so a test fires the events a
 * browser would (see pressEscape in the menu tests). A test file running in
 * the node environment has no DOM, so there is nothing to patch.
 */
if (typeof HTMLDialogElement !== "undefined") {
	patchDialog(HTMLDialogElement.prototype);
}

/*
 * From Node 25 the runtime has a `localStorage` and a `sessionStorage` of its
 * own, and without `--localstorage-file` it is missing or cannot be used. Vitest
 * leaves a global Node already defines alone, so jsdom's storage never
 * reaches a test and `localStorage.clear()` throws. Where Node's is unusable,
 * the page's own storage takes its place. Node 24 and earlier have neither
 * global, so jsdom's is already there and nothing changes.
 */
const page = (globalThis as { jsdom?: { window: Window } }).jsdom?.window;
if (page) {
	for (const name of ["localStorage", "sessionStorage"] as const) {
		if (typeof storageOf(globalThis, name)?.getItem === "function") continue;
		let storage: Storage = page[name];
		Object.defineProperty(globalThis, name, {
			configurable: true,
			get: () => storage,
			set: (value: Storage) => {
				storage = value;
			},
		});
	}
}

/** The storage a global holds under a name, or undefined when it holds none or reading it throws. */
function storageOf(target: object, name: string): Storage | undefined {
	try {
		return (target as Record<string, Storage | undefined>)[name];
	} catch {
		return undefined;
	}
}

function patchDialog(dialog: HTMLDialogElement) {
	if (!Object.getOwnPropertyDescriptor(dialog, "open")) {
		Object.defineProperty(dialog, "open", {
			configurable: true,
			get(this: HTMLDialogElement) {
				return this.hasAttribute("open");
			},
			set(this: HTMLDialogElement, value: boolean) {
				this.toggleAttribute("open", value);
			},
		});
	}

	if (typeof dialog.showModal !== "function") {
		dialog.showModal = function showModal(this: HTMLDialogElement) {
			this.setAttribute("open", "");
		};
	}

	if (typeof dialog.close !== "function") {
		dialog.close = function close(this: HTMLDialogElement) {
			if (!this.hasAttribute("open")) return;
			this.removeAttribute("open");
			this.dispatchEvent(new Event("close"));
		};
	}
}
