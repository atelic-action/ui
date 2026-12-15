import { createElement } from "react";
import type {
	BlogIndexItem,
	BlogPostDoc,
	ComparisonRow,
	Credential,
	FAQCategory,
	FeatureCard,
	GalleryPhoto,
	HighlightGridItem,
	LegalDoc,
	LocationEntry,
	ProcessStep,
	ProfileItem,
	ReviewItem,
	ScheduleConfig,
	SiteConfig,
} from "../../src/sections";
import { site } from "./bakery";

/*
 * The sections' own data, in Kestrel Hollow Bakehouse's world
 * (fixtures/bakery.ts). Every name, number, address, review, and host is
 * made up: phones are 555-01xx, hosts sit on example.com, and Fairhaven and
 * its neighborhoods are no real place. Pictures are the generated shapes in
 * stories/public/images/sections/.
 */

/** An answer as one paragraph (the file is plain TypeScript, so no JSX). */
const para = (text: string) => createElement("p", null, text);

/** A picture of this group's, at the root the static folder serves. */
export const image = (name: string) => `/images/sections/${name}.svg`;

/**
 * Where the live map embed loads from in a story: a local stand in page, so
 * pressing the facade never reaches a real map service.
 */
export const mapEmbedStandIn = "/images/sections/map-embed.html";

/**
 * A stand in for a vendor's embedded tool script (`EmbeddedScriptFrame`),
 * served from this group's folder so a story never reaches a real vendor.
 * It mounts an iframe into the element named by `mount`, after `delay`
 * milliseconds, or never with `never`; each story passes its own `story`
 * so its script is a tag of its own.
 */
export const embeddedWidget = (query: Record<string, string>) =>
	`/images/sections/embedded-widget.js?${new URLSearchParams(query)}`;

/** The bakery with no map screenshot but a live embed, so the map shows its click to load facade. */
export const siteWithEmbed: SiteConfig = {
	...site,
	mapImage: undefined,
	mapEmbedURL: mapEmbedStandIn,
};

/** The bakery with neither a screenshot nor an embed: no map at all. */
export const siteWithoutMap: SiteConfig = {
	...site,
	mapImage: undefined,
	mapEmbedURL: undefined,
	mapLinkURL: undefined,
};

/** A long unbroken word, the kind that pushes a narrow column wider than a phone. */
export const unbroken = "Sauerteigbrotbackstubenmeisterschaftswettbewerb";

/** A long unbroken address, the other kind. */
export const longEmail = "wholesale.standing.orders.and.cafe.accounts@kestrelhollow.example.com";

export const reviews: ReviewItem[] = [
	{
		quote:
			"The morning bun is the best thing I eat all week. I time my Saturday run so it ends at their door.",
		by: "Priya N.",
		detail: "Regular since 2019",
		rating: 5,
		date: "2026-09-14",
		sourceURL: "https://reviews.example.com/1",
		tags: ["Pastry"],
	},
	{
		quote:
			"Ordered a birthday cake two days out and they still fit us in. It was gone before the candles were cold.",
		by: "Marcus T.",
		rating: 5,
		date: "2026-08-02",
		sourceURL: "https://reviews.example.com/2",
		tags: ["Cakes"],
	},
	{
		quote:
			"Country sourdough with a crust that actually crackles. The line on Saturdays is long, but it moves, and the staff hand out heels of bread while you wait. I have tried to make this loaf at home for two years and have not come close; at this point I have accepted that some things are better bought from people who wake up at three in the morning to do them properly.",
		by: "Dana R.",
		rating: 4,
		date: "2026-06-21",
		tags: ["Bread"],
	},
	{
		quote:
			"They carry our cafe every morning before we open. Never a late delivery in three years.",
		by: "Owen at Lantern Coffee",
		detail: "Wholesale customer",
		date: "2026-05-10",
		tags: ["Wholesale"],
	},
];

