import { ReviewCarousel } from "../../src/sections";

/*
 * A site keeps a page's props in a content object declared without a type
 * and spreads it into the component, so every value widens: `0` to
 * `number`, `false` to `boolean`, a string literal to `string`. The no cap
 * value of `quoteLines` has to survive that widening.
 */
const review = { score: "4.9", items: [], quoteLines: 0 };

export const WholeQuotes = () => <ReviewCarousel {...review} />;
