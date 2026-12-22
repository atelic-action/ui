import type { ReactNode } from "react";
import { BlogIndex, type BlogIndexItem, type BlogIndexProps } from "./BlogIndex";
import { JumpRail } from "./JumpRail";
import { firstBandGround, ResourceBrowser, type ResourceBrowserHero } from "./ResourceBrowser";

export interface BlogBrowserProps
	extends Pick<
		BlogIndexProps,
		| "basePath"
		| "columns"
		| "visibleRows"
		| "showAllLabel"
		| "showFewerLabel"
		| "descriptions"
		| "minutesLabel"
	> {
	/**
	 * How the posts are set: `cards` (the default here) a grid of cards, each
	 * picture over its words; `rows` one wide card a post; `list` a plain
	 * stack of words. Every post on the page takes the one shape.
	 */
	layout?: BlogIndexProps["layout"];
	/**
	 * The ground of the posts, or of the first topic's band when the posts
	 * are grouped; the bands after it alternate. Defaults to the ground
	 * `firstBandGround` gives for the opener's: the page surface, `default`,
	 * unless the opener wears it (`hero.surface` of `default`), when it is
	 * `alt`, so the posts never sit on the opener's ground. Set, it is used as
	 * given.
	 */
	surface?: BlogIndexProps["surface"];
	/**
	 * The page opener over the search: the page's one `h1`, a line under it,
	 * and its ground (`surface`, `alt` unless set) and kicker rule
	 * (`eyebrowRule`, drawn unless false), as `PageHero` takes them.
	 */
	hero: ResourceBrowserHero;
	/**
	 * Anything set between the opener and the page's body, such as a row of
	 * proof (a `Marquee` of `ProofFact`s). It shows whatever is searched,
	 * and it is not a band: the body's first band takes the ground
	 * `firstBandGround` gives whether this is filled or not. A strip here
	 * that should stand apart from that band sets its own ground (`Marquee`'s
	 * `surface`). Left out, nothing is drawn.
	 */
	afterHero?: ReactNode;
	/** Every post, in the order the page shows them with no search. */
	items: BlogIndexItem[];
	/**
	 * The blog's topics, in the order the page sets them. Given, the posts
	 * are grouped under their topics, each group a band with the topic as its
	 * heading, and a sticky row of the topics jumps between them. A post
	 * whose topic is not listed shows in a last group under `otherLabel`.
	 * Left out, the posts are one list.
	 */
	topics?: string[];
	/** The heading over the posts whose topic is not in `topics`. Defaults to "Other". */
	otherLabel?: string;
	/** The topic row's accessible name. Defaults to "Topics". */
	topicsLabel?: string;
	/** The field's hint while it is empty. */
	searchPlaceholder?: string;
	/** The field's accessible name. Defaults to "Search posts". */
	searchLabel?: string;
	/** The clear button's accessible name. Defaults to "Clear search". */
	clearLabel?: string;
	/** The list's accessible name when the posts are one list. Defaults to "Posts". */
	listLabel?: string;
	/** What shows when a search matches no post. Defaults to a plain line naming what was typed. */
	empty?: (query: string) => ReactNode;
	/**
	 * Loads the first post's picture at once and at high fetch priority: on
	 * a phone it sits under the opener and is the largest thing painted
	 * first. Only that one picture; every other post's waits until it nears
	 * the screen. Defaults to true.
	 */
	leadPriority?: boolean;
}

/** A search reads a post's title, subtitle, description, and topic. */
const searchText = (item: BlogIndexItem) => [
	item.title,
	item.subtitle,
	item.description,
	item.topic,
];

/**
 * Each topic's anchor: its words in lower case, joined by hyphens, with a
 * number added whenever an earlier topic already took those words (two that
 * differ only in punctuation, or two in a script the anchor cannot carry).
 */
function anchors(topics: string[]): string[] {
	const taken = new Set<string>();
	return topics.map((topic) => {
		const slug =
			topic
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, "-")
				.replace(/^-|-$/g, "") || "topic";
		let id = `topic-${slug}`;
		for (let n = 2; taken.has(id); n++) id = `topic-${slug}-${n}`;
		taken.add(id);
		return id;
	});
}

/**
 * A blog's own page: the opener, a search over the posts, and the posts in
 * one shape. It is `ResourceBrowser` holding `BlogIndex`, so it is the same
 * page a help page of questions sits on, with posts in place of questions.
 * With `topics` the posts are grouped as a help page's questions are: a
 * sticky row of the topics under the opener, and a band of posts under each
 * topic's heading, the bands alternating their grounds from one the opener
 * does not wear (`firstBandGround`). A search hides the
 * posts that do not match and the topics it leaves empty, and while it is
 * typed every match shows, none held behind the Show All button. The
 * first post's picture loads at once at high priority (`leadPriority`),
 * the rest as they near the screen.
 */
export function BlogBrowser({
	hero,
	afterHero,
	items,
	topics,
	topicsLabel = "Topics",
	otherLabel = "Other",
	layout = "cards",
	visibleRows,
	surface = firstBandGround(hero.surface),
	searchPlaceholder,
	searchLabel = "Search posts",
	clearLabel,
	listLabel = "Posts",
	empty,
	leadPriority = true,
	...index
}: BlogBrowserProps) {
	return (
		<ResourceBrowser
			hero={hero}
			afterHero={afterHero}
			items={items}
			searchText={searchText}
			searchPlaceholder={searchPlaceholder}
			searchLabel={searchLabel}
			clearLabel={clearLabel}
			empty={empty}
		>
			{(matches, query) => {
				const rows = query ? undefined : visibleRows;
				// No topics named, or an empty list of them, is one plain list.
				if (!topics?.length) {
					return (
						<BlogIndex
							{...index}
							items={matches}
							layout={layout}
							visibleRows={rows}
							surface={surface}
							ariaLabel={listLabel}
							leadPriority={leadPriority}
						/>
					);
				}
				// A topic named twice is one topic.
				const listed = [...new Set(topics)];
				// The anchors are worked out over every group, showing or not, so a search never moves one.
				const ids = anchors([...listed, otherLabel]);
				const groups = [
					...listed.map((topic, at) => ({
						title: topic,
						id: ids[at],
						posts: matches.filter((item) => item.topic === topic),
					})),
					// The posts with no topic, or one the page does not list, under a heading of their own.
					{
						title: otherLabel,
						id: ids[listed.length],
						posts: matches.filter((item) => !item.topic || !listed.includes(item.topic)),
					},
				].filter((group) => group.posts.length > 0);
				// The bands alternate from the first one's ground, so no two in a row wear the same one.
				const ground = (at: number) =>
					(at % 2 === 0) === (surface === "default") ? "default" : "alt";
				return (
					<>
						<JumpRail
							ariaLabel={topicsLabel}
							items={groups.map((group) => ({ id: group.id, label: group.title }))}
						/>
						{groups.map((group, at) => (
							<BlogIndex
								{...index}
								key={group.id}
								id={group.id}
								className="blog-topic"
								title={group.title}
								items={group.posts}
								layout={layout}
								visibleRows={rows}
								surface={ground(at)}
								leadPriority={leadPriority && at === 0}
							/>
						))}
					</>
				);
			}}
		</ResourceBrowser>
	);
}