/** A review past the carousel's longest step (420 characters), for the compact quote size. */
export const longestReview: ReviewItem = {
	quote:
		"We moved to Fairhaven in the spring and asked the neighbors where to buy bread. Every one of them said Kestrel Hollow before we finished the question. Six months on, the Saturday loaf is a ritual: the walk down Alder Street, the line that moves faster than it looks, the heel of the morning bake someone hands you while you wait, and the cardboard box of buns that never quite makes it home intact. The seeded rye on Thursdays is the best bread I have eaten outside of a trip abroad, and the cake they made for our daughter's birthday on two days' notice is still talked about at school.",
	by: "Hannah and Felix O.",
	detail: "New to the Riverside blocks",
	rating: 5,
	date: "2026-10-30",
	sourceURL: "https://reviews.example.com/5",
	tags: ["Bread", "Cakes"],
};

/** One invented review for the paged wall: a name, a quote, a date, and a tag. */
const extra = (by: string, quote: string, date: string, tag: string, n?: number): ReviewItem => ({
	quote,
	by,
	rating: 5,
	date,
	tags: [tag],
	...(n ? { sourceURL: `https://reviews.example.com/${n}` } : {}),
});

/**
 * Twenty six reviews, the four above and twenty two more, for a wall paged
 * by rows: three presses on a tablet's two across, two on a desktop's
 * three. Ten are Bread, eight Pastry, five Wholesale, and three Cakes.
 */
export const manyReviews: ReviewItem[] = [
	...reviews,
	extra("Lena V.", "The seeded rye toasts like nothing else in town.", "2026-10-28", "Bread", 6),
	extra(
		"Theo B.",
		"Kouign amann on a Sunday is the whole reason I get up.",
		"2026-10-21",
		"Pastry",
		7,
	),
	extra(
		"Ruth A.",
		"Their focaccia fed a table of twelve and nobody left a crumb.",
		"2026-10-12",
		"Bread",
	),
	extra(
		"Sam K.",
		"We switched our cafe's bread to them and our regulars noticed in a week.",
		"2026-10-03",
		"Wholesale",
		8,
	),
	extra("Ines F.", "The pear tart is gone by ten, so I am there by nine.", "2026-09-27", "Pastry"),
	extra(
		"Gus M.",
		"A baguette with a crust that shatters and a crumb that does not.",
		"2026-09-19",
		"Bread",
		9,
	),
	extra(
		"Yara P.",
		"Our wedding cake was the best thing at the wedding, and the band was good.",
		"2026-09-08",
		"Cakes",
	),
	extra("Noor H.", "The rye starter they sold me is still alive a year on.", "2026-08-30", "Bread"),
	extra(
		"Cal D.",
		"Croissants that leave flakes all down your coat, as they should.",
		"2026-08-22",
		"Pastry",
		10,
	),
	extra("Bea S.", "Standing order every morning, never short a loaf.", "2026-08-14", "Wholesale"),
	extra(
		"Ezra L.",
		"The country loaf keeps three days on the counter and is still good toast.",
		"2026-07-30",
		"Bread",
	),
	extra(
		"Mae W.",
		"Cardamom buns worth the drive from the far side of Fairhaven.",
		"2026-07-19",
		"Pastry",
		11,
	),
	extra(
		"Ollie R.",
		"Bread so good I stopped baking my own, and I was proud of mine.",
		"2026-07-07",
		"Bread",
	),
	extra(
		"Juno T.",
		"They baked the cake for our shop's tenth year and it said so in icing.",
		"2026-06-29",
		"Cakes",
		12,
	),
	extra(
		"Ravi C.",
		"The danish are the right amount of sweet, which is not very.",
		"2026-06-11",
		"Pastry",
	),
	extra(
		"Ada N.",
		"Their sandwich loaves hold up to the lunch rush in our deli.",
		"2026-05-31",
		"Wholesale",
		13,
	),
	extra(
		"Milo G.",
		"The olive loaf is the one I bring to every dinner party.",
		"2026-05-22",
		"Bread",
	),
	extra(
		"Tess J.",
		"Morning buns warm from the oven at seven are worth the alarm.",
		"2026-05-03",
		"Pastry",
	),
	extra(
		"Hugo E.",
		"Our catering orders arrive early and counted right.",
		"2026-04-26",
		"Wholesale",
	),
	extra(
		"Iris Q.",
		"Plain white sandwich bread that tastes like something.",
		"2026-04-12",
		"Bread",
		14,
	),
	extra("Abe Z.", "The almond croissant is a meal, and I treat it as one.", "2026-03-28", "Pastry"),
	extra(
		"Vera K.",
		"A sourdough pan loaf that makes the best grilled cheese I know.",
		"2026-03-09",
		"Bread",
	),
];

