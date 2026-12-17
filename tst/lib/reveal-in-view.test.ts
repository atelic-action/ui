import { DRAW_WAIT_MS, revealInView, revealOnceDrawn } from "../../src/lib/revealInView";

/** An element drawn from `top` to `bottom` on a screen 800 tall, with the scroll margins given. */
function placed(top: number, bottom: number, margins = { top: "0px", bottom: "0px" }) {
	const element = document.createElement("div");
	element.getBoundingClientRect = () => ({ top, bottom, height: bottom - top }) as DOMRect;
	element.scrollIntoView = vi.fn();
	vi.spyOn(window, "getComputedStyle").mockReturnValue({
		scrollMarginTop: margins.top,
		scrollMarginBottom: margins.bottom,
	} as CSSStyleDeclaration);
	return element;
}

function preferringStill(still: boolean) {
	vi.stubGlobal(
		"matchMedia",
		vi.fn((query: string) => ({ matches: still && query.includes("reduce") })),
	);
}

beforeEach(() => {
	vi.stubGlobal("innerHeight", 800);
	preferringStill(false);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe("revealInView", () => {
	it("leaves the page still when all of it is in view", () => {
		const element = placed(300, 400);
		revealInView(element);
		expect(element.scrollIntoView).not.toHaveBeenCalled();
	});

	it.each([
		["above the screen", -164, -64],
		["partly above", -10, 90],
		["below the screen", 900, 1000],
		["partly below", 760, 860],
	])("brings it the least way into view, smoothly, when it is %s", (_name, top, bottom) => {
		const element = placed(top, bottom);
		revealInView(element);
		expect(element.scrollIntoView).toHaveBeenCalledOnce();
		expect(element.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", behavior: "smooth" });
	});

	it("jumps rather than glides for a visitor who asks for reduced motion", () => {
		preferringStill(true);
		const element = placed(-200, -100);
		revealInView(element);
		// "auto", which every browser takes; older WebKit refuses "instant" (11.0.1).
		expect(element.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", behavior: "auto" });
	});

	it("counts what its scroll margins keep clear as out of view: a fixed header, a bar at the foot", () => {
		const underHeader = placed(40, 140, { top: "80px", bottom: "0px" });
		revealInView(underHeader);
		expect(underHeader.scrollIntoView).toHaveBeenCalledOnce();
		vi.restoreAllMocks();
		const underBar = placed(600, 700, { top: "0px", bottom: "160px" });
		revealInView(underBar);
		expect(underBar.scrollIntoView).toHaveBeenCalledOnce();
		vi.restoreAllMocks();
		const clear = placed(100, 600, { top: "80px", bottom: "160px" });
		revealInView(clear);
		expect(clear.scrollIntoView).not.toHaveBeenCalled();
	});

	it("does nothing with no element", () => {
		expect(() => revealInView(null)).not.toThrow();
	});
});

describe("revealInView with the element the visitor needs next", () => {
	it("leaves the page still when both are in view", () => {
		const failure = placed(500, 600);
		const button = placed(614, 676);
		revealInView(failure, button);
		expect(failure.scrollIntoView).not.toHaveBeenCalled();
		expect(button.scrollIntoView).not.toHaveBeenCalled();
	});

	it("brings the button into view under the failure when the two fit and the button is below", () => {
		// The failure in view, its button just under the edge, as a refusal left them.
		const failure = placed(690, 788);
		const button = placed(802, 864);
		revealInView(failure, button);
		expect(button.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", behavior: "smooth" });
		expect(failure.scrollIntoView).not.toHaveBeenCalled();
	});

	it("brings the failure in from above when the two fit and the failure is above", () => {
		const failure = placed(-120, -20);
		const button = placed(-6, 56);
		revealInView(failure, button);
		expect(failure.scrollIntoView).toHaveBeenCalledOnce();
		expect(button.scrollIntoView).not.toHaveBeenCalled();
	});

	it("shows the failure alone when the two do not fit, and the failure wins", () => {
		const failure = placed(500, 1250);
		const button = placed(1264, 1326);
		revealInView(failure, button);
		expect(failure.scrollIntoView).toHaveBeenCalledOnce();
		expect(button.scrollIntoView).not.toHaveBeenCalled();
	});

	it("leaves out a button the page does not draw, such as the step's on a phone", () => {
		const failure = placed(300, 400);
		const hidden = placed(0, 0);
		revealInView(failure, hidden);
		expect(failure.scrollIntoView).not.toHaveBeenCalled();
		expect(hidden.scrollIntoView).not.toHaveBeenCalled();
	});
});

describe("revealOnceDrawn", () => {
	/** A stand in for the browser's size watcher, which the test drives. */
	function watchingSizes() {
		const watchers: { notify: () => void; disconnect: ReturnType<typeof vi.fn> }[] = [];
		vi.stubGlobal(
			"ResizeObserver",
			class {
				disconnect = vi.fn();
				constructor(notify: () => void) {
					watchers.push({ notify, disconnect: this.disconnect });
				}
				observe() {}
			},
		);
		return watchers;
	}

	it("reveals at once an element that already has its height", () => {
		watchingSizes();
		const widget = placed(900, 965);
		revealOnceDrawn(widget);
		expect(widget.scrollIntoView).toHaveBeenCalledOnce();
	});

	it("waits for an element still at no height, as the real widget is when it says it will ask", () => {
		const watchers = watchingSizes();
		let rect = { top: 900, bottom: 900, height: 0 };
		const widget = placed(0, 0);
		widget.getBoundingClientRect = () => rect as DOMRect;
		revealOnceDrawn(widget);
		expect(widget.scrollIntoView).not.toHaveBeenCalled();
		watchers[0]?.notify();
		expect(widget.scrollIntoView).not.toHaveBeenCalled();
		rect = { top: 900, bottom: 965, height: 65 };
		watchers[0]?.notify();
		expect(widget.scrollIntoView).toHaveBeenCalledOnce();
		expect(watchers[0]?.disconnect).toHaveBeenCalled();
	});

	it("gives up after its limit, and stops when told to", () => {
		vi.useFakeTimers();
		try {
			const watchers = watchingSizes();
			const widget = placed(900, 900);
			revealOnceDrawn(widget);
			vi.advanceTimersByTime(DRAW_WAIT_MS);
			expect(watchers[0]?.disconnect).toHaveBeenCalled();
			const other = placed(900, 900);
			const stop = revealOnceDrawn(other);
			stop();
			expect(watchers[1]?.disconnect).toHaveBeenCalled();
			expect(other.scrollIntoView).not.toHaveBeenCalled();
		} finally {
			vi.useRealTimers();
		}
	});

	it("reveals at once where the browser cannot watch a size", () => {
		vi.stubGlobal("ResizeObserver", undefined);
		const widget = placed(900, 900);
		revealOnceDrawn(widget);
		expect(widget.scrollIntoView).toHaveBeenCalledOnce();
	});
});
