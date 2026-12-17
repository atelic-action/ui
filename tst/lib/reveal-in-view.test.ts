import { revealInView } from "../../src/lib/revealInView";

/** An element drawn from `top` to `bottom` on a screen 800 tall, with the scroll margins given. */
function placed(top: number, bottom: number, margins = { top: "0px", bottom: "0px" }) {
	const element = document.createElement("div");
	element.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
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
		expect(element.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", behavior: "instant" });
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