export const faqCategories: FAQCategory[] = [
	{
		id: "ordering",
		title: "Ordering ahead",
		tabLabel: "Ordering",
		description: "Loaves, buns, and boxes held at the counter.",
		cta: { label: "Order for Saturday", href: "/order" },
		items: [
			{
				id: "order-cutoff",
				question: "When is the cutoff for a Saturday order?",
				answer: para("Friday at noon. Orders after that go to Sunday."),
				answerText: "Friday at noon. Orders after that go to Sunday.",
			},
			{
				id: "order-pay",
				question: "Do I pay when I order?",
				answer: para("No, you pay at pickup, by card or cash."),
				answerText: "No, you pay at pickup, by card or cash.",
				cta: { label: "See the pickup times", href: "/visit" },
			},
		],
	},
	{
		id: "cakes",
		title: "Cakes to order",
		tabLabel: "Cakes",
		description: "Birthdays, weddings, and the rest.",
		items: [
			{
				id: "cake-notice",
				question: "How much notice does a cake need?",
				answer: para("Two days for a round cake, two weeks for anything tiered."),
				answerText: "Two days for a round cake, two weeks for anything tiered.",
			},
			{
				id: "cake-allergens",
				question: "Can you bake without nuts?",
				answer: para("Yes. The kitchen handles nuts, so we cannot promise a trace free cake."),
				answerText: "Yes. The kitchen handles nuts, so we cannot promise a trace free cake.",
			},
		],
	},
	{
		id: "wholesale",
		title: "Wholesale",
		items: [
			{
				id: "wholesale-minimum",
				question: "Is there a minimum standing order?",
				answer: para("Twelve loaves a delivery, any mix."),
				answerText: "Twelve loaves a delivery, any mix.",
			},
		],
	},
];

export const locations: LocationEntry[] = [
	{
		name: "Alder Street",
		address: "418 Alder Street, Fairhaven CO 80000",
		hours: ["Tue to Fri · 07:00 to 15:00", "Sat and Sun · 08:00 to 14:00"],
		phoneDisplay: "(555) 555-0142",
		phoneE164: "+15555550142",
		mapLink: "https://maps.example.com/?q=418+Alder+Street",
		note: "The original, since 2014",
	},
	{
		name: "Lantern Square",
		address: "12 Lantern Square, Fairhaven CO 80000",
		hours: ["Wed to Sun · 08:00 to 13:00"],
		phoneDisplay: "(555) 555-0144",
		phoneE164: "+15555550144",
		mapLink: "https://maps.example.com/?q=12+Lantern+Square",
	},
];

export const credentials: Credential[] = [
	{ code: "CFH", title: "County food handler", detail: "Every baker on staff, renewed yearly" },
	{ code: "ORG", title: "Certified organic flour", detail: "From the Hollow Creek mill" },
	{ code: "BGA", title: "Bakers' Guild of Fairhaven" },
];

export const processSteps: ProcessStep[] = [
	{ title: "Mix at night", description: "The levain and the flour meet at ten." },
	{ title: "Rest till three", description: "A slow cold rise for the crust and the crumb." },
	{ title: "Bake at dawn", description: "Into the deck ovens before the doors open." },
];

export const features: FeatureCard[] = [
	{ num: "01", title: "Country sourdough", description: "The daily loaf, two days in the making." },
	{ num: "02", title: "Morning buns", description: "Cardamom and orange, gone by ten." },
	{ num: "03", title: "Cakes to order", description: "Two days' notice for a round cake." },
	{ num: "04", title: "Wholesale", description: "Delivered to cafes before they open." },
];

