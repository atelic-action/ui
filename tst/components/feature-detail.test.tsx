import { render } from "@testing-library/react";
import { FeatureDetail } from "../../src/sections/FeatureDetail";

const wrap = (ui: React.ReactElement) => render(ui);

describe("FeatureDetail heading above", () => {
	it("renders no points column when there are no ticks and no link", () => {
		const { container } = wrap(<FeatureDetail heading="above" title="Roofs" />);
		expect(container.querySelector(".feature-detail-points")).toBeNull();
		expect(container.querySelector(".feature-detail-media")).not.toBeNull();
	});

	it("renders the points column when there are ticks", () => {
		const { container } = wrap(<FeatureDetail heading="above" title="Roofs" ticks={["One"]} />);
		expect(container.querySelector(".feature-detail-points")).not.toBeNull();
	});

	it("sets the points at the top unless asked to center them", () => {
		const top = wrap(<FeatureDetail heading="above" title="Roofs" ticks={["One"]} />);
		expect(top.container.querySelector(".feature-detail-centered")).toBeNull();
		const centered = wrap(
			<FeatureDetail heading="above" align="center" title="Roofs" ticks={["One"]} />,
		);
		expect(
			centered.container.querySelector(".heading-above.feature-detail-centered"),
		).not.toBeNull();
	});
});