export const photos: GalleryPhoto[] = [
	{ src: image("loaves"), alt: "Loaves cooling on a rack", caption: "Tuesday's country loaves" },
	{ src: image("buns"), alt: "A tray of morning buns", caption: "Morning buns, before ten" },
	{ src: image("cake"), alt: "A birthday cake with three tiers", caption: "A cake to order" },
	{ src: image("rye"), alt: "Seeded rye sliced on a board", caption: "Thursday rye" },
	{ src: image("counter"), alt: "The front counter at opening", caption: "The counter at seven" },
	{ src: image("ovens"), alt: "The ovens at dawn", caption: "The deck ovens at dawn" },
];

export const profiles: ProfileItem[] = [
	{
		name: "Ines Varga",
		meta: "Head baker",
		blurb: "Mixes the levain every night and has not missed a Saturday since 2014.",
		image: { src: image("baker-ines"), alt: "Ines at the bench, shaping a loaf" },
		href: "/team/ines",
		linkLabel: "Meet Ines",
	},
	{
		name: "Theo Marsh",
		meta: "Pastry",
		blurb: "Rolls the morning buns and runs the laminating table.",
		image: { src: image("baker-theo"), alt: "Theo rolling dough for the buns" },
		href: "/team/theo",
	},
	{
		name: "Wren Calloway",
		meta: "Cakes",
		blurb: "Takes every cake order and decorates every one of them.",
		image: { src: image("baker-wren"), alt: "Wren piping a cake" },
	},
];

export const blogItems: BlogIndexItem[] = [
	{
		slug: "why-the-rye-rests",
		title: "Why our rye rests two days",
		description: "The seeded rye is baked on Tuesday and sold on Thursday, and that is the point.",
		publishedAt: "2026-10-14",
		readingMinutes: 5,
	},
	{
		slug: "the-saturday-line",
		title: "The Saturday line, explained",
		description: "What we bake, how much, and why it is gone by noon.",
		publishedAt: "2026-09-02",
		readingMinutes: 3,
	},
	{
		slug: "cardamom",
		title: "A note on cardamom",
		publishedAt: "2026-07-21",
	},
];

/** The journal's topics, in the order its page sets them. */
export const blogTopics = ["Bread", "Pastry", "The shop"];

/**
 * The journal in full: two posts on each topic, each with a subtitle, a
 * description, a reading time, and a picture, newest first within a topic.
 */
export const blogPosts: BlogIndexItem[] = [
	{
		slug: "why-the-rye-rests",
		title: "Why our rye rests two days",
		subtitle: "What happens between the oven and the counter",
		description:
			"The seeded rye is baked on Tuesday and sold on Thursday, and the wait is the point.",
		publishedAt: "2026-10-14",
		readingMinutes: 5,
		image: { src: image("rye"), alt: "Seeded rye sliced on a board" },
		topic: "Bread",
	},
	{
		slug: "feeding-the-starter",
		title: "Feeding the starter at ten",
		subtitle: "The levain's nightly routine",
		description: "Every loaf begins with the starter, fed each night before the dough is mixed.",
		publishedAt: "2026-09-28",
		readingMinutes: 4,
		image: { src: image("loaves"), alt: "Loaves cooling on a rack" },
		topic: "Bread",
	},
	{
		slug: "two-days-of-notice",
		title: "What two days of notice buys a cake",
		subtitle: "Ordering a round cake or a tiered one",
		description:
			"A round cake needs two days and a tiered one two weeks; here is where the time goes.",
		publishedAt: "2026-09-15",
		readingMinutes: 6,
		image: { src: image("cake"), alt: "A birthday cake with three tiers" },
		topic: "Pastry",
	},
	{
		slug: "cardamom",
		title: "A note on cardamom",
		subtitle: "Why the morning buns smell the way they do",
		description: "The cardamom in the morning buns is ground fresh every morning.",
		publishedAt: "2026-07-21",
		readingMinutes: 3,
		image: { src: image("buns"), alt: "A tray of morning buns" },
		topic: "Pastry",
	},
	{
		slug: "the-saturday-line",
		title: "The Saturday line, explained",
		subtitle: "What we bake, how much, and why it sells out",
		description: "Why the counter is bare by noon on a Saturday, and how to get a loaf anyway.",
		publishedAt: "2026-09-02",
		readingMinutes: 3,
		image: { src: image("counter"), alt: "The front counter at opening" },
		topic: "The shop",
	},
	{
		slug: "ten-years",
		title: "Ten years on Alder Street",
		subtitle: "The bakehouse turns ten",
		description: "A decade of dawn bakes, from one deck oven to three.",
		publishedAt: "2026-06-01",
		readingMinutes: 5,
		image: { src: image("ovens"), alt: "The ovens at dawn" },
		topic: "The shop",
	},
];

/** The bakehouse's pages lifted out as highlights: a picture, a line, and a page each. */
export const highlights: HighlightGridItem[] = [
	{
		eyebrow: "Bread",
		title: "Country sourdough",
		body: "The daily loaf, two days in the making.",
		meta: "Baked daily",
		image: { src: image("loaves"), alt: "Loaves cooling on a rack" },
		href: "/menu/bread/sourdough",
	},
	{
		eyebrow: "Pastry",
		title: "Morning buns",
		body: "Cardamom and orange, gone by ten.",
		meta: "Weekdays",
		image: { src: image("buns"), alt: "A tray of morning buns" },
		href: "/menu/pastry/buns",
	},
	{
		eyebrow: "Cakes",
		title: "Cakes to order",
		body: "Two days of notice for a round cake.",
		meta: "By order",
		image: { src: image("cake"), alt: "A birthday cake with three tiers" },
		href: "/menu/cakes",
	},
	{
		eyebrow: "Bread",
		title: "Thursday rye",
		body: "Seeded, rested two days, sliced to order.",
		meta: "Thursdays",
		image: { src: image("rye"), alt: "Seeded rye sliced on a board" },
		href: "/menu/bread/rye",
	},
	{
		eyebrow: "The shop",
		title: "Wholesale",
		body: "Delivered to cafes before they open.",
		meta: "Eleven cafes",
		image: { src: image("counter"), alt: "The front counter at opening" },
		href: "/wholesale",
	},
	{
		eyebrow: "The shop",
		title: "Visit the bakehouse",
		body: "The counter opens at seven on Alder Street.",
		meta: "Daily",
		image: { src: image("ovens"), alt: "The ovens at dawn" },
		href: "/visit",
	},
];

export const blogPost: BlogPostDoc = {
	title: "Why our rye rests two days",
	description: "The seeded rye is baked on Tuesday and sold on Thursday.",
	publishedAt: "2026-10-14",
	updatedAt: "2026-10-20",
	author: "Ines Varga",
	blocks: [
		{
			type: "p",
			text: "A rye loaf straight from the oven is still cooking inside. Cut it that day and the crumb is gummy; wait two days and it slices clean.",
		},
		{ type: "h", text: "What happens in the two days" },
		{
			type: "p",
			text: "The starches set, the moisture evens out from the crust to the middle, and the flavor deepens.",
		},
		{ type: "h", level: 3, text: "Why Thursday" },
		{
			type: "ul",
			items: ["Baked Tuesday at dawn", "Wrapped Wednesday", "On the counter Thursday"],
		},
		{
			type: "figure",
			src: image("rye"),
			alt: "Seeded rye sliced on a board",
			caption: "Thursday's rye, sliced",
			width: 800,
			height: 600,
		},
	],
};

export const legalDoc: LegalDoc = {
	title: "Privacy",
	lastUpdated: "2026-09-01",
	blocks: [
		{ type: "h", text: "What we collect" },
		{
			type: "p",
			text: "When you order ahead we keep your name, your email address, and what you ordered, so the order is waiting at the counter.",
		},
		{ type: "h", text: "What we never do" },
		{ type: "ul", items: ["Sell your details", "Send you mail you did not ask for"] },
		{
			type: "p",
			text: "THE SITE IS PROVIDED AS IS, WITHOUT WARRANTY OF ANY KIND, TO THE EXTENT THE LAW ALLOWS.",
		},
	],
};

export const comparisonRows: ComparisonRow[] = [
	{
		id: "speed",
		stage: "Phone speed",
		stageHref: "/glossary/speed",
		before: { grade: "D", points: ["Eight seconds to the menu"] },
		after: { grade: "A", points: ["Under two seconds", "No layout shift"] },
	},
	{
		id: "ordering",
		stage: "Ordering ahead",
		before: { grade: "C", points: ["A phone number only"] },
		after: { grade: "A", points: ["One tap to the order form"] },
	},
	{
		id: "hours",
		stage: "Hours",
		before: { grade: "B", points: ["Listed, in a picture"] },
		after: { grade: "B", points: ["Listed as text"] },
	},
	{
		id: "reviews",
		stage: "Reviews",
		before: { grade: "not measured", points: ["No reviews on the site"] },
		after: { grade: "A", points: ["The Google rating, linked"] },
	},
];

export const marqueeItems = [
	"County food handler",
	"Certified organic flour",
	"Bakers' Guild of Fairhaven",
	"Fairhaven Gazette, best bun",
	"Since 2014",
];

/**
 * The bakehouse's schedule request: a consultation for a wedding cake or an
 * event's catering, at the couple's venue or by phone. A tasting for a group
 * is a visit only, and a fondant cake starts with a call, so the stories show
 * both ways a request narrows to one. Today is pinned in the stories to
 * Wednesday, November 25, 2026, the day before Thanksgiving, so the first day
 * offered is Monday, November 30.
 */
export const schedule: ScheduleConfig = {
	kinds: [
		{ id: "wedding", label: "A wedding cake", materials: true, visit: 60, call: 30 },
		{ id: "catering", label: "Catering for an event", visit: 30, call: 20 },
		{
			id: "tasting",
			label: "A tasting for a group",
			visit: 60,
			note: "A tasting starts with a visit, so we can bring the samples.",
		},
	],
	materials: [
		{ id: "buttercream", label: "Buttercream" },
		{ id: "naked", label: "Naked cake" },
		{ id: "fondant", label: "Fondant", only: "call", note: "A fondant cake starts with a call." },
		{ id: "unsure", label: "Not sure" },
	],
	materialLabel: "Cake style",
	hours: { open: "08:00", close: "17:00" },
	timeZone: "America/Denver",
	confirmWithin: "2 business days",
	phone: { e164: "+15555550142", display: "(555) 555-0142" },
	modes: {
		visit: {
			label: "At your venue",
			line: "We come out and look at the space.",
			long: "A visit at your venue",
			next: "We come out at the confirmed time and look at the space.",
		},
	},
	source: {
		label: "How did you hear about us?",
		options: [
			"Google",
			"A friend or a guest",
			"Instagram",
			{ label: "Our venue", detail: { label: "Which venue?", placeholder: "The venue's name" } },
			{ label: "Other", detail: { label: "Where did you hear?" } },
		],
	},
};

/** The day the schedule stories are pinned to. */
export const scheduleToday = "2026-11-25";

/**
 * The bakehouse's proof facts, figure over label, for a ProofStrip or a
 * Marquee of ProofFacts (the rating's stars are added in the story, since
 * this file holds no JSX).
 */
export const proofFacts = [
	{ value: "Since 2014", label: "On Alder Street" },
	{ value: "1,200 loaves", label: "Baked every week" },
	{ value: "11 cafes", label: "Carry the morning bake" },
	{ value: "Two days", label: "Notice for a cake" },
];

/** The longest proof facts a row is likely to carry. */
export const longProofFacts = [
	{ value: "Since 2014", label: "On Alder Street, by the old mill and the ferry landing" },
	{ value: "1,200 loaves", label: "Baked every week in the back of the shop, before dawn" },
	{ value: "Eleven cafes", label: "Carry the morning bake across the whole of Fairhaven" },
	{ value: "Two days", label: "Notice for a cake, three for a tiered wedding cake" },
	{ value: "Stone milled", label: "Flour from the Birchmoor mill, ground the week it is baked" },
];

/** Two marks a business might be licensed to show, at different shapes. */
export const marks = [
	{
		src: image("mark-guild"),
		alt: "Guild of Master Bakers, certified member",
		width: 300,
		height: 120,
	},
	{ src: image("mark-grain"), alt: "Whole Grain Council, stamped", width: 200, height: 120 },
];
