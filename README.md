# @atelic-action/ui

Shared UI for the Atelic templates: the site chrome (header, menu, footer, sticky CTA bar, and closing bar), the not found page and the routing that keeps it alive, the scroll spy hook, and the one base stylesheet. The marketing and artifact templates install it instead of carrying their own copies, so a chrome fix lands once and every site picks it up with `bun update @atelic-action/ui --latest`.

The package ships source, not a build. Its TSX and CSS arrive as written and compile inside each site's own Vite. The one exception is the access gate's server side, which ships compiled (see [The Access Gate](#the-access-gate)).

## Where a Contract Lives

A component's props, a config's keys, a function's parameters, and the defaults of each are written beside the code, never in this README, with one exception named below: on the type, in the doc comment over each prop or key with its default stated there, and in the doc comment on the component or function, which says what it is for and how it behaves. Each component's page in [the Storybook](https://ui.atelic.me) is built from those comments, and its stories show it working. This README holds what the code cannot say: how to install the package, how its parts fit together, and why they are built as they are. Where a section here names a piece, it names the file to read for the contract. The exception is the theme: the [Theme](#theme) and [Tokens](#tokens) tables are the theme contract, since a token is CSS with no type to carry it, and `tst/theme-contract.test.ts` holds them to the sheets.

## Component Index

Every export, grouped by the entry it is imported from. The Storybook column links the docs page on [ui.atelic.me](https://ui.atelic.me), the package's Storybook, that shows it; none marks an export that draws nothing. The composed documents (the writeup, the read, the monthly page, the note, and the sealed document) are not here: since 2.0.0 they live in [`@atelic-action/artifact`](https://github.com/atelic-action/artifact), which builds them from the pieces this package exports.

| Export | Entry | What It Is For | Storybook |
|---|---|---|---|
| `SiteHeader` | `@atelic-action/ui/chrome` | Is the fixed bar at the top of every marketing page, carrying the brand, the navigation, and the call to action. | [Chrome/SiteHeader](https://ui.atelic.me/?path=/docs/chrome-siteheader--docs) |
| `SiteMenu` | `@atelic-action/ui/chrome` | Is the phone's full screen menu, opened from the header's burger, for the navigation that does not fit in the bar. | [Chrome/SiteMenu](https://ui.atelic.me/?path=/docs/chrome-sitemenu--docs) |
| `ContactDock` | `@atelic-action/ui/chrome` | Keeps a way to reach the business floating within reach on every page, for a site that wants contact one press away. | [Chrome/ContactDock](https://ui.atelic.me/?path=/docs/chrome-contactdock--docs) |
| `Footer` | `@atelic-action/ui/chrome` | Ends a marketing page with the brand, hours, contact details, and links; it is the one footer shape every site wears. | [Chrome/Footer](https://ui.atelic.me/?path=/docs/chrome-footer--docs) |
| `ClosingBar`, `Copyright`, `Credit` | `@atelic-action/ui/chrome` | Closes every page with a thin line whose two sides each take anything, by default the copyright and the credit. | [Chrome/ClosingBar](https://ui.atelic.me/?path=/docs/chrome-closingbar--docs) |
| `StickyCTABar` | `@atelic-action/ui/chrome` | Keeps the call to action and a call button in reach at the foot of a phone's screen. | [Chrome/StickyCTABar](https://ui.atelic.me/?path=/docs/chrome-stickyctabar--docs) |
| `BrandLockup` | `@atelic-action/ui/chrome` | Shows whose site or document this is, as the mark and name that link home. | [Chrome/BrandLockup](https://ui.atelic.me/?path=/docs/chrome-brandlockup--docs) |
| `SkipLink` | `@atelic-action/ui/chrome` | Lets a keyboard user jump past the header straight to the page's content. | [Chrome/SkipLink](https://ui.atelic.me/?path=/docs/chrome-skiplink--docs) |
| `Brand`, `BrandLogo`, `CallToAction`, `HoursRow`, `MenuContact`, `NavLink`, `NavPanelSection`, `NavGroupColumn`, `NavGroupLink`, `NavGroupChildLink`, `NavPictureSection`, `NavIconRowsSection`, `NavIconRow`, `NavIcon`, `NavCardsSection`, `NavCard`, `NavFeature`, `HeaderPhone`, `SiteMenuSurface`, `MenuBurgerStyle`, `FooterHoursPlacement`, `ContactDockConfig`, `ContactDockItem`, `ContactDockIcon`, `Phone`, `PostalAddress`, `SiteLink`, `SocialLink`, `PageStop`, `FooterColumn`, `FooterColumnLink`, `FooterIcon` | `@atelic-action/ui/chrome` | The shapes the chrome renders from. | none |
| `NotFound` | `@atelic-action/ui/components` | Is the body of the page an unknown address lands on, steering a visitor toward the pages they likely wanted. | [Components/NotFound](https://ui.atelic.me/?path=/docs/components-notfound--docs) |
| `Checklist` | `@atelic-action/ui/components` | Lists checks that each passed or failed, when a reader needs to see what is in order and what is not. | [Components/Checklist](https://ui.atelic.me/?path=/docs/components-checklist--docs) |
| `IconList` | `@atelic-action/ui/components` | Lists short items marked by icons instead of bullets, when the icon says something a bullet would not; see `TickList` for plain checks. | [Components/IconList](https://ui.atelic.me/?path=/docs/components-iconlist--docs) |
| `DataTable` | `@atelic-action/ui/components` | Compares rows across several facts, sortable, when a list is too wide for cards. | [Components/DataTable](https://ui.atelic.me/?path=/docs/components-datatable--docs) |
| `Hint` | `@atelic-action/ui/components` | Explains a term or a table heading in a short bubble, without sending the reader elsewhere. | [Components/Hint](https://ui.atelic.me/?path=/docs/components-hint--docs) |
| `ReportCard` | `@atelic-action/ui/components` | Summarizes a set of grades by group in one card, each row linking to the section that explains it. | [Components/ReportCard](https://ui.atelic.me/?path=/docs/components-reportcard--docs) |
| `reportCardLabels`, `ReportCardLabels` | `@atelic-action/ui/components` | The words a screen reader hears around a report card's letters by default, and their type. | none |
| `Rank` | `@atelic-action/ui/components` | Shows a ranking, a place in an answer, or a dash in a table cell, with its badge toned by what it means. | [Components/Rank](https://ui.atelic.me/?path=/docs/components-rank--docs) |
| `StatRow` | `@atelic-action/ui/components` | Shows a row of headline figures with their period and change, at the top of a report or a dashboard. | [Components/StatRow](https://ui.atelic.me/?path=/docs/components-statrow--docs) |
| `Delta`, `DeltaProps` | `@atelic-action/ui/components` | Shows how far one figure moved and against what, as a line under a stat or alone in a table cell. | [Components/Delta](https://ui.atelic.me/?path=/docs/components-delta--docs) |
| `Callout` | `@atelic-action/ui/components` | Presents one finding, a title and an explainer in a tone, in a report or an app; it is not `CalloutPanel`, the business's headline claims. | [Components/Callout](https://ui.atelic.me/?path=/docs/components-callout--docs) |
| `Disclosure` | `@atelic-action/ui/components` | Folds away detail a reader may not need, as a document's native fold or as an app's controlled card. | [Components/Disclosure](https://ui.atelic.me/?path=/docs/components-disclosure--docs) |
| `MonthCalendar`, `MonthCalendarProps`, `MonthCalendarLabels` | `@atelic-action/ui/components` | Lets a visitor pick one day from the days a business works, as the When step of a request does. | [Components/MonthCalendar](https://ui.atelic.me/?path=/docs/components-monthcalendar--docs) |
| `MultiSelect`, `MultiSelectOption`, `MultiSelectProps` | `@atelic-action/ui/components` | Lets a reader tick any number of options from a list in a form or a filter, where a `Select` takes only one. | [Components/MultiSelect](https://ui.atelic.me/?path=/docs/components-multiselect--docs) |
| `Tabs`, `TabsItem` | `@atelic-action/ui/components` | Splits a page into panels behind a row of tabs when a reader needs one panel at a time, every panel staying in the page. | [Components/Tabs](https://ui.atelic.me/?path=/docs/components-tabs--docs) |
| `StackedBar` | `@atelic-action/ui/components` | Shows the parts of one whole as a single bar with a key, when each part's share matters; see `ColumnChart` for change over time. | [Components/StackedBar](https://ui.atelic.me/?path=/docs/components-stackedbar--docs) |
| `ColumnChart`, `comparisonGroups` | `@atelic-action/ui/components` | Compares one figure across periods in labeled groups, when a trend over time matters more than the parts of a whole; see `StackedBar`. | [Components/ColumnChart](https://ui.atelic.me/?path=/docs/components-columnchart--docs) |
| `ThresholdScale` | `@atelic-action/ui/components` | Shows where a reading falls against the lines that call it good, slow, or poor. | [Components/ThresholdScale](https://ui.atelic.me/?path=/docs/components-thresholdscale--docs) |
| `StarRating`, `describeStarRating` | `@atelic-action/ui/components` | Shows a rating in half stars, or takes one from the reader; see `StarRow` for a rating that is only shown. | [Components/StarRating](https://ui.atelic.me/?path=/docs/components-starrating--docs) |
| `GateLogin` | `@atelic-action/ui/components` | Is the access gate's sign in screen, asking for an email and sending a link. | [Components/GateLogin](https://ui.atelic.me/?path=/docs/components-gatelogin--docs) |
| `Watermark` | `@atelic-action/ui/components` | Stamps every page behind the access gate with the signed in reader's email, to mark it confidential. | [Components/Watermark](https://ui.atelic.me/?path=/docs/components-watermark--docs) |
| `readCookie`, `Tone` | `@atelic-action/ui/components` | The cookie reader the watermark uses, and the tone type. | none |
| `Button`, `PrimaryButton`, `SecondaryButton`, `Chip`, `Eyebrow`, `Lead`, `SectionHeading` | `@atelic-action/ui/primitives` | Draws any link or button a section needs in three looks and two sizes, when the page's call to action is not what is meant; for that use `PrimaryButton` and `SecondaryButton`. | [Primitives/Button](https://ui.atelic.me/?path=/docs/primitives-button--docs) |
| `SourceSelector`, `SourceSelectorProps`, `Source`, `SourceOption`, `SourceDetail` | `@atelic-action/ui/primitives`, `@atelic-action/ui/sections` | Asks a visitor how they heard about the business, in a form. | [Primitives/SourceSelector](https://ui.atelic.me/?path=/docs/primitives-sourceselector--docs) |
| `ChoiceCards`, `ChoiceCardsProps`, `ChoiceCardOption` | `@atelic-action/ui/primitives` | Lets a visitor choose one of two or three answers by seeing each whole, where a select would hide them. | [Primitives/ChoiceCards](https://ui.atelic.me/?path=/docs/primitives-choicecards--docs) |
| `Spinner`, `SpinnerProps` | `@atelic-action/ui/primitives` | Shows that something a site component waits on is on its way, as a turning ring with a hidden label. | [Primitives/Spinner](https://ui.atelic.me/?path=/docs/primitives-spinner--docs) |
| `AddressSearch`, `AddressProvider`, `AddressSuggestion`, `AddressParts`, `AddressSearchProps` | `@atelic-action/ui/primitives` | Lets a visitor type an address and pick it from suggestions, filling the street, city, state, and ZIP of a form. | [Primitives/AddressSearch](https://ui.atelic.me/?path=/docs/primitives-addresssearch--docs) |
| `googlePlacesProvider`, `GooglePlacesOptions`, `GoogleMapsAttribution`, `addressFromComponents`, `AddressComponent` | `@atelic-action/ui/primitives` | Supplies `AddressSearch` with Google's address suggestions from a key alone, and the credit Google's terms ask for. | [Primitives/AddressSearch](https://ui.atelic.me/?path=/docs/primitives-addresssearch--docs) |
| `PhoneLink`, `EmailLink`, `phoneHref`, `emailHref`, `PhoneLinkProps`, `EmailLinkProps` | `@atelic-action/ui/primitives` | Draws a phone number as a link that dials it, the one way the package does. | [Primitives/PhoneLink](https://ui.atelic.me/?path=/docs/primitives-phonelink--docs) |
| `toE164`, `isE164`, `isEmail`, `EMAIL_PATTERN` | `@atelic-action/ui/primitives` | The light checks the links and the contact form share on a phone number and an email address. | none |
| `contactProblems` | `@atelic-action/ui/scripts/contacts` | The build time check a site's own test runs on the phone numbers and addresses it passes as props. | none |
| `ExpandableText`, `ExpandableTextProps` | `@atelic-action/ui/primitives` | Keeps long text short by clamping it to a few lines behind Show more. | [Primitives/ExpandableText](https://ui.atelic.me/?path=/docs/primitives-expandabletext--docs) |
| `ScrollFade`, `ScrollFadeProps` | `@atelic-action/ui/primitives` | Holds text that may run long in a box of fixed greatest height, scrolling inside it rather than growing the page, for a card that must keep one height. | [Primitives/ScrollFade](https://ui.atelic.me/?path=/docs/primitives-scrollfade--docs) |
| `GradeChip`, `gradeLabel`, `WriteupGrade` | `@atelic-action/ui/artifact` | Shows a section's grade, A to D, as a colored chip wherever a document lists or heads a graded section. | [Artifact/GradeChip](https://ui.atelic.me/?path=/docs/artifact-gradechip--docs) |
| `SignOff`, `WriteupPerson` | `@atelic-action/ui/artifact` | Closes a document with the sender's script line, photo, name, role, and address. | [Artifact/SignOff](https://ui.atelic.me/?path=/docs/artifact-signoff--docs) |
| `Shot`, `WriteupShot` | `@atelic-action/ui/artifact` | Shows a screenshot of the owner's own screen in a document, opening the full picture, over a caption. | [Artifact/Shot](https://ui.atelic.me/?path=/docs/artifact-shot--docs) |
| `Paragraph`, `Runs`, `ArtifactAnchor`, `isEmpty`, `isQuery`, `ArtifactLink`, `ArtifactQuery`, `ArtifactRun`, `ArtifactParagraph` | `@atelic-action/ui/artifact` | Writes a document's paragraph from data, so a routine can supply its text, links, and search queries as JSON. | [Artifact/Paragraph](https://ui.atelic.me/?path=/docs/artifact-paragraph--docs) |
| `ArtifactShell` | `@atelic-action/ui/artifact` | Wraps every page of a document site in the header, skip link, closing bar, and watermark, so a page supplies only its content. | [Artifact/ArtifactShell](https://ui.atelic.me/?path=/docs/artifact-artifactshell--docs) |
| `AppErrorBoundary`, `ErrorFallback` | `@atelic-action/ui/artifact` | Guards a document site's routes so a crash shows a plain fallback instead of a blank page. | [Artifact/AppErrorBoundary](https://ui.atelic.me/?path=/docs/artifact-apperrorboundary--docs) |
| `buildPageHead`, `canonicalURL`, `newTabProps`, the `ArtifactConfig` types | `@atelic-action/ui/artifact` | A page's head, a link's new tab props, and a site's contract. | none |
| `whoIsReading` | `@atelic-action/ui/artifact` and `@atelic-action/ui/artifact/readers` | Who opened a document, by the email they signed in with, in source and built for what Node runs. | none |
| `Masthead`, `TitleCard`, `Footer`, `FailurePage` | `@atelic-action/ui/email` | Opens an email with the sender's wordmark row. | [Email/Masthead](https://ui.atelic.me/?path=/docs/email-masthead--docs) |
| `Card`, `Row`, `FoldRow`, `Eyebrow`, `SubEyebrow`, `Fold`, `BigFold` | `@atelic-action/ui/email` | Holds an email's rows in one bordered card, the container most of an email's sections sit in. | [Email/Card](https://ui.atelic.me/?path=/docs/email-card--docs) |
| `Item`, `TitleLine`, `Note`, `EmptyRow`, `Stat`, `StatsRow`, `List`, `ListRow`, `LeadRow`, `ReadBlock`, `Badge` | `@atelic-action/ui/email` | Is an email's general purpose row for one thing: a title and its key value, a line of facts, a sentence, and an optional fold and link. | [Email/Item](https://ui.atelic.me/?path=/docs/email-item--docs) |
| `Scoreboard`, `GroupRow`, `TargetRow`, `Bar`, `DayStrip` | `@atelic-action/ui/email` | Sets targets against what was logged, in groups, in an email. | [Email/Scoreboard](https://ui.atelic.me/?path=/docs/email-scoreboard--docs) |
| `RecordStack`, `RecordTimelineStrip`, `Records` | `@atelic-action/ui/email` | Lists records in an email one per row so they read on a phone, where a fixed column table would not fit. | [Email/RecordStack](https://ui.atelic.me/?path=/docs/email-recordstack--docs) |
| `RequestEmail`, `RequestEmailProps` | `@atelic-action/ui/email` | Confirms a visitor's schedule request to them by email, saying it arrived and is not a booked appointment. | [Email/RequestEmail](https://ui.atelic.me/?path=/docs/email-requestemail--docs) |
| `EmailThemeProvider`, `useEmailTheme`, `eyebrowStyle`, `accentInk`, `contrastRatio`, `wrapLong`, the plain text helpers (`recordStackText`, `recordTimelineSummary`, `wrap`, `textTable`, and the rest) | `@atelic-action/ui/email` | The email theme's palette context and the helpers its pieces share, with the plain text twin of every piece. | [Email/WeeklyReport](https://ui.atelic.me/?path=/docs/email-weeklyreport--docs) (the text twin) |
| `renderEmail`, `renderFailureEmail` | `@atelic-action/ui/email/render` | Renders the whole email document, and the failure page's. | [Email/WeeklyReport](https://ui.atelic.me/?path=/docs/email-weeklyreport--docs) |
| `atelicPalette`, `atelicFonts`, `toThemeCSS`, `themeTokenMap`, `Palette`, `Fonts` | `@atelic-action/ui/tokens` | The palette and font stacks, with no React. | none |
| `useScrollSpy` | `@atelic-action/ui/hooks` | Tells which section is in the reading band, for a page's stops or its jump rail. | [Chrome/SiteHeader](https://ui.atelic.me/?path=/docs/chrome-siteheader--docs) (the dark bar's stops) |
| `staticNotFoundRouting`, `StaticNotFoundOptions` | `@atelic-action/ui/routing` | The router options that keep a prerendered not found page alive. | none |
| `signToken`, `verifyToken`, `safeNext`, `needsSession` | `@atelic-action/ui/gate` | The access gate's tokens, the safe path after sign in, and the wall's test. | none |
| `POST`, `createRequestLink` | `@atelic-action/ui/gate/request-link` | The function that emails a sign in link. | none |
| `GET` | `@atelic-action/ui/gate/verify` | The function that turns a link into a session. | none |
| default, `createMiddleware` | `@atelic-action/ui/gate/middleware` | The middleware that holds a host behind the gate. | none |
| `artifactConfig`, `artifactPages` | `@atelic-action/ui/vite` | An artifact site's whole Vite configuration, and its page list. | none |
| `privateChunks`, `isPrivateContent`, `DOC_DIR` | `@atelic-action/ui/vite` and `@atelic-action/ui/vite/private-chunks` | The plugin that keeps private content behind the wall, with an entry of its own that loads neither optional peer. | none |
| `base.css`, `chrome.css`, `components.css`, `primitives.css`, `gate.css`, `artifact.css`, `star-rating.css` | `@atelic-action/ui/styles/*` | The stylesheets, imported in the order under [CSS Import Order](#css-import-order). | every section |
| `BlogBrowser`, `BlogBrowserProps` | `@atelic-action/ui/sections` | Is a blog's own page: the opener, a search over the posts, and the posts in one shape, grouped under their topics when the page names them. | [Sections/BlogBrowser](https://ui.atelic.me/?path=/docs/sections-blogbrowser--docs) |
| `BlogIndex` | `@atelic-action/ui/sections` | Lists a site's journal posts for its archive page, or a few of them in a band on another page, as a plain stack, rows, or a grid of cards. | [Sections/BlogIndex](https://ui.atelic.me/?path=/docs/sections-blogindex--docs) |
| `BlogPost` | `@atelic-action/ui/sections` | Shows one journal post with its headline, byline, and body. | [Sections/BlogPost](https://ui.atelic.me/?path=/docs/sections-blogpost--docs) |
| `Breadcrumbs` | `@atelic-action/ui/sections` | Shows where a page sits under the site, as a trail of links back up to the home page, in a full width band under the header. | [Sections/Breadcrumbs](https://ui.atelic.me/?path=/docs/sections-breadcrumbs--docs) |
| `CalloutPanel` | `@atelic-action/ui/sections` | Pulls a few short claims about the business onto a primary field after a section's copy. | [Sections/CalloutPanel](https://ui.atelic.me/?path=/docs/sections-calloutpanel--docs) |
| `CTASection`, `CTASectionImage` | `@atelic-action/ui/sections` | Closes a page with the site's primary action, the last section on every page. | [Sections/CTASection](https://ui.atelic.me/?path=/docs/sections-ctasection--docs) |
| `ComparisonTable` | `@atelic-action/ui/sections` | Shows before and after, graded row by row, when the change is the point. | [Sections/ComparisonTable](https://ui.atelic.me/?path=/docs/sections-comparisontable--docs) |
| `ContactForm` | `@atelic-action/ui/sections` | Lets a visitor send the business a message; use it for a plain request, and `ScheduleRequestForm` when they ask for a time. | [Sections/ContactForm](https://ui.atelic.me/?path=/docs/sections-contactform--docs) |
| `ContactFormAddress`, `ContactFormConsent`, `ContactFormLabels`, `ContactFormPlaceholders`, `ContactFormThanks`, `ContactFormValues`, `ContactFormField`, `isPhoneNumber`, `isZIP` | `@atelic-action/ui/sections` | The shapes the contact form's opt in props take, what a visitor wrote, and the form's default phone and ZIP checks. | none |
| `ContactFormSent`, `ContactThanksWords`, `ContactFormFailure` | `@atelic-action/ui/sections` | What the contact form hands its thanks and its failure callback beside the endpoint's words, and the type of the thanks's words. | none |
| `FormThanks`, `FormThanksProps`, `FormThanksAction`, `FormThanksRow` | `@atelic-action/ui/sections` | Thanks a visitor in a form's place once it is sent, with what they sent folded away, the steps that follow, and the buttons on; `ContactForm` and `ScheduleRequestForm` draw it. | [Sections/FormThanks](https://ui.atelic.me/?path=/docs/sections-formthanks--docs) |
| `StepForm`, `StepFormProps`, `StepFormSummaryRow`, `StepFormLabels` | `@atelic-action/ui/sections` | Is the shell a long form is built on when it is taken in steps, with a summary that stays in view; it owns no fields. | [Sections/StepForm](https://ui.atelic.me/?path=/docs/sections-stepform--docs) |
| `ScheduleRequestForm`, `ScheduleRequestFormProps`, `ScheduleRequestValues`, `ScheduleRequestField`, `ScheduleRequestLabels`, `ScheduleRequestAddress`, `ScheduleRequestConsent` | `@atelic-action/ui/sections` | Lets a visitor ask for a visit or a call at a time they choose, without booking one; use `ContactForm` for a plain message. | [Sections/ScheduleRequestForm](https://ui.atelic.me/?path=/docs/sections-schedulerequestform--docs) |
| `ScheduleConfig`, `ScheduleKind`, `ScheduleMaterial`, `ScheduleMode`, `ScheduleModeWords` | `@atelic-action/ui/sections`, `@atelic-action/ui/forms/schedule` | The one config a site states for its schedule request, read by the form and the endpoint. | none |
| `ContactInfoCard` | `@atelic-action/ui/sections` | Lists the direct ways to reach the business in a dark card, beside a contact page's form or at the edge of a section. | [Sections/ContactInfoCard](https://ui.atelic.me/?path=/docs/sections-contactinfocard--docs) |
| `ContactSection`, `ContactSectionProps` | `@atelic-action/ui/sections` | Is a contact page's body: the form beside the other ways to reach the business. | [Sections/ContactSection](https://ui.atelic.me/?path=/docs/sections-contactsection--docs) |
| `InfoRows`, `InfoRow`, `InfoRowAction`, `InfoRowIcon`, `InfoRowsProps` | `@atelic-action/ui/sections` | Lists places or offers as rows, a title over a few lines with one action, the way a map pack lists a place. | [Sections/InfoRows](https://ui.atelic.me/?path=/docs/sections-inforows--docs) |
| `CredentialList` | `@atelic-action/ui/sections` | Lists licenses, certifications, or registrations, each with its code, when a business must show it is qualified. | [Sections/CredentialList](https://ui.atelic.me/?path=/docs/sections-credentiallist--docs) |
| `ExpandList` | `@atelic-action/ui/sections` | Lists numbered steps or answers that fold out, when each has a body too long to show at once. | [Sections/ExpandList](https://ui.atelic.me/?path=/docs/sections-expandlist--docs) |
| `EmbeddedScriptFrame`, `EmbeddedScriptFrameProps`, `EmbedReadyMessage`, `EMBED_WAIT_MS` | `@atelic-action/ui/sections` | Hosts a vendor's embedded tool, such as a booking or quote widget, holding its space until the tool loads. | [Sections/EmbeddedScriptFrame](https://ui.atelic.me/?path=/docs/sections-embeddedscriptframe--docs) |
| `FAQBrowser` | `@atelic-action/ui/sections` | Is the help page of a business with many questions, searchable and grouped by category; for a short set of questions use `FAQList`. | [Sections/FAQBrowser](https://ui.atelic.me/?path=/docs/sections-faqbrowser--docs) |
| `FAQList`, `FAQListProps`, `FAQListItem`, `FAQRowLabels` | `@atelic-action/ui/sections` | Answers a page's common questions in a short list that folds open, with no numbers, where `FAQBrowser` would be a whole help page. | [Sections/FAQList](https://ui.atelic.me/?path=/docs/sections-faqlist--docs) |
| `FeatureDetail`, `FeatureDetailLink` | `@atelic-action/ui/sections` | Describes one feature or service at length, copy beside a photo; use `FeatureGrid` for several short ones side by side. | [Sections/FeatureDetail](https://ui.atelic.me/?path=/docs/sections-featuredetail--docs) |
| `FeatureGrid` | `@atelic-action/ui/sections` | Presents several offerings at a glance as numbered cards under a heading; use `FeatureDetail` to explain one at length. | [Sections/FeatureGrid](https://ui.atelic.me/?path=/docs/sections-featuregrid--docs) |
| `FullBleedVideo` | `@atelic-action/ui/sections` | Fills the width of a page with a silent looping clip, for atmosphere rather than information. | [Sections/FullBleedVideo](https://ui.atelic.me/?path=/docs/sections-fullbleedvideo--docs) |
| `Gallery` | `@atelic-action/ui/sections` | Shows a business's own work as a captioned grid of photos. | [Sections/Gallery](https://ui.atelic.me/?path=/docs/sections-gallery--docs) |
| `Hero` | `@atelic-action/ui/sections` | Opens the home page with the headline, the main actions, and trust figures; use `PageHero` on every other page. | [Sections/Hero](https://ui.atelic.me/?path=/docs/sections-hero--docs) |
| `HighlightGrid`, `HighlightGridProps`, `HighlightGridByColumns`, `HighlightGridByWidth`, `HighlightGridItem` | `@atelic-action/ui/sections` | Lifts out a few things side by side under an optional heading, such as related pages, recent posts, or the services under one, as a band of highlight cards that all take one shape. | [Sections/HighlightGrid](https://ui.atelic.me/?path=/docs/sections-highlightgrid--docs) |
| `HoursTable` | `@atelic-action/ui/sections` | Lists the week's opening hours, day by day. | [Sections/HoursTable](https://ui.atelic.me/?path=/docs/sections-hourstable--docs) |
| `JumpRail` | `@atelic-action/ui/sections` | Gives a long page a sticky row of tabs that scroll to its sections. | [Sections/JumpRail](https://ui.atelic.me/?path=/docs/sections-jumprail--docs) |
| `LegalPage` | `@atelic-action/ui/sections` | Renders a legal document, such as a policy or terms, from data, with its revision date first. | [Sections/LegalPage](https://ui.atelic.me/?path=/docs/sections-legalpage--docs) |
| `LinkColumns` | `@atelic-action/ui/sections` | Lists links in columns under a heading, such as the areas a business serves by region. | [Sections/LinkColumns](https://ui.atelic.me/?path=/docs/sections-linkcolumns--docs) |
| `LinkRow`, `LinkRowProps` | `@atelic-action/ui/sections` | Lists one place or page as a row with its figure at the end, such as an area a business serves and its count of orders, in a column or a grid of such rows. | [Sections/LinkRow](https://ui.atelic.me/?path=/docs/sections-linkrow--docs) |
| `LocationSection` | `@atelic-action/ui/sections` | Tells where a business with one address is, whom it serves, and when it is open, beside the map; use `Locations` for more than one address. | [Sections/LocationSection](https://ui.atelic.me/?path=/docs/sections-locationsection--docs) |
| `Locations` | `@atelic-action/ui/sections` | Shows a business with more than one address, a map beside a card for each. | [Sections/Locations](https://ui.atelic.me/?path=/docs/sections-locations--docs) |
| `LogoMarquee` | `@atelic-action/ui/sections` | Shows a set of short proofs (credentials, clients, press) a visitor should register without stopping to read each one. | [Sections/LogoMarquee](https://ui.atelic.me/?path=/docs/sections-logomarquee--docs) |
| `Marquee`, `MarqueeProps` | `@atelic-action/ui/sections` | Scrolls a row of anything (short facts, logos, lines, links) without end, for proof a visitor should register without stopping to read each item. | [Sections/Marquee](https://ui.atelic.me/?path=/docs/sections-marquee--docs) |
| `MapEmbed` | `@atelic-action/ui/sections` | Shows where the business is, as a map that loads only when asked. | [Sections/MapEmbed](https://ui.atelic.me/?path=/docs/sections-mapembed--docs) |
| `PageHero` | `@atelic-action/ui/sections` | Opens an interior page with its title and lead; use `Hero` on the home page. | [Sections/PageHero](https://ui.atelic.me/?path=/docs/sections-pagehero--docs) |
| `ProofStrip` | `@atelic-action/ui/sections` | Backs a page's opening claim with a row of short facts, right under the hero. | [Sections/ProofStrip](https://ui.atelic.me/?path=/docs/sections-proofstrip--docs) |
| `ProofFact`, `ProofFactProps` | `@atelic-action/ui/sections` | Shows one short proof fact, its figure over its label, wherever a row of proof is set: `ProofStrip` draws a row of them, and a `Marquee` scrolls them when each is put inside it. | [Sections/ProofFact](https://ui.atelic.me/?path=/docs/sections-prooffact--docs) |
| `PricingBand` | `@atelic-action/ui/sections` | Presents a price beside its pitch on a brand colored band, for information only; use `PricingCard` for a price a visitor books from. | [Sections/PricingBand](https://ui.atelic.me/?path=/docs/sections-pricingband--docs) |
| `PricingCard` | `@atelic-action/ui/sections` | Presents a price with what it buys and the action to book it, as a pricing page's centerpiece. | [Sections/PricingCard](https://ui.atelic.me/?path=/docs/sections-pricingcard--docs) |
| `ProcessSteps` | `@atelic-action/ui/sections` | Explains how the work goes in numbered steps beside a photo, so a visitor knows what happens after they ask. | [Sections/ProcessSteps](https://ui.atelic.me/?path=/docs/sections-processsteps--docs) |
| `ProfileCards` | `@atelic-action/ui/sections` | Introduces the people behind a business, each with a portrait and a short bio. | [Sections/ProfileCards](https://ui.atelic.me/?path=/docs/sections-profilecards--docs) |
| `relatedPosts` | `@atelic-action/ui/sections` | Picks the posts to show under one post: the others on its topic first, then the rest, each in the order given. | none |
| `firstBandGround` | `@atelic-action/ui/sections` | Gives the ground of the first band under a browser's opener, with or without a strip set under it, so a site can work out the ground its closing band takes. | none |
| `ResourceBrowser`, `ResourceBrowserProps`, `ResourceBrowserHero` | `@atelic-action/ui/sections` | Is a page of things to look through with a search over them, the page a help page of questions and a blog of posts both sit on. | [Sections/ResourceBrowser](https://ui.atelic.me/?path=/docs/sections-resourcebrowser--docs) |
| `RevealSlider` | `@atelic-action/ui/sections` | Compares two frames, such as before and after, by dragging a handle across them. | [Sections/RevealSlider](https://ui.atelic.me/?path=/docs/sections-revealslider--docs) |
| `ReviewCarousel` | `@atelic-action/ui/sections` | Shows a business's rating with one review at a time, for a page with room for a single quote; use `ReviewWall` for the full set. | [Sections/ReviewCarousel](https://ui.atelic.me/?path=/docs/sections-reviewcarousel--docs) |
| `ReviewWall` | `@atelic-action/ui/sections` | Shows every review on a page of its own, filterable, sortable, and a few rows at a time behind Load more when asked; use `ReviewCarousel` for a highlight on another page. | [Sections/ReviewWall](https://ui.atelic.me/?path=/docs/sections-reviewwall--docs) |
| `SplitSection` | `@atelic-action/ui/sections` | Sets two columns side by side, copy beside copy or a photo beside copy, for any section that is neither a grid nor a list. | [Sections/SplitSection](https://ui.atelic.me/?path=/docs/sections-splitsection--docs) |
| `SiteConfig` and its member types (`Density` among them), `Surface`, `formatClock`, `formatHoursRange`, `isClosed`, `isHoneypotFilled`, `trackEvent` | `@atelic-action/ui/sections` | The site contract the sections read, and the hours, honeypot, and lead event helpers. | none |
| `GridLayout`, `GridLayoutProps`, `GridLayoutByColumns`, `GridLayoutByWidth` | `@atelic-action/ui/primitives` | Sets any set of items in one aligned grid, when the items should line up in columns rather than wrap as they please. | [Primitives/GridLayout](https://ui.atelic.me/?path=/docs/primitives-gridlayout--docs) |
| `HighlightCard`, `HighlightCardProps` | `@atelic-action/ui/primitives` | Lifts out one thing (a finished piece of work, an article, an event) as a card, when a page shows a few of them side by side; `HighlightGrid` sets a band of them. | [Primitives/HighlightCard](https://ui.atelic.me/?path=/docs/primitives-highlightcard--docs) |
| `Bubble`, `ImageFrame`, `ProseBlocks`, `QuoteCard`, `StarRow`, `TickList` | `@atelic-action/ui/primitives` | Holds an icon or a step number in a round tile (`Bubble`), frames an image, sets prose (with its lists, links, and tables), a pull quote, a row of stars, and a tick list. | [Primitives/Bubble](https://ui.atelic.me/?path=/docs/primitives-bubble--docs) |
| `MarkRow`, `MarkRowProps`, `Mark` | `@atelic-action/ui/primitives` | Shows the marks a business has earned and is licensed to show (a certification, an accreditation, a membership), each whole and unaltered at one height. | [Primitives/MarkRow](https://ui.atelic.me/?path=/docs/primitives-markrow--docs) |
| `ImageSet`, `ImageSource` | `@atelic-action/ui/primitives`, `@atelic-action/ui/sections` | Gives a picture a set of widths, so a phone fetches a narrow cut and a wide screen a wide one. | none |
| `pictureSet`, `leadImage`, `leadPoster`, `frameSizes`, `PICTURE_FRAMES`, `PictureFrameName`, `PictureFrame`, `PictureBox`, `PictureDimensions`, `PictureSize`, `CUT_WIDTHS`, `NARROWEST_CUT`, `cutPath`, `cutOf`, `cutWidths`, `imageSources`, `middleSource` | `@atelic-action/ui/pictures` | Turns a picture into the set of widths a piece takes, from the sizes `atelic-picture-cuts` writes, so a site never writes its own resizing or `srcset` code; built, so a site's config can import it ([Cutting Pictures](#cutting-pictures)). | none |
| `SiteShell` | `@atelic-action/ui/chrome` | Wraps a whole marketing page in its header, footer, and the rest of the chrome; reach for it first, and for the pieces alone only when a page differs. | [Chrome/SiteShell](https://ui.atelic.me/?path=/docs/chrome-siteshell--docs) |
| `BasePathProvider`, `useBasePath`, `useWithBase`, `joinBase`, `stripBase`, `hasBase`, `normalizeBasePath` | `@atelic-action/ui/routing` | The base path a site is served under, read by every piece that builds a link. | none |
| `joinBase`, `stripBase`, `hasBase`, `normalizeBasePath` | `@atelic-action/ui/routing/base-path` | The same pure base path helpers, built, for what Node runs. | none |
| `marketingConfig` | `@atelic-action/ui/vite` | A marketing site's whole Vite configuration as one call. | none |
| `buildRelease`, `sentryUpload`, `SentryUpload`, `environmentPlugin` | `@atelic-action/ui/vite` | The commit a build is filed under, the source map upload's settings, and the plugin that names the build's environment for the browser. | none |
| `isMiss`, `MissMatch`, `CATCH_ALL_ROUTE_ID` | `@atelic-action/ui/routing` | Whether a router's matches are a miss, for a site's root route. | none |
| `routerErrorOptions`, `RouteErrorFallback`, `RouteErrorProps`, `reportRouteError` | `@atelic-action/ui/routing` | Is the page a router shows when a route crashes, in place of a blank screen. | [Routing/RouteErrorFallback](https://ui.atelic.me/?path=/docs/routing-routeerrorfallback--docs) |
| `startErrorReporting`, `logger`, `Logger`, `LogAttributes`, `LogLevel`, `LogValue`, `HeldLog`, `ErrorCatcherScript`, `ErrorCatcherScriptProps`, `errorCatcherScript`, `reportError`, `installCatcher`, `readCatcher`, `afterFirstPaint`, `throwLaunchCheck`, `LAUNCH_CHECK_MESSAGE` | `@atelic-action/ui/monitoring` | Error reporting in the browser: the inline early catcher, the start that loads the Sentry SDK after first paint, and the logger, whose every level writes a log line and whose `error` and `fatal` also raise an issue. | none |
| `logger`, `createLogger`, `ServerLoggerOptions`, `Logger`, `LogAttributes`, `LogLevel`, `LogValue`, `reportServerError`, `reportServerErrorLater`, `WaitUntilContext`, `refusalError`, `scrub`, `reportRefusedResponse`, `withErrorReporting`, `parseDSN`, `parseStack`, `buildEnvelope`, `visitorIP` | `@atelic-action/ui/monitoring/server` | Error reporting from a function or the middleware, built for what Vercel runs uncompiled, with the logger in the browser's shape. | none |
| `createContact`, `ContactOptions`, `ContactField`, `FieldKind`, `ContactFields`, `PLAIN_FIELDS`, `readFields`, `officeEmail`, `recipients`, `subjectText` | `@atelic-action/ui/forms/contact` | The contact form's endpoint as one call, a site naming its sender, its fields, and its destinations. | none |
| `turnstileGuard`, `Guard`, `GuardVerdict`, `GuardContext`, `TurnstileOptions`, `TURNSTILE_PRIVACY_NOTICE`, `TURNSTILE_PRIVACY_ADDENDUM_URL` | `@atelic-action/ui/forms/guard` | The spam check a submission passes before it is delivered, Cloudflare Turnstile's, and the privacy policy sentence it requires. | none |
| `receiptEmail`, `ReceiptOptions`, `noReplySender`, `receiptSender` | `@atelic-action/ui/forms/receipt` | The visitor's receipt, sent only behind a guard that passed. | none |
| `sourceField`, `Source`, `SourceOption`, `SourceDetail`, `sourceOptions`, `sourceLabels`, `sourceDetailFor` | `@atelic-action/ui/forms/source` | The Source Selector's settings, stated once, and the endpoint field its answer arrives as. | none |
| `createScheduleRequest`, `ScheduleRequestOptions`, `ScheduleFields`, `readScheduleRequest`, `officeScheduleEmail`, `scheduleRecipients`, `scheduleConfigProblems`, `requestEmail`, `ScheduleConfirmationOptions`, `RequestEmailLook`, the config types and helpers (`waysFor`, `modeFor`, `lengthWords`, `modeWords`) | `@atelic-action/ui/forms/schedule` | The schedule request's endpoint as one call, holding every request to the calendar again and sending the customer's confirmation. | none |
| `checkDay`, `firstDay`, `lastDay`, `isWorkingDay`, `addBusinessDays`, `federalHolidays`, `holidayOn`, `timeSlots`, `isOfferedTime`, `dayIn`, `zonedInstant`, `longDayLabel`, `clockLabel`, `CalendarRules` | `@atelic-action/ui/forms/calendar` | The calendar a schedule request is held to, pure and built. | none |
| `relay`, `Destination`, `DestinationResult`, `Submission`, `RelayOptions`, `RelayResult`, `Leg`, `down`, `refused`, `isTaken`, `legError` | `@atelic-action/ui/forms/relay` | Hands one submission to a list of destinations at once, and reports each that fails. | none |
| `resendDestination`, `ResendOptions`, `Email` | `@atelic-action/ui/forms/resend` | Email through Resend as a destination of the relay. | none |
| `sections.css` | `@atelic-action/ui/styles/sections.css` | Styles for everything under `sections`. | none |
| `AppProvider`, `AppConfigProvider`, `useAppConfig`, `useNav`, `useUser`, `configureApp`, `getAppConfig`, `AppConfig`, `NavItem`, `AppUser`, `Register` | `@atelic-action/ui/app` | Mounts once above an app's router to supply the shell's config, its query client, and the toaster that mutations report through. | [App/AppProvider](https://ui.atelic.me/?path=/docs/app-appprovider--docs) |
| `AppLayout`, `AppPage`, `AppPageToolbar`, `Breadcrumbs`, `SectionCards`, `DesktopRail`, `MobileTabBar`, `MobileMenu`, `UserMenu`, `PageSkeleton`, `PageError`, `ActionButton`, `FormActionButtons`, `activeSection` | `@atelic-action/ui/app` | Wraps every page of a signed in app in its navigation, so a page supplies only its content. | [App/AppLayout](https://ui.atelic.me/?path=/docs/app-applayout--docs) |
| `AuthGuard`, `ErrorFallback`, `GoogleGlyph`, `useAuthStore`, `useUnitsStore`, `apiFetch`, `publicFetch`, `session`, the hooks and the wire types | `@atelic-action/ui/app` | Keeps a signed out visitor off every route that needs a session by sending them to the sign in page. | [App/AuthGuard](https://ui.atelic.me/?path=/docs/app-authguard--docs) |
| The shadcn kit (`Button`, `Dialog`, `Select`, `OptionSelect`, `SearchInput`, `BadgeList`, `Callout`, and the rest) | `@atelic-action/ui/app/ui` | Is the set of ready made controls an app's pages are built from, so a control is never drawn from scratch. | [App/UI/Button](https://ui.atelic.me/?path=/docs/app-ui-button--docs) |
| `app.css` | `@atelic-action/ui/styles/app.css` | The app shell's Tailwind sheet, imported inside an app's own Tailwind entry. | none |
| The `atelic-*` commands | the `bin` map | The commands a site runs by name in its builds and its tests. | none |


## Install

```bash
bun add @atelic-action/ui
```

From 1.0.0 a caret range admits every minor and patch, so a plain `bun update @atelic-action/ui` takes them; a new major still needs `--latest`. A site still on a `^0.x` range takes 1.0 with `--latest` once.

Peer dependencies: `react` and `react-dom` at `^19.0.0`, and `lucide-react` at `^1.23.0`. Three more are optional, needed only by a site whose `vite.config.ts` imports `@atelic-action/ui/vite`: `vite`, `@tanstack/react-start`, and `@vitejs/plugin-react`. The commands the package installs run under `bun`, with `node` for the sealing command.

## Vite Config

Prerendering and server rendering have to compile the package too, so keep it out of Vite's SSR externals. That is the one line a consumer adds:

```ts
// vite.config.ts
export default defineConfig({
	ssr: { noExternal: ["@atelic-action/ui", "@atelic-action/artifact"] },
});
```

A site that renders a document needs `@atelic-action/artifact` kept internal the same way, since it too ships TSX and CSS as written; a site that renders none lists `@atelic-action/ui` alone.

## CSS Import Order

Import the stylesheets in this order, from the root route or the site's base sheet:

1. The site's fonts (`fonts.css`)
2. `@atelic-action/ui/styles/base.css`
3. `@atelic-action/ui/styles/chrome.css`
4. `@atelic-action/ui/styles/components.css`
5. `@atelic-action/ui/styles/primitives.css`
6. `@atelic-action/ui/styles/gate.css`, on a site that mounts the access gate
7. `@atelic-action/ui/styles/artifact.css`, on a site that hosts the artifact documents
8. `@atelic-action/artifact/styles/documents.css`, on the same site, for the documents themselves
9. `@atelic-action/ui/styles/theme.css`, on a site that wears the practice's own palette (the practice's site, the artifact documents, Storybook); a client site skips it and writes every token in its own `theme.css`
10. The site's own CSS
11. The site's `theme.css`, last (on a site that imports the package's theme, only the tokens it changes; the theme sets the primary's derived tokens too, so a new brand color restates `--primary-fill`, `--primary-ink`, `--primary-deep`, `--primary-bright`, `--primary-tint`, both shadows, and the focus ring with it)

Every rule in the package sheets is scoped under `.atelic-ui`, the one root class a consumer wears: a site puts it on its outermost wrapper, an app on the region that holds a package component. Which sheets it imports decides what it gets, so a site importing `base.css` gets the resets and typography under that class and an app importing `components.css` alone gets none of them.

The package sheets sit inside `@layer atelic-ui`, so any rule a site writes outside a layer wins over them whatever its specificity. The component sheets read the theme tokens (`--ink`, `--surface`, `--primary`, `--nav-height`, and the rest) and define no theme value, so `theme.css` stays the one file a site edits to rebrand; the one theme the package ships is the opt in sheet, `styles/theme.css`, documented under [Theme](#theme). The only values the component sheets declare are the defaults of their own optional tokens, on a selector that weighs nothing (see [Tokens](#tokens)). The chrome's buttons wear the `.btn` classes, which `primitives.css` defines and a site may restyle.

## Theme

A theme is the `.atelic-ui` block in a site's `theme.css`, unlayered and imported last: every token below, set to the brand's values. It is the one file a site edits to rebrand, since the component sheets read these tokens and define none of them. The package ships one theme of its own, `@atelic-action/ui/styles/theme.css`, the practice's palette, type, shape, and layout, which a site wearing the practice's look opts into by importing it (see [CSS Import Order](#css-import-order)). It sits in its own layer, `atelic-ui-theme`, which its first line names after `atelic-ui`, so it outranks the component sheets and their defaults whichever loads first, and a site's own unlayered rule outranks it: a site that imports it and restates one token in its own `theme.css` wins, whatever the import order. It bundles no font and paints no page ground; those stay the site's.

The contract is every token in this table, with the practice's value from that sheet. `tst/theme-contract.test.ts` holds it: every token a component sheet reads is declared by the theme sheet or by `defaults.css`, or excluded by name with its reason, and every token the sheet declares has its row here.

| Token | The practice's value | What it colors or sets |
|---|---|---|
| **Surfaces** | | |
| `--surface` | `#f6f1e7` | The page ground under `.atelic-ui`, the solid bar, the sticky bar, the light phone menu, the default page hero and proof strip, and the gate's screen; also the light words on a dark band (the dark bar's text, the phone menu's, the process band's, the dark button's) |
| `--surface-alt` | `#efe8da` | The alternate band (`.section.surface-alt`), the page hero's ground, every other FAQ category, a mega menu row's and the dock's hover, the report card's group, a review tag, the muted tone's ground |
| `--surface-inset` | `#e9e0cd` | The inset well behind media: an image frame, a placeholder, the gallery and map frames, a profile's photo, the reveal slider |
| `--surface-dark` | `#151515` | Every dark band: the footer and the closing bar, the dark bar, the phone menu, the process and credentials bands, the contact card, the hero's fallback, the gate's watermark |
| `--card` | `#fdfbf6` | Every raised card and field: the feature, location, profile, review, price, and FAQ cards, the mega menu's card, the dock's panel, a chip, a disclosure, the report card, the form fields and the pickers' lists |
| **Text** | | |
| `--ink` | `#151515` | The body text and headings, a field's typed words, the dark button's ground, the ghost button's words, a review's name and quote, the current carousel dot |
| `--ink-soft` | `#55503f` | The second voice: a lead paragraph, a card's body, captions, the mega menu's descriptions, the gate's lead, a field's hint, the ticked list's items |
| **Neutral ramp** | | |
| `--neutral-100` | `#e5dcc8` | The lightest rules: the report card's border and rows, a data table's row lines, the gate's brand rule, the mega menu's card dividers |
| `--neutral-200` | `#d4c8b0` | Field and picker borders, a disclosure's and the tabs' rules, the hours rows' dashes, a chip's ring, the carousel's dots, and the footer's body words on its dark band |
| `--neutral-300` | `#b6a98f` | Outlines that read as controls: the ghost button, the header's phone pill and burger, the light menu's close button; and the closing bar's links |
| `--neutral-500` | `#6e6757` | The quiet gray for small meta words: dates, a stat's label and period, the comparison table's head, placeholders, a closed hours row, the muted tone |
| `--neutral-600` | `#6b6559` | The field labels, the mega menu's heads and kickers, a location's hours and areas, a quote's byline, the `.muted` class |
| **Primary** | | |
| `--primary` | `#fc4a1a` | The brand color as a mark: rules, focus rings, icons, stars, dots, and accents that carry no words, and the fallback for the fill and the ink ([Tokens](#tokens)) |
| `--primary-fill` | `#d63a10` | The primary as a field that carries words: the primary button, the dock's head, the split hero and callout bands, the price band, the menu's badges; white on it reads 4.70 to 1 |
| `--primary-ink` | `#b8300b` | The primary as words on `--surface` and `--surface-alt`: the eyebrow, a serif accent, the current nav entry, inline accent links; 5.38 to 1 on `--surface`, 4.97 on `--surface-alt` |
| `--primary-deep` | `#d63a10` | The deeper primary grounds: the mega panel's feature card and picture column, the hero's and split hero's fallback, the full bleed video's ground, a refused field's border |
| `--primary-bright` | `#ff8059` | The primary on a dark band: the dark bar's current entry, the phone menu's numbers, chevrons, and current link, a step's number, the eyebrow and bubble on dark, the info tone's fill |
| `--primary-tint` | `#fee7df` | The faint primary ground: a form's alert and error, a ticked item's tick, the dock's lead row and hover, the after placeholder, a review's avatar, a picker option's hover, the info tone's ground |
| `--primary-shadow` | `0 6px 18px rgba(252, 74, 26, 0.28)` | The primary button's glow |
| `--primary-shadow-hover` | `0 8px 24px rgba(252, 74, 26, 0.36)` | The primary button's glow on hover |
| `--primary-focus-ring` | `rgba(252, 74, 26, 0.12)` | The soft ring around a focused field, the FAQ search, the review filter, the address search, and the gate's input |
| **Secondary** | | |
| `--secondary` | `#55503f` | A form's sent message, and the FAQ's copied link |
| `--secondary-soft` | `#6b6559` | The sent message's border |
| `--secondary-tint` | `#ece5d6` | The sent message's ground |
| **Tertiary** | | |
| `--tertiary` | `#6e6757` | No package sheet reads it; it stays in the contract for a site's own rules |
| **Type** | | |
| `--font-sans` | `"Geist", system-ui, -apple-system, sans-serif` | The body face, and every heading unless `--font-heading` names another |
| `--font-serif` | `"Geist", Georgia, serif` | A serif accent in a heading (`em.serif`), a quote card's quote, the gate's brand name and headline |
| `--font-mono` | `"Geist Mono", ui-monospace, "SF Mono", monospace` | The eyebrow and kickers, the field labels, and the figures: a feature's number, the hours' times, the comparison table's head |
| `--font-brand` | `var(--font-sans)` | The header lockup's name (`.nav-logo`) |
| `--font-script` | not set; the default chain of the system scripts | The sign off's script line in a document; a site that self hosts a script face names it here |
| **Shape** | | |
| `--radius-sm` | `8px` | Small controls: a picker's options, a select, a hint, a boxed callout, a document's shot, the small gallery frames |
| `--radius-md` | `14px` | Fields, a form's alerts, the FAQ groups, the gallery frames, the location cards, a profile's photo |
| `--radius-lg` | `22px` | Cards and frames: the feature, profile, review, and contact cards, the map, an image frame, a placeholder, the reveal slider |
| `--radius-xl` | `32px` | The price and cost cards |
| `--radius-pill` | `999px` | Buttons, chips, the nav entries' pills, the FAQ search, badges, the carousel's dots |
| **Shadows** | | |
| `--shadow-sm` | `0 1px 2px rgba(21, 21, 21, 0.06), 0 2px 8px rgba(21, 21, 21, 0.04)` | The resting card: the feature, location, profile, review, and FAQ cards, a quote card, a bubble, the report card |
| `--shadow-md` | `0 4px 14px rgba(21, 21, 21, 0.08), 0 12px 32px rgba(21, 21, 21, 0.06)` | The raised one: a card on hover, an image frame, the map and its chip, the mega menu's card, the dock's launcher, a picker's list |
| `--shadow-lg` | `0 10px 30px rgba(21, 21, 21, 0.12), 0 30px 70px rgba(21, 21, 21, 0.1)` | The higher one: a lifted image frame, the cost card, the reveal slider, the dock's panel, the mega menu's card |
| **Hairlines** | | |
| `--hairline` | `rgba(21, 21, 21, 0.05)` | The faint dividers: a card's border, the comparison table's rows, an FAQ row, a blog index item |
| `--hairline-strong` | `rgba(21, 21, 21, 0.08)` | The firmer dividers: the FAQ group's and the contact card's borders, the jump rail's and the proof strip's rules, an expand list's rows, a placeholder's hatching |
| **Layout** | | |
| `--max-width` | `1040px` | The content's width (`.wrap`), the bar's and the mega panel's unless `--header-max` says otherwise, and the split hero's edge |
| `--gutter` | `clamp(16px, 5vw, 56px)` | The side gutter of `.wrap`, the bar, the phone menu, and the sticky bar |
| `--nav-height` | `68px` | The bar's height, the room a page clears under it, and where an in page jump lands |

A client theme, from the practice's:

1. Copy the `.atelic-ui` block out of `@atelic-action/ui/styles/theme.css` into the site's `theme.css`, without the two layer lines, so it sits unlayered.
2. Set the surfaces and the ink first; every other color is judged against them.
3. Set the primary's three jobs: the brand color as `--primary`, then a `--primary-fill` that white words read 4.5 to 1 on, and a `--primary-ink` that reads 4.5 to 1 on both `--surface` and `--surface-alt`.
4. Map the weights to the font kit (`--weight-medium` and the rest, under [Tokens](#tokens)), so the browser synthesizes none.
5. Self host the fonts in the site's own `fonts.css` and name them in the four stacks.
6. Set the shadows and the hairlines in the ink's tint.
7. Leave every optional token to its default unless the design asks for it.

The optional tokens, each with its default and what it restyles, are under [Tokens](#tokens).

## Rendering From Props

Every component renders from props alone. None reads a config file or a router, so a site maps its own config onto the props in its shell:

```tsx
import { Footer, SiteHeader, SkipLink, StickyCTABar } from "@atelic-action/ui/chrome";

<div className="atelic-ui">
	<SkipLink />
	<SiteHeader
		brand={{ name: site.name, logo: site.logo }}
		links={site.nav.map((item) => ({ label: item.label, href: item.to }))}
		primaryCTA={site.cta}
		variant="transparent"
		currentPath={pathname}
	/>
	<main id="main">{children}</main>
	<StickyCTABar primaryCTA={site.cta} phone={site.phone} />
	<Footer brand={{ name: site.name, logo: site.logo }} email={site.email} />
</div>;
```

The brand a header or footer wears, its mark cut once per surface, and a sent artifact's recipient are `Brand` and `BrandLogo` in `src/types.ts`, each field with its default.

The header and the footer resolve the mark by one order (8.0.0): a
surface draws its own cut as given; failing that, `src`, as given on a dark
surface and tinted to ink on the light bar; failing that, the other
surface's cut flattened to a silhouette of the surface's words color (ink
on the light bar, white on a dark one), since drawn as given it would
vanish. "Dark" is the dark bar, the transparent bar over a hero, and the
footer band.

| `onLight` | `onDark` | `src` | The light bar draws | The dark bars and the footer draw |
|---|---|---|---|---|
| set | set | either | `onLight` | `onDark` |
| set | | set | `onLight` | `src` |
| set | | | `onLight` | `onLight` as a white silhouette |
| | set | set | `src` tinted to ink | `onDark` |
| | set | | `onDark` tinted to ink | `onDark` |
| | | set | `src` tinted to ink | `src` |
| | | | the name alone | the name alone |

A glyph tile (`logo.tile`) wins over all three.

The menu is a native `<dialog>` opened with `showModal()`, so Escape, focus containment, and focus return come from the browser.

## The Not Found Page

`NotFound` is the page an unknown path renders: a headline, a row of popular pages, and the closing call to action. It renders the body only, so a site wraps it in its own shell, and it wears the site's own classes (`.page-hero`, `.eyebrow`, `.lead`, `.final-cta`, `.btn`).

On a statically prerendered TanStack Start site the markup is the easy part. The host serves the `/404` prerender for every miss, and the page survives hydration only with three pieces in the site:

1. **A catch all route**, `src/routes/$.tsx`, rendering the site's page (noindexed). Never a dedicated `/404` route: an unknown path then matches only the root, TanStack's hydrate throws, and the page goes blank.
2. **The router options:** spread `staticNotFoundRouting(NotFoundPage, { useMatches })` into `createRouter`, with the router's own `useMatches` handed in, and set `staticData.missing` on any route with params that can claim a path with no page behind it; what the options set, and why, is on `staticNotFoundRouting` in `src/routing/staticNotFound.tsx`.
3. **The build:** a `{ path: "/404", prerender: { enabled: true }, sitemap: { exclude: true } }` entry in the Vite `pages` list, and a copy of `dist/client/404/index.html` to `dist/client/404.html`.

```tsx
// src/shared/components/NotFoundPage.tsx
import { NotFound } from "@atelic-action/ui/components";

export function NotFoundPage() {
	return (
		<SiteShell site={site}>
			<NotFound
				title="This page wandered off."
				lead="The link may be old, or the page may have moved."
				links={site.nav.filter((item) => item.to !== "/").map(({ label, to }) => ({ label, href: to }))}
				closing={{ eyebrow: "Back on Track", title: "Let's get you where you were headed." }}
				primaryCTA={site.cta}
			/>
		</SiteShell>
	);
}
```

A site's root route asks whether the matches are a miss twice: to emit the 404's head tags from the root (tags on the still pending catch all route would land twice), and to draw a miss inside the site's shell from the root layout, so the shell stays mounted while the not found body swaps from its pending render to its own and a menu opened in the first moments stays open. `isMiss(matches)` from `@atelic-action/ui/routing` answers it with no router import (`src/routing/miss.ts`).

```tsx
// src/routes/__root.tsx
import { isMiss } from "@atelic-action/ui/routing";

head: ({ matches }) => ({ ...(isMiss(matches) ? buildPageHead(site, notFound.meta) : {}) }),
// RootLayout
const miss = useMatches({ select: isMiss });
return miss ? <SiteShell site={site}><Outlet /></SiteShell> : <Outlet />;
```

A browser test is the only proof any of this works; template-marketing's `e2e/not-found.spec.ts` is the one to copy.

## Primitives

The small pieces a page is set in, the same in every template, each styled by `primitives.css` from the theme tokens. Each documents itself on its page in the Storybook; this says when to reach for which.

```tsx
import { Button, SectionHeading } from "@atelic-action/ui/primitives";

<SectionHeading eyebrow="Pricing" title="One number" lead="Flat and posted." />;
<Button href="/contact" size="lg" arrow>
	Book a visit
</Button>;
```

A marketing page's call to action is `PrimaryButton`, with `SecondaryButton` beside it, so no two pages drift; `Button` is for the other shapes, a form's submit or a dark surface. `SectionHeading`, `Eyebrow`, `Lead`, and `Chip` set a section's opening words.

In a form, `AddressSearch` with `googlePlacesProvider` offers Google's addresses and fills the street, city, state, and ZIP, with `GoogleMapsAttribution` as the credit Google's terms ask for, and `ExpandableText` keeps a long consent line short. `MultiSelect`, which an app draws too, is a component.

`Spinner` is the one loading animation a site component waits with; the app shell keeps its own.

`GridLayout` sets any items in one aligned grid, and `HighlightCard` is the card a grid of highlights is made of. A grid of recent work is `<GridLayout minItemWidth={320}>` of cards with pictures, and a row of articles `<GridLayout minItemWidth={280} stretch>` of cards without. `HighlightGrid` sets a band of the cards under a heading, its cards per row counted or by width the same two ways; its props say how.

`Bubble` sits beside a heading or a numbered step as decoration, the heading carrying the meaning.

## The Access Gate

The gate puts a whole host behind an email sign in with no database: a reader on the allowlist asks for a link, the link starts a signed session cookie, and the middleware holds every page and file back from anyone without one. It is opt in and fails open, so a host with no `GATE_SESSION_SECRET` is fully public.

Vercel finds these three files by path, so a site keeps them, each a re export:

```ts
// api/auth/request-link.ts
export { POST } from "@atelic-action/ui/gate/request-link";

// api/auth/verify.ts
export { GET } from "@atelic-action/ui/gate/verify";

// middleware.ts
export { default } from "@atelic-action/ui/gate/middleware";

// The platform reads the matcher from this file and nowhere else. Only the
// two sign in functions skip the middleware; any other function is held.
export const config = { matcher: ["/((?!api/auth/).*)"] };
```

What the default middleware holds back is `needsSession` in `src/gate/wall.ts`. A site whose matcher already leaves its open paths out passes its own test, and one whose link opens something other than a document names it (`createMiddleware` and `createRequestLink` beside it):

```ts
import { createMiddleware } from "@atelic-action/ui/gate/middleware";
export default createMiddleware({ needsSession: () => true });

import { createRequestLink } from "@atelic-action/ui/gate/request-link";
export const POST = createRequestLink({ noun: "preview" });
```

| Env | Read by | What it does |
|---|---|---|
| `GATE_SESSION_SECRET` | all three | The signing secret, and the switch: unset, the gate is off. Use 32 random bytes or more |
| `GATE_ALLOWLIST` | all three | Comma separated entries that may receive a link. An address matches itself exactly; the business's domain, written `example.com` or `@example.com`, admits every address on it but none on its subdomains. Case never matters, and an empty entry or a word with no dot matches nothing. Taking an entry off, then redeploying, refuses its outstanding links and ends their sessions |
| `RESEND_API_KEY` | request link | The sending only key the link goes out on |
| `GATE_BASE_URL` | request link | The host the link points at; a bare host is read as https, and plain http is refused unless it is local. Unset, production uses the project's own domain and a preview uses the deployment it was asked on |
| `GATE_FROM`, `GATE_SUBJECT`, `GATE_LINK_TTL_MIN` | request link | Sender, subject, and link lifetime in minutes (15, a day at most) |
| `GATE_SESSION_DAYS`, `GATE_WATERMARK_MODE` | verify | Session lifetime in days (7, a year at most), and `pill` or `tiled`, the watermark's mode wherever a shell draws it (a site's pages only with `gate.watermark` on) |

What it holds to, each with a test in `tst/gate/`:

- Give each host its own secret. A token carries no host, so two hosts sharing a secret would accept each other's sessions.
- Tokens are compact JWTs under HS256, signed and verified by [jose](https://github.com/panva/jose). The algorithm is pinned, and a link token is never accepted as a session or a session as a link.
- The emailed link is never built from a forwarded header, since a caller can name any host there.
- A link request answers the same way after the same two second wait whether or not the address was on the allowlist, and a send still running shortly before then is given up. A send that fails says so in the function's log and nowhere else.
- The post sign in destination is held to a path on the same host, 512 characters at most (`safeNext`).
- An open path opens only as written; the held corner is held in any case. Under `/api/`, only `/api/auth/` is open.

What it does not do, by having no store: a link can be used more than once until it expires, and the code does not rate limit link requests. That is handled outside the code, by a Vercel firewall rule on `/api/auth/request-link`. Rotating the secret ends every session at once. The `gate_email` and `gate_wm` cookies that feed the watermark are readable and unsigned on purpose: the watermark is drawn in the reader's own browser, so it deters and attributes nothing a reader set on removing it could not already remove.

This is one of the two corners of the package that ship compiled (the other is the Vite entry, under [The Artifact Vite Config](#the-artifact-vite-config)). Vercel runs a function's and a middleware's package imports as shipped and compiles nothing inside `node_modules`, so `bun run build` emits `src/gate/` to `dist/gate/`, and `prepack` runs it before every publish.

### A Marketing Site's Matcher

A website's other functions (the contact relay) are public by design, so a marketing site keeps all of `api/` and the login page away from the middleware and leaves the rest of the deciding to it (0.19.0):

```ts
// middleware.ts
export { default } from "@atelic-action/ui/gate/middleware";

// Everything but api/ and the login page reaches the middleware, which lets a
// request through with no session only when the wall's open paths name it.
export const config = { matcher: ["/((?!api/|login$|login/).*)"] };
```

The default middleware holds by allowlist: with the wall armed, a request passes with no session only when the wall's open exact paths and open prefixes name it (`OPEN_PATHS` in `@atelic-action/ui/gate`), which covers what a login page loads (its hashed assets, fonts, and favicon). Anything else is held, so a page whose last path segment carries a dot (`/blog/release-2.0`) or one asked for by its file name (`/about/index.html`) stays behind the wall, where the old matcher let any path with a file extension through. A site with an open file of its own adds it, and never opens the held corner by doing so:

```ts
import { createMiddleware } from "@atelic-action/ui/gate/middleware";
export default createMiddleware({ open: { exact: ["/apple-touch-icon.png"], prefixes: ["/icons/"] } });
```

`createNeedsSession` in `@atelic-action/ui/gate` is the same test on its own. A `needsSession` a site passes still wins over both, for a matcher that already leaves its open paths out.

### The Screen and the Watermark

The two pieces a reader sees are ordinary components, in `@atelic-action/ui/components`, styled by `@atelic-action/ui/styles/gate.css` (import it after `components.css`):

```tsx
// src/routes/login.tsx: the screen alone inside the site's scope, no header
<div className="atelic-ui">
	<GateLogin
		brandName={site.recipient.name}
		eyebrow={site.gate?.eyebrow}
		headline={site.gate?.headline}
		lead={site.gate?.lead}
		builtBy={site.sender.name}
		contactEmail={site.sender.email}
	/>
</div>;

// a shell, once, inside its `.atelic-ui` wrapper (the styles are scoped there,
// like every sheet's); ArtifactShell and, with gate.watermark on, SiteShell do it
<Watermark />;
```

Where the watermark is drawn (9.6.0): `ArtifactShell` draws it on every document page, always, since a private document is what a reader might screenshot. `SiteShell` draws it only when the site's config sets `gate.watermark: true`, and leaves it off by default: a marketing site's preview is the business's own future public site, so it marks nothing confidential, and on a phone the pill sat over the page's own controls (a form's Continue and call buttons). A gated marketing site that wants the pill back sets it beside the login copy:

```ts
gate: { headline: "Private preview", lead: "Sign in to see the new site.", watermark: true },
```

`GateLogin` posts to `/api/auth/request-link`; a site served under a base path passes its own `endpoint`. Its button wears the site's `.btn` classes, as the chrome's do. `Watermark` reads the `gate_email` cookie and draws nothing without one. `readCookie`, exported beside them, is the reader `Watermark` uses and a site's own code can: empty during prerender, for a missing cookie, and for one that will not decode. `GateLogin` says so when an address is not an email, holds a second submit while the first is in flight, and announces each outcome to a screen reader.

## Error Reporting

Every site reports its errors to Sentry, errors only and never performance tracing, through three pieces the package owns (8.1.0). A site cannot launch without it: `atelic-check-sentry` stops a production build with no DSN.

1. **The early catcher.** `ErrorCatcherScript`, placed first among the root route's `<head>` scripts, holds the errors thrown before the app's own JavaScript runs, up to the cap its file states, so an early error is not lost (`src/monitoring/catcher.ts` and `src/monitoring/ErrorCatcherScript.tsx`).
2. **The start function.** `startErrorReporting` from `@atelic-action/ui/monitoring` loads the Sentry browser SDK after first paint and replays what the catcher held (`src/monitoring/start.ts`; the SDK's setup and its weight are in `src/monitoring/sdk.ts`). `AppErrorBoundary` and `routerErrorOptions()` (below) hand a render crash to the same buffer. A site spreads `routerErrorOptions()` so that a route with its own error component still reports. The package carries `@sentry/browser`, so a site needs no Sentry dependency of its own.
3. **The server reporter.** `@atelic-action/ui/monitoring/server`, built like the gate so a Vercel function imports it uncompiled: `reportServerError`, `reportServerErrorLater`, `withErrorReporting`, `refusalError`, and `reportRefusedResponse`, each with when to reach for it, in `src/monitoring/server.ts`. A report's level and when to give another are on `reportServerError` (10.15.0). The gate's middleware reports anything it throws on its own.

**The logger.** `logger` is the one call for anything a page or a function has to say to Sentry (12.1.0), the same on both sides: `logger.info(message, attributes)`, with a method for each level, from `@atelic-action/ui/monitoring` in the browser and `@atelic-action/ui/monitoring/server` in a function, where `createLogger` makes one that carries the request. Every level writes a structured log line, and `error` and `fatal` also raise an issue. The message is a fixed sentence and everything that varies is an attribute, so an issue keeps one title whatever its cause. The shape and its rules are in `src/monitoring/logShape.ts`. New code reports through it; `reportError` and `reportServerError` stay for an error with nothing to say beside itself, and for a report that must be awaited.

**Logs.** The same file sends structured logs to Sentry Logs through the same envelope transport and DSN, with no SDK: `logServerEvent` and `logServerEventLater` (10.15.0), which follow Sentry's logs protocol (develop.sentry.dev, SDK telemetry, logs). A log is a record of what happened, never a report of a fault. The form endpoints write one per submission ([The Form Relay](#the-form-relay)); with no DSN nothing is sent, and a log that cannot be sent never changes an answer.

**The launch check.** Once reporting has started, `window.__atelicErrors.test()` in the browser's console throws an error from the package's own code on the next turn, uncaught, named "Atelic error reporting launch check: thrown on purpose from @atelic-action/ui" (`LAUNCH_CHECK_MESSAGE`). Run it on a site's first production deploy: the error should reach Sentry under the deploy's release and environment with a readable, source mapped stack. A stack of minified names means the upload did not run.

**What is captured:** uncaught errors and unhandled rejections in the browser, from before first paint on; render crashes `AppErrorBoundary` catches, and with `routerErrorOptions()` any a route's own boundary catches; a function's or the middleware's throw, and whatever a function reports by hand; and one log for each form submission, which carries no field of it. **What is not:** performance, sessions, replays, console output, what a reader clicked or typed, and the expected misses (a contact form's validation answer, a malformed or expired gate cookie). **Privacy:** a server report carries the request's method, its path with no query string, and its user agent, and nothing else from the request but the address below: never a body, never another header. A server report made while handling a visitor's request also carries the visitor's IP address as Sentry's user, the first entry of `x-forwarded-for` and only when it is shaped like an IPv4 or IPv6 address, so Sentry records the visitor rather than the function (10.22.0); a report with no request, or a request with no such header, carries no user, and the log a form submission writes never carries the address. A browser report is cut the same way before it leaves the page: the page's URL and each stack frame's file lose their query string and fragment, the referrer goes, and the user agent is the one header kept. A browser report also carries a trail of the last 30 requests the page made and moves it made between pages (12.5.0), so an error the browser raises with no stack can be traced to the request that failed: each request is its method, its address with no query string or fragment, and its status, never a body or a header, and each move is the two paths, cut the same way (`scrubBreadcrumb` in `src/monitoring/sdk.ts`). A contact form's request holds a person's name, address, and message.

| Variable | Where | What it does |
|---|---|---|
| `VITE_SENTRY_DSN` | the Vercel project, every environment | The browser's DSN, read by the start function; the server reporter falls back to it. Required for a production build |
| `SENTRY_DSN` | the Vercel project, optional | The server's DSN when it should differ from the browser's |
| `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` | the Vercel project, production | With all three, `marketingConfig` and `artifactConfig` add the Sentry Vite plugin: it creates a release named by the commit, uploads hidden source maps (`build.sourcemap: "hidden"`, only then), and deletes every map from `dist/` once uploaded. With any missing, the build is unchanged |

`marketingConfig` and `artifactConfig` hand the browser the commit (`VERCEL_GIT_COMMIT_SHA`, else `GITHUB_SHA`) as `import.meta.env.VITE_RELEASE`, the same name the upload's release takes, so a stack trace meets its source maps, and the environment as `import.meta.env.VITE_ENVIRONMENT`: `VERCEL_ENV` (production, preview, development) on Vercel, else the build's mode, since a production build's mode is production on every deploy, a preview's included. `atelic-check-sentry` also fails any build whose DSN is set but is not one, and any whose DSN carries a space or a line break around it, since the build ships the value as it is set (8.2.0).

What a site changes. `src/router.tsx` drops its own Sentry import and its `afterFirstPaint`, and starts reporting where the lazy init was:

```ts
import { startErrorReporting } from "@atelic-action/ui/monitoring";

if (typeof window !== "undefined") {
	startErrorReporting({
		dsn: env.VITE_SENTRY_DSN,
		release: import.meta.env.VITE_RELEASE,
		environment: import.meta.env.VITE_ENVIRONMENT,
	});
}
```

The same file hands the router's boundaries to error reporting, two lines (8.2.0). Without them a route crash is still reported by `AppErrorBoundary` unless a route or the site sets its own `errorComponent` with no `onCatch`; with them every route's crash is reported once by its own boundary, whatever error page a route sets:

```ts
import { routerErrorOptions } from "@atelic-action/ui/routing";

const router = createRouter({ routeTree, ...routerErrorOptions() });
```

`src/routes/__root.tsx` puts the catcher first among the scripts in `<head>`, and imports the boundary from the package in place of its own copy, so a render crash outside a route is reported too (the site deletes its `src/shared/components/AppErrorBoundary.tsx` and `ErrorFallback.tsx`, whose package twins are the same page with a long message that wraps):

```tsx
import { AppErrorBoundary } from "@atelic-action/ui/artifact";
import { ErrorCatcherScript } from "@atelic-action/ui/monitoring";

<head>
	<ErrorCatcherScript enabled={Boolean(env.VITE_SENTRY_DSN)} />
	<HeadContent />
</head>
```

`api/contact.ts` reports through the endpoint the package makes (9.1.0, [The Form Relay](#the-form-relay)): the handler is wrapped, an unset variable is reported on production, and each destination that fails is reported by the relay, so a site's function holds no reporting of its own.

`package.json` runs the check first in `build` and drops its own `@sentry/react` dependency:

```json
"build": "atelic-check-sentry && atelic-check-images && tsc -b && vite build && ..."
```

A site with a real reason to launch without Sentry runs `atelic-check-sentry --allow-missing`, which lets the build through under a loud warning. `middleware.ts` changes nothing: the gate's middleware reports on its own.

## The Form Relay

A form's endpoint hands each submission to a list of destinations behind one contract (9.1.0). The office's inbox is a destination exactly as a CRM is, and a site's function names its destinations and holds no delivery logic. A spam check, a copy back to the visitor, and the question of how they heard about the business are three pieces a site turns on or off (9.2.0). The schedule request's endpoint is the relay's second consumer (9.5.0, [Schedule Requests](#schedule-requests)). Eight built entries, each usable alone by another form's endpoint:

| Entry | What it is |
|---|---|
| `@atelic-action/ui/forms/relay` | `relay(submission, destinations, options)` and the `Destination` contract |
| `@atelic-action/ui/forms/resend` | `resendDestination(options)`, email through Resend as a destination |
| `@atelic-action/ui/forms/contact` | `createContact(options)`, the contact form's whole endpoint |
| `@atelic-action/ui/forms/guard` | `turnstileGuard(options)` and the `Guard` contract, the spam check, and `TURNSTILE_PRIVACY_NOTICE` |
| `@atelic-action/ui/forms/receipt` | `receiptEmail(...)`, the visitor's receipt |
| `@atelic-action/ui/forms/source` | `sourceField(source)` and the `Source` the form and the function share |
| `@atelic-action/ui/forms/schedule` | `createScheduleRequest(options)`, the schedule request's whole endpoint, and the `ScheduleConfig` the form and the function share |
| `@atelic-action/ui/forms/calendar` | The calendar a request for a day and a time is held to, in the browser and on the server alike |

**A site's function.** `api/contact.ts` is the sender and, when the form draws more than the plain four fields, the list of what it sends:

```ts
import { createContact } from "@atelic-action/ui/forms/contact";

export const POST = createContact({
	from: "Summit Movement Studio <forms@atelic.me>",
});
```

```ts
export const POST = createContact({
	from: "Alder Roofing <forms@atelic.me>",
	fields: [
		{ key: "name", label: "Name", required: true, limit: 201 },
		{ key: "firstName", label: "First name", show: false },
		{ key: "lastName", label: "Last name", show: false },
		{ key: "email", label: "Email", kind: "email", required: true },
		{ key: "phone", label: "Phone", kind: "phone", required: true },
		{ key: "services", label: "Services", kind: "list" },
		{ key: "topic", label: "Topic", show: false, limit: 2100 },
		{ key: "address", label: "Property", kind: "address" },
		{ key: "consent", label: "Text consent", kind: "checkbox" },
		{ key: "message", label: "Message", required: true, limit: 5000 },
	],
	subject: ["services", "topic"],
	destinations: [crm],
});
```

A site that turns on the spam check, the receipt, and the Source Selector states its `Source` once, in a file both its page and its function import, and names the guard:

```ts
// src/content/source.ts
import type { Source } from "@atelic-action/ui/forms/source";

export const source: Source = {
	label: "How did you hear about us?",
	options: ["Google", "A friend", "Instagram", "Something else"],
};
```

```ts
// api/contact.ts
import { createContact, PLAIN_FIELDS } from "@atelic-action/ui/forms/contact";
import { turnstileGuard } from "@atelic-action/ui/forms/guard";
import { sourceField } from "@atelic-action/ui/forms/source";
import { source } from "../src/content/source";

export const POST = createContact({
	from: "Summit Movement Studio <forms@atelic.me>",
	fields: [...PLAIN_FIELDS, sourceField(source)],
	guard: turnstileGuard(),
	receipt: { next: "We answer every message within a day." },
});
```

```tsx
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

<ContactForm
	endpoint="/api/contact"
	successMessage="Thank you."
	source={source}
	guard={siteKey ? { siteKey } : undefined}
	blockedMessage={<>Please call us at <PhoneLink phone="(555) 555-0142" />.</>}
/>
```

Each piece states its contract on its code. The fields and their kinds, the office's email, the reserved keys, the canary, and every answer the endpoint gives are on `createContact` and its types in `src/forms/contact.ts`; the `Destination` contract and what the relay does with a destination that is slow, down, or refused, and how each failure is reported, in `src/forms/relay.ts`; the guard in `src/forms/guard.ts`; the receipt in `src/forms/receipt.ts`; Resend's idempotency keys in `src/forms/resend.ts`; the `Source` in `src/forms/source.ts`; and the form's side (the guard on the form, the failure and blocked messages, the submission's id) on `ContactFormProps` in `src/sections/ContactForm.tsx`. A new field of an existing kind is one line in the site's list and no change to the package; a new kind is a change here.

A destination a site writes for its own service, such as a CRM, is one object; its name is what a report calls it, never a client's name:

```ts
import { type Destination, down, refused } from "@atelic-action/ui/forms/relay";
import type { ContactFields } from "@atelic-action/ui/forms/contact";

const crm: Destination<ContactFields> = {
	name: "crm",
	async send({ id, fields }, { signal }) {
		const response = await fetch(url, { method: "POST", signal, body: lead(id, fields) });
		if (response.ok) return { status: "delivered" };
		if (response.status === 409) return { status: "duplicate" };
		const cause = new Error(`The CRM answered ${response.status}`);
		return response.status >= 500 ? down(cause) : refused(cause);
	},
};
```

**The spam trap.** Each form draws a field no person sees, posted as `company`. A browser's autofill or a password manager can fill a hidden field for a real person, so the input is named for nothing autofill fills and carries every hint browsers and password managers honor, and a filled trap never drops a submission the guard passed: it is delivered like any other (10.15.0). A filled trap no check passed (no guard, no token, a guard that could not answer) is dropped behind the quiet 200 it always got, and the drop is logged. The rule and its order are on `createContact`; the input's names and hints are in `src/lib/honeypot.ts`.

**One log per submission.** Each endpoint writes one structured log to Sentry Logs after its answer for every request whose body it could read, and never a field the visitor wrote (10.15.0). What it holds, and at which level, is on `submissionAttributes` and `logSubmission` in `src/forms/endpoint.ts`.

**The receipt's words.** A site can word the whole receipt through its options, a greeting by first name, its own paragraphs, and a closing over the signature, with nothing written for one site; a site that sets none gets the receipt it always got (10.15.0). The options are on `ReceiptOptions` in `src/forms/receipt.ts`.

The receipt repeats nothing the visitor wrote unless a site turns `copy` on, or a `greeting` names them by their first name alone, by decision: the address is whatever was typed into the form, and a solved challenge proves a browser, not that the address is the typist's, so a receipt that repeated the visitor's words would let anyone send their own text, under the business's name, to any inbox.

A site turns the guard, the receipt, and the form's `guard` on together, only when a Turnstile key is set, and its Preview environment gets no Turnstile keys; why, and Cloudflare's test keys for a local run, are on `turnstileGuard`. The marketing template's `api/contact.ts` and contact page are the wiring to copy; the examples above show the pieces, not the switch.

**The rate limit** is not package code. It is a Vercel firewall rule on the endpoint's path, set per project, and the platform answers what it stops with a 429, which the form shows as the blocked message.

**The privacy policy.** Cloudflare allows the invisible widget only on a site whose privacy policy references its Turnstile Privacy Addendum. Every site says it in the same words, `TURNSTILE_PRIVACY_NOTICE` from `@atelic-action/ui/forms/guard`, carried as a paragraph of the site's privacy document (`{ type: "p", text: TURNSTILE_PRIVACY_NOTICE }` in its `LegalDoc`), never retyped, so a change to the wording is made here once and reaches every policy on its next update of this package. A site with no privacy page gets one before its guard goes on.

**The platform's limit.** A site states its function's limit in `vercel.json`, which holds the worst case `createContact` documents:

```json
{ "functions": { "api/contact.ts": { "maxDuration": 15 } } }
```

| Variable | What it does |
|---|---|
| `RESEND_API_KEY` | The sending only Resend key. Unset, it is reported on production alone, and the form answers 500 unless the site names another destination, which still gets the submission |
| `CONTACT_TO` | The inbox for inquiries, or several split by commas. Unset, the practice's inbox |
| `CONTACT_CANARY_TOKEN`, `CONTACT_CANARY_TO` | The canary's shared secret and the inbox its submissions land in, for every form's canary |
| `TURNSTILE_SECRET_KEY` | The Turnstile widget's secret, read by `turnstileGuard`. Unset, every submission is let through unchecked with no receipt, and it is reported on production alone |

## Schedule Requests

A request for a visit or a call at a day and a time, which the business confirms afterward (9.5.0). Four parts: `StepForm`, the shell; `ScheduleRequestForm`, the form on it; `createScheduleRequest`, its endpoint, the relay's second consumer; and the calendar both of them hold a request to. Nothing in any of them is one business's: a site states its own `ScheduleConfig` once, in a file its page and its function both import, as it states its `Source`. Every word the parts draw says a request, never a booked appointment.

**The config.** Everything the business decides:

```ts
// src/content/schedule.ts
import type { ScheduleConfig } from "@atelic-action/ui/forms/schedule";

export const schedule: ScheduleConfig = {
	kinds: [
		{ id: "repair", label: "A roof repair", materials: true, visit: 30, call: 20 },
		{ id: "storm", label: "Storm damage", visit: 30, note: "A storm damage assessment starts with a visit." },
		{ id: "remodel", label: "A remodel", visit: 60, call: 30 },
	],
	materials: [
		{ id: "shingle", label: "Shingle" },
		{ id: "tile", label: "Tile", only: "call", note: "A tile roof starts with a call." },
	],
	materialLabel: "Roof material",
	hours: { open: "08:00", close: "17:00" },
	timeZone: "America/Denver",
	closedDays: ["2026-11-27"],
	confirmWithin: "2 business days",
	phone: { display: "(555) 555-0100", e164: "+15555550100" },
	source: {
		label: "How did you hear about us?",
		options: ["Google", "A neighbor", { label: "Other", detail: { label: "Where did you hear?" } }],
	},
};
```

Its keys and their defaults are on `ScheduleConfig` in `src/forms/scheduleConfig.ts`.

**The form.** `ScheduleRequestForm` takes the config, the `endpoint`, and the page's own pieces (the address search, the text consent, the guard); its props, and the steps it walks a visitor through, are on `ScheduleRequestForm` in `src/sections/ScheduleRequestForm.tsx`:

```tsx
<ScheduleRequestForm
	config={schedule}
	endpoint="/api/schedule"
	address={{ googlePlacesKey: import.meta.env.VITE_GOOGLE_MAPS_KEY, states: ["CO", "WY"] }}
	consent={{ text: consentWords, links: [{ label: "Privacy Policy", href: "/privacy" }] }}
	guard={siteKey ? { siteKey } : undefined}
/>
```

**The shell.** `StepForm` owns no fields: a form hands it its steps, its fields, and its summary, and the shell draws the summary beside the step on a wide screen and as a bar at the foot of a phone's screen. Its props and that behavior are on `StepForm` in `src/sections/StepForm.tsx`.

**The endpoint.** A site's `api/schedule.ts`:

```ts
import { turnstileGuard } from "@atelic-action/ui/forms/guard";
import { createScheduleRequest } from "@atelic-action/ui/forms/schedule";
import { schedule } from "../src/content/schedule";

export const POST = createScheduleRequest({
	from: "Alder Roofing <forms@atelic.me>",
	config: schedule,
	destinations: [crm],
	guard: turnstileGuard(),
	confirmation: { address: ["100 Main Street", "Fairhaven, CO 80000"], look: { accent: "#4d5c05" } },
});
```

What it checks and in what order, the office's email, the customer's `confirmation`, the canary, and every answer it gives are on `createScheduleRequest` and `ScheduleRequestOptions` in `src/forms/schedule.ts`, and what a destination receives is `ScheduleFields` beside them. The spam trap and the one log per request follow the contact endpoint's rules ([The Form Relay](#the-form-relay)), the log's `route` being `schedule`. State `"api/schedule.ts": { "maxDuration": 15 }` in `vercel.json`, as for the contact form.

**The canary.** `atelic-check-forms` checks the schedule endpoint every day as `atelic-contact-canary` checks the contact one ([The Commands](#the-commands)).

**The calendar** (`@atelic-action/ui/forms/calendar`) is one implementation read by the form in the browser and the endpoint on the server, so a day the form offers is a day the endpoint takes; its rules are in `src/forms/calendar.ts`.

## The Artifact Documents

`@atelic-action/ui/artifact` is the pieces an artifact document is built from and the site around it, so a fix to a piece reaches every business's documents with one version bump. The composed documents themselves (`Writeup`, `Read`, `Report`, `Note`, and the sealed `Gate`, with their content types and their stylesheet) live in [`@atelic-action/artifact`](https://github.com/atelic-action/artifact) since 2.0.0, which depends on this package for everything below:

- **The pieces:** `GradeChip` and `gradeLabel`, `SignOff`, `Shot`, and the plain data text (`Paragraph`, `Runs`, and their types), with which a routine can write a document as JSON. Each states its contract in its file in `src/artifact/`.
- **The shell:** `ArtifactShell`, the `.atelic-ui` scope with the skip link, the dark header, the closing bar, and the watermark around a page. The closing bar is the one line after a document's sign off, and it closes the way a site does: `Copyright` with the sender's name on the left and `Credit` on the right (7.2.0; before it the credit stood alone, centered). Print drops it with the header and the skip link.
- **The contract and the head:** the `ArtifactConfig` types, and `buildPageHead` and `canonicalURL` with their `PageMeta` type.
- **Who opened it:** `whoIsReading`, the email a reader signed in with at the wall, by the form or by the sign in a send carried, and nobody on the sender's own domain. It is also built and exported alone as `@atelic-action/ui/artifact/readers`, because a Playwright spec runs under Node, which compiles nothing inside `node_modules`.
- **The error boundary:** `AppErrorBoundary` and its `ErrorFallback`.
- **`newTabProps`,** for the links a content module writes.

The package imports no router, so `ArtifactShell` takes the path being read as its `currentPath` prop. A site keeps a wrapper a few lines long that reads the path from its own router and passes it down:

```tsx
import { ArtifactShell as Shell, type ArtifactShellProps } from "@atelic-action/ui/artifact";
import { useLocation } from "@tanstack/react-router";

export function ArtifactShell(props: Omit<ArtifactShellProps, "currentPath">) {
	const currentPath = useLocation({ select: (location) => location.pathname });
	return <Shell {...props} currentPath={currentPath} />;
}
```

The pieces import no stylesheet of their own. A site imports `@atelic-action/ui/styles/artifact.css` in its base sheet after `gate.css`, then `@atelic-action/artifact/styles/documents.css`, and then its `theme.css`, so every page carries the rules whichever route it is. This sheet holds the pieces alone (the sign off, the shot, and the shell's logo rule; the grade chip's rules sit in `components.css`, since `ReportCard` wears it) and sets no `@page`; both `@page` rules, the monthly page's and then the writeup's, moved with the documents into their sheet, where their order stays load bearing.

### The Artifact Vite Config

`@atelic-action/ui/vite` holds the whole Vite configuration of an artifact site, so a site's `vite.config.ts` is one call that names its pages:

```ts
// vite.config.ts
import { artifactConfig } from "@atelic-action/ui/vite";

export default artifactConfig({ pages: ["/the-read", "/proposal", "/report"] });
```

What `artifactConfig` returns, and why each part is there, is on `artifactConfig` in `src/vite/artifact-config.ts`; `artifactPages` is the page list alone. Nothing links to an artifact page, so a page a site leaves out of `pages` ships with no HTML in it.

A site with a real need of its own passes `extend`, which is merged over the result with Vite's `mergeConfig`:

```ts
export default artifactConfig({
	pages: ["/the-read"],
	extend: { server: { port: 5180 } },
});
```

`privateChunks` is the plugin inside it, exported for a site that writes its own configuration: it writes every chunk carrying private content to `/assets/doc/`, where the access wall holds it, and fails the build when one lands anywhere else.

A `vite.config.ts` is run by Node as shipped, so `src/vite/` is built to `dist/vite/` like the gate. `@atelic-action/ui/vite` imports `@tanstack/react-start` and `@vitejs/plugin-react` when it loads, so a site that imports anything from it has both installed. A site that writes its own configuration and wants only the plugin imports it from `@atelic-action/ui/vite/private-chunks` (0.18.0), which loads nothing from Vite but its types and needs neither peer:

```ts
import { privateChunks } from "@atelic-action/ui/vite/private-chunks";
```

### The Commands

The package installs the scripts every artifact site used to carry as files, so a site's `package.json` calls a command by name and holds no script of its own. Each reads the site it is run in from the working directory: `src/site.config.ts`, `public/`, and `dist/client` are the site's, found from where the command is run, which is the site's root.

| Command | What It Does | Where a Site Calls It |
|---|---|---|
| `atelic-check-access` | Fails the build when `src/site.config.ts` says `access: "private"`, the build is on Vercel, and the wall's three variables are not set; warns on a local build of a private site | First step of `build` |
| `atelic-stamp-health` | Writes `dist/client/health.json` with the status, the commit, and the build time | Last step of `build` |
| `atelic-check-links` | Asks for every external link in the prerendered pages and exits 1 when one is dead | `check:links`, after a build |
| `atelic-check-wall <host> [path ...]` | Asks a deployed host for each document and held file with no cookie, and passes only when the wall answers every one and the sign in functions respond | `check:wall`, before any private link goes out |
| `atelic-reader-link <email> [path] [--days <n>]` | Mints the sign in a send carries: a link that signs the reader in at the wall and lands them on the page (its window and its checks are in `src/scripts/reader-link.ts`) | `reader` |
| `atelic-serve-static` | Serves `dist/client` on `127.0.0.1` the way Vercel does, on `PORT` or 4173 | The `webServer` command in `playwright.config.ts` |
| `atelic-print-sheets <url or dist/client> <out.pdf> [sheets] [page] [port]` | Prints a page to PDF with headless Chrome, reports the sheet count, and fails when a count is given and missed | `print` |
| `atelic-seal-document <config.json> [out.json]` | Seals a document into the payload that `@atelic-action/artifact`'s `Gate` reads, one wrapped key for each reader. The payload names no one: no address, and readers numbered `r1`, `r2` whatever the config calls them | `seal` |
| `atelic-clean-sitemap` | Strips fragment and trailing slash duplicates, and links to files, out of `dist/client/sitemap.xml`; says so and passes when a based build wrote none | A marketing site's `build`, after vite |
| `atelic-check-base-path` | Fails the build when a root path in `dist/client` lacks the base path, or `vercel.json` lacks (or strays from) the two rewrites a based cut needs; a `VITE_BASE_PATH` rehearsal only warns about `vercel.json` off Vercel | Last step of a marketing site's `build` |
| `atelic-check-images` | Fails the build when `public/images` holds an image over 250 KB, a PNG over 64 KB, or a JPEG that is not a sharing card (`og.jpg` or `<name>-og.jpg`): every photo ships as WebP at about 2x its rendered width (template-marketing's CLAUDE.md, Image budget) | First step of a marketing site's `build` |
| `atelic-picture-cuts [--force] [--prune]` | Writes `src/content/images.gen.ts`, every WebP's own size, and makes each picture cut the built pages name with ImageMagick; `--force` makes them again after a picture's file is replaced, `--prune` deletes the cuts no page names ([Cutting Pictures](#cutting-pictures)) | By hand, after adding or replacing a picture |
| `atelic-picture-cuts --check` | Fails the build when `images.gen.ts` is stale, a built page names an image `dist/client` lacks, or a cut is not the width its name says | Last step of a marketing site's `build` |
| `atelic-contact-canary` | Posts a token bearing test message to `$SITE_URL/api/contact` and passes only on a Resend id and the expected destination (`CONTACT_EXPECTED_TO`, `CONTACT_CANARY_TOKEN`); a `.invalid` `SITE_URL` is the off switch | `check:contact`, run daily by the canary workflow |
| `atelic-check-forms` | Runs the contact canary against each form a site names, the schedule form too, and fails when any fails; the keys it reads are on `src/scripts/check-forms.ts` (10.15.0) | `check:forms`, run daily by the canary workflow in place of `check:contact` |

A site's scripts, whole:

```json
{
	"build": "atelic-check-access && tsc -b && vite build && cp dist/client/404/index.html dist/client/404.html && atelic-stamp-health",
	"check:links": "atelic-check-links",
	"check:wall": "atelic-check-wall",
	"reader": "atelic-reader-link",
	"print": "atelic-print-sheets",
	"seal": "atelic-seal-document"
}
```

The logic lives in `src/scripts/` as modules with their functions exported, which is what the tests import, and each file in `bin/` only reads the command line and calls one. The TypeScript commands open on `#!/usr/bin/env bun` and run as source, since `bun` runs TypeScript inside `node_modules`. The sealing command is plain `.mjs` under `#!/usr/bin/env node`, its logic in `src/scripts/seal-document.mjs` (named `build-gate-payload.mjs` before 0.18.0), and the print command is `bash`; it needs Chrome (the `CHROME` variable names another binary), `python3`, and `curl`.

## Sections

`@atelic-action/ui/sections` is the marketing template's page library, moved here in 0.19.0 (ATE-643) so a fix reaches every website with one version bump. A section renders from props alone: the copy, the images, and the links come in as data, and the business's facts come in through a `site` prop typed from the `SiteConfig` contract, which the entry exports. A section that reads the config takes only the keys it uses (`MapEmbedSite`, `LocationSectionSite`, `ContactInfoCardSite`, `Pick<SiteConfig, "cta">` for `CTASection`), so a whole `SiteConfig` passes as it is and an app can pass less. No section imports a router, a site file, or a stylesheet.

```tsx
import { SiteShell } from "@atelic-action/ui/chrome";
import { CTASection, Hero } from "@atelic-action/ui/sections";

<SiteShell site={site} currentPath={pathname} heroNav>
	<Hero title="Bread worth the early line." primaryCTA={site.cta} />
	<CTASection site={site} title="Skip the line, keep the bread." />
</SiteShell>;
```

### The Stylesheet

Every rule sits in `@layer atelic-ui` and answers to `.atelic-ui`. A site imports `@atelic-action/ui/styles/sections.css` in its base sheet right after `primitives.css` and before its own sheets, so the order runs fonts, `base.css`, `chrome.css`, `components.css`, `primitives.css`, `sections.css`, `gate.css`, the site's own CSS, then `theme.css`. The five marketing primitives' styles joined `primitives.css`. A section that composes another sits after it in the sheet, the order the template's bundle gave them. One change against the template: a contact card's value column may break a long email address rather than push the page wider than a phone.

Moving into the layer changes one thing for a site: a rule in its own unlayered CSS now wins over a section's rule whatever the specificity, where before the section's rule could win by being more specific or later. Polish a site made to a section moves to `patterns.css` and keeps working; a site rule that only ever lost to a section's should be checked against the page.

### The Base Path

A site served under a prefix (`/proto`) says so once: `BasePathProvider`, from `@atelic-action/ui/routing`, hands the base to every piece that builds a link or an image source, and `SiteShell` mounts it, so a page rendered inside the shell needs nothing more. Which paths take the prefix and which pass through is on `BasePathProvider` in `src/routing/BasePathProvider.tsx`, and the pure helpers (`normalizeBasePath`, `joinBase`, `stripBase`, `hasBase`) are exported beside it for a site's own code.

`@atelic-action/ui/routing` is TypeScript source like the rest, so Node cannot load it, and a Playwright spec runs under Node. The four helpers are therefore also built and exported alone as `@atelic-action/ui/routing/base-path` (1.0.0), the way the readers are, and a site's `e2e/` imports them from there:

```ts
// e2e/base.ts
import { marketingBasePath } from "@atelic-action/ui/vite";
export { hasBase } from "@atelic-action/ui/routing/base-path";
```

The provider stays in the source entry on purpose. A built copy of it would be a second React context, and a site mounting that copy would hand its base to none of the sections, which read the source one.

### SiteShell

`SiteShell` (in `@atelic-action/ui/chrome`) is the page wrapper every marketing page renders inside: it maps the `SiteConfig` onto the header, the sticky bar, the footer and its closing bar, and the contact dock, so a page supplies only its sections. Reach for the chrome's pieces alone only when a page differs. The package imports no router, so a site keeps a wrapper a few lines long that reads the path from its own:

```tsx
import { SiteShell as Shell, type SiteShellProps } from "@atelic-action/ui/chrome";
import { useLocation } from "@tanstack/react-router";

export function SiteShell(props: Omit<SiteShellProps, "currentPath" | "basePath">) {
	const currentPath = useLocation({ select: (location) => location.pathname });
	return <Shell {...props} currentPath={currentPath} basePath={import.meta.env.BASE_URL} />;
}
```

### The Default Footer

Every site's footer has one shape, and `Footer` draws it (7.0.0):

- **The brand column:** the header's lockup (the mark with the wordmark beside it, or the mark alone when `logo.wordmark` is false), then the Google rating beside five stars, the whole line one link to the business's Google profile when it has one, then the one address, the headquarters, linked to the same profile, then the phone and the email, each a link.
- **The hours,** optional, drawn only when the site gives them: by default inside the brand column, under the address, the phone, and the email, or as a column of their own.
- **Four link columns:** Company, Resources, Social, and Legal, in that order, a column with no links left out.
- **The closing bar:** `ClosingBar` under it all, `Copyright` with the business's name on the left and `Credit` on the right.

The header carries the services and the service areas, so the footer does not repeat them. It holds no blurb, no call to action, and no credential badges; a site that needs one of those puts it on a page.

`SiteShell` fills the footer from the `SiteConfig`, so a site names nothing twice. Which config key fills which part is on `SiteConfig`'s `footer` in `src/sections/siteConfig.ts`, and what `Footer` draws and how it lays itself out, from a phone to a wide screen, is on `Footer` in `src/chrome/Footer.tsx`.

### The Mega Menu

A nav entry in the config is a page or a group: a group is an entry with `columns`, its panel's sections from left to right, which opens as a panel under the bar on a desktop and as an accordion in the phone's menu. A section is a link column, a picture, icon rows, or cards, named by `kind`. The phone's menu has two sheets, `dark` and `light`, chosen by `menu.surface`, and its words come from the same config the bar reads. Each part states its contract on its code: the entry and its sections on `NavItem` and `NavPanelSection` in `src/types.ts`, the panel's behavior on `NavMegaPanel` in `src/chrome/NavMegaPanel.tsx`, the bar's on `SiteHeader` in `src/chrome/SiteHeader.tsx`, and the menu's two sheets on `SiteMenu` in `src/chrome/SiteMenu.tsx`.

```ts
// src/site.config.ts
nav: [
	{
		label: "Menu",
		to: "/menu",
		columns: [
			{
				heading: "Bread",
				href: "/menu/bread",
				links: [
					{
						label: "Country sourdough",
						href: "/menu/sourdough",
						children: [{ label: "Seeded", href: "/menu/seeded" }],
					},
					{ label: "Morning buns", href: "/menu/buns", badge: "Popular" },
				],
			},
		],
		feature: {
			eyebrow: "Order ahead",
			title: "Skip the Saturday line.",
			points: ["Order by Friday noon", "Pick a pickup time", "Pay at the counter"],
			cta: { label: "Order ahead", href: "/order" },
			image: { src: "/images/menu-feature.jpg", alt: "The ovens at dawn" },
		},
	},
	{
		label: "Visit",
		to: "/visit",
		columns: [
			{ kind: "picture", image: { src: "/images/menu-shop.jpg" }, caption: "Bread from the back of the shop.", href: "/visit" },
			{
				kind: "rows",
				heading: "Plan a visit",
				rows: [
					{ label: "Order ahead", description: "Pick a loaf and a time", icon: "calendar", href: "/order", highlight: true },
					{ label: "Questions", description: "Plain answers", icon: "help", href: "/faq" },
				],
			},
			{ kind: "cards", heading: "Latest", cards: [{ kicker: "From the blog", title: "Why the rye takes three days", meta: "4 min", href: "/blog/rye" }] },
		],
	},
	{ label: "About", to: "/about" },
],
header: { phones: [{ e164: "+15555550100", display: "(555) 555-0100", label: "The shop", menuLabel: "Call the shop" }] },
menu: { surface: "light" },
cta: { label: "Order ahead", href: "/order", menuLabel: "Order ahead for Saturday", arrow: true },
```

`SiteShell` puts the base path on every link and picture a section holds. The footer's Company column lists the entries themselves and never a group's links.

`contactDock` in the config turns on the floating launcher, for a site that wants contact one press away. A dock item always points at the business's own flow. Its keys are on `ContactDockConfig` in `src/types.ts`, and how it lifts over the sticky bar and rides above the footer is on `ContactDock` in `src/chrome/ContactDock.tsx`.

### Density

The space a section leaves above and below itself is one token, `--section-space`, with three settings chosen by `data-density` on the `.atelic-ui` root, and `SiteShell` sets it from its `density` prop. The settings, the tokens each sets, and the steps derived from them are on `Density` in `src/sections/siteConfig.ts`.

### The Primitives and Helpers Beside the Sections

`ImageFrame`, `ProseBlocks`, `QuoteCard`, `StarRow`, and `TickList` came from the template with the sections and sit in `@atelic-action/ui/primitives`. `StarRow` shows a rating a review carries; `StarRating`, a component, is for a rating a reader picks. The sections entry also exports the helpers the sections use, for a site's own code: the hours formatters, the honeypot test, and `trackEvent`. Every place hours print reads the site's one `clock` setting.

### The Marketing Vite Config and Commands

```ts
// vite.config.ts
import { marketingConfig } from "@atelic-action/ui/vite";
import { site } from "./src/site.config";

export default marketingConfig({ site, pages: [{ path: "/blog/first-post" }] });
```

`marketingConfig` carries what the template's `vite.config.ts` did; what it returns, and how a site extends it, is on `marketingConfig` in `src/vite/marketing-config.ts`. A site's scripts:

```json
{
	"build": "tsc -b && vite build && cp dist/client/404/index.html dist/client/404.html && atelic-clean-sitemap && atelic-stamp-health && atelic-check-base-path && atelic-picture-cuts --check",
	"check:links": "atelic-check-links",
	"check:contact": "atelic-contact-canary",
	"check:forms": "atelic-check-forms"
}
```

`playwright.config.ts` serves the build with `atelic-serve-static`, which serves a based build both under its prefix and without it, as the template's copy did.

### Cutting Pictures

Every picture a site draws ships at the width it is drawn at, never at its file's full size, and the package does the whole of it, so a site writes no resizing or `srcset` code of its own (12.3.0). Three parts:

- **The command,** `atelic-picture-cuts`, run from the site's root. It writes `src/content/images.gen.ts`, the `pictureDimensions` record of every WebP's own width and height in `public/images`, and makes each cut the built pages name beside its picture, never wider than the picture. Its rules are on `src/scripts/picture-cuts.ts`.
- **The helper,** `@atelic-action/ui/pictures`. `pictureSet(picture, pictureDimensions, frame)` gives a picture the set of widths every piece that draws one takes, and with the piece's frame from `PICTURE_FRAMES` a `sizes` that knows the frame's cover crop; `leadImage` and `leadPoster` do the same for a hero, a post, and a video band. The contract is on `src/lib/pictures.ts`.
- **The check,** `atelic-picture-cuts --check`, the last step of `build`, which fails on a stale record or a page that names an image the build lacks.

After adding or replacing a picture: run `atelic-picture-cuts` (with `--force` after a replaced file), build, and when the build's check names a missing cut, run `atelic-picture-cuts` again and build again. The first pass writes the record, the build names the cuts the new sets need, and the second pass makes them. `--prune` clears the cuts no page names any longer. The command needs ImageMagick's `magick` only when it has a cut to make.

### Thinning a Marketing Site

A site that takes 0.19.0 deletes its copies and repoints its own files. The template's `src/components/sections/`, the five primitives and their sheets, the `Button` and `Chip` wrappers, `chrome/SiteShell.tsx`'s body, `siteConfig.ts`, and the scripts all go; a route or section the site added that imports one of them repoints:

| Old import | New import |
|---|---|
| `@/components/sections/<Name>` (all 35, their types included) | `@atelic-action/ui/sections` |
| `@/components/primitives/Button`, `Chip` | `@atelic-action/ui/primitives` (the wrappers die; the base comes from `BasePathProvider`) |
| `@/components/primitives/ImageFrame`, `ProseBlocks`, `QuoteCard`, `StarRow`, `TickList` | `@atelic-action/ui/primitives` |
| `@/components/chrome/SiteShell` | The site's few line wrapper above, around `SiteShell` from `@atelic-action/ui/chrome` |
| `@/components/siteConfig` | `@atelic-action/ui/sections` (`SiteConfig`, `NavItem`, `CTA`, `OpeningHours`, `Address`, `Founder`, `GateConfig`, `SiteLink`, `SocialLink`) |
| `@/components/newTabProps` | `@atelic-action/ui/artifact` (`newTabProps`) |
| `@/shared/lib/hours` | `@atelic-action/ui/sections` (`formatClock`, `formatHoursRange`, `isClosed`) |
| `@/shared/lib/honeypot` | `@atelic-action/ui/sections` in a component; `api/contact.ts` kept its own copy until 9.1.0, when the whole function became `createContact` from `@atelic-action/ui/forms/contact` |
| `@/shared/lib/analytics` (`trackEvent` only) | `@atelic-action/ui/sections`; the rest of the module, the click listener, stays in the site |
| `@/shared/lib/basePath` (`normalizeBasePath`, `joinBase`, `stripBase`, `hasBase`) | `@atelic-action/ui/routing`; in a component, `useWithBase()` in place of `withBase`; in `e2e/`, `@atelic-action/ui/routing/base-path` |
| `@/shared/lib/basePathAudit`, `@/shared/lib/sitemap` | Gone, inside `atelic-check-base-path` and `atelic-clean-sitemap` |
| `scripts/clean-sitemap.ts`, `check-base-path.ts`, `contact-canary.ts`, `stamp-health.ts`, `check-links.ts`, `serve-static.ts` | `atelic-clean-sitemap`, `atelic-check-base-path`, `atelic-contact-canary`, `atelic-stamp-health`, `atelic-check-links`, `atelic-serve-static` |
| `vite.config.ts` | `marketingConfig`, above |
| The `import "./<name>.css"` in each component | `@atelic-action/ui/styles/sections.css` in the base sheet, after `primitives.css` |
| `middleware.ts` | The marketing matcher in [The Access Gate](#a-marketing-sites-matcher) |

The `.mkt` wrapper a site's own routes render becomes `.atelic-ui`, the scope every package sheet answers to.

## Email

`@atelic-action/ui/email` is the runner email design as React components, ported one to one from the jq library the runners compose their mail from (homebase `runners/lib/email.jq`). The components are born inline: every layout is a table, every style is an inline style object, and there is no CSS file and no `className`, because Gmail strips a style block and ignores media queries on some accounts. The same components therefore mount on a web page as happily as they render into a mail client.

Colors and fonts come from context, so a client branded email passes its own palette:

```tsx
import { Card, Eyebrow, Footer, Item, Masthead, TitleCard } from "@atelic-action/ui/email";
import { renderEmail } from "@atelic-action/ui/email/render";
import { atelicPalette } from "@atelic-action/ui/tokens";

const html = renderEmail({
	title: "Week 40 Recruiter",
	preheader: "Three roles cleared every filter.",
	palette: { ...atelicPalette, accent: "#0B6E4F" },
	children: (
		<>
			<Masthead title="Recruiter" />
			<TitleCard
				eyebrowText="Week 40"
				headlineLines={["Three cleared", "every filter."]}
				lede="Two of them are remote."
			/>
			<Eyebrow text="Shortlist" />
			<Card>
				<Item
					name="Pinewood Cabinetry"
					right="4.5"
					subparts={["Staff engineer", "Remote"]}
					body="They answered inside a day."
					linkText="Posting"
					url="https://example.test/posting"
					last
				/>
			</Card>
			<Footer meta="Run 2026-10-05" />
		</>
	),
});
```

### Mobile First

Runner emails are mobile first. A layout that squashes on a phone is fixed here, in the components every runner shares, never in a report page. A fixed column table is for numbers alone and never carries a name; names go in a `RecordStack`. One long token (an address, a path, a long word in a narrow day) breaks inside its cell rather than holding the email open past the phone: the row pieces carry `wrapLong`, exported for a runner's own blocks (8.0.0).

Each piece's props and its look are on its type in `src/email/` (`RecordStack`, its timeline, and `Records` in `scoreboard.tsx`, `Masthead` and the failure page in `frame.tsx`), and the plain text twin of each, with the record's item type, in `text.ts`:

```tsx
const records = [
	{
		title: "Pinewood Cabinetry",
		url: "https://example.test",
		meta: ["Lead", "Longmont", "fit 14"],
		note: "Answered the audit inside a day.",
		badge: "Contacted",
		callout: { eyebrow: "Next", text: "Walk the Business Profile findings Thursday." },
	},
];

<Masthead title="Pipeline" meta="Week 39 · 09/21 to 09/27" />;
<Eyebrow text="MQL · 15" strong />;

<Card>
	<Row last>
		<RecordStack records={records} />
	</Row>
</Card>;

const text = recordStackText(records);
```

`renderEmail` builds the document shell itself and puts only the rows through React, because React emits no doctype, React 19 hoists and reorders head tags, and it would escape the `>` in `details>summary`. `renderFailureEmail` is the same shell around `FailurePage`. Both live at `@atelic-action/ui/email/render`, apart from the components, so a site that mounts a component on a page never pulls React's server renderer into its browser bundle.

The failure page takes an optional `step` and `fix` (4.1.0), on `FailurePageProps`:

```ts
renderFailureEmail({
	runnerTitle: "Brief",
	eyebrowText: "Week 47",
	step: "Claude model call",
	reason: "OAuth token revoked, status 401",
	fix: "Run claude setup-token, then push the new token to the vault.",
	logTail,
});
```

### The Mapping

Where the jq takes a pre rendered html string (`$rows`, `$body_html`, `$cells_html`, a records cell's `html`, a stat's caption), the React prop is `children` or a `ReactNode`. Where the jq escapes a string argument, the prop is a plain string and React does the escaping. Each component's props are on its type in `src/email/`.

| jq Function | Component |
|---|---|
| `eyebrow` | `Eyebrow` |
| `card` | `Card` |
| `fold` | `Fold` |
| `big_fold` | `BigFold` |
| `title_line` | `TitleLine` |
| `item` | `Item` |
| `note` | `Note` |
| `empty_row` | `EmptyRow` |
| `stat` | `Stat` |
| `stats_row` | `StatsRow` |
| `list` | `List` |
| `list_row` | `ListRow` |
| `lead_row` | `LeadRow` |
| `row` | `Row` |
| `fold_row` | `FoldRow` |
| `bar` | `Bar` |
| `group_row` | `GroupRow` |
| `target_row` | `TargetRow` |
| `scoreboard` | `Scoreboard` |
| `read_block` | `ReadBlock` |
| `sub_eyebrow` | `SubEyebrow` |
| `badge` | `Badge` |
| `day_strip` | `DayStrip` |
| none | `RecordStack` |
| `records` | `Records` |
| `masthead` | `Masthead` |
| `title_card` | `TitleCard` |
| `footer` | `Footer` |
| `page` | `renderEmail` |
| `failure_page` | `renderFailureEmail`, or `FailurePage` as body rows |

The plain text alternative part ports as plain functions with no React anywhere in them, each documented in `src/email/text.ts`. Every width counts Unicode codepoints, the way jq's `length` does.

`tst/email/expected/` holds frozen goldens generated from the jq library, and the component tests compare the rendered DOM against them. See that folder's README before touching one.

### Tokens

The sheets read a set of tokens beyond the theme's palette, type, radii, and layout. Each has a default, declared once in `styles/defaults.css` on `:where(.atelic-ui)`, which weighs nothing, so a theme's own `.atelic-ui` rule wins and sets one only to change it; every default is the value the sheets used before it was a token, so a site that sets none looks as it did (8.0.0). Every layered sheet imports `defaults.css` first, so a sheet loaded alone still finds its defaults. Only a default that is a literal value or a system keyword is declared there; an inherited color is `currentColor`, which is the same thing. Every other default stays at the read, marked "read in place" below: a default that names another token (`--menu-cta-bg` falls back to `--primary-fill`, then `--primary`), since declared on the root it would resolve once there and a band that restates the named token below it would no longer reach it, as `--primary-fill` and `--primary-ink` never have; a chain read more than once is written once as a private property on the component's own root (`--_menu-cta-bg` on the menu's sheet, `--_header-gutter` on the bar), where it resolves below any band. Also read in place: one computed on the element itself (`--hero-split-pad`), an inherited one other than a color (`--callout-sub-font`, the plain address's `--footer-nap-weight`), since a custom property cannot hold `inherit`, and `--hero-stack-gap`, whose gaps each keep their own value unset. `defaults.css` lists them in one comment, and `Foundations/ThemeTokens`' `BandRestatingPrimary` and `Chrome/SiteMenu`'s `CTAInABandRestatingPrimary` prove a band reaches them (8.2.0). No layered sheet paints a raw color anywhere else: `tst/no-raw-colors.test.ts` sweeps every sheet in `src/styles/` but the ones it excludes by name with a reason (`app.css`, Tailwind source outside the layer, and `theme.css`, the palette itself), and fails on a hex, a color function, or a named color outside a token's declaration in the defaults sheet, with its few exceptions listed in the test, each with its reason.

**The primary does three jobs, and each has its own token.** `--primary` is the brand color as a mark: lines, rules, focus rings, icons, stars, dots, and accents that carry no words. `--primary-fill` is the primary as a field that carries words: the primary button, the dock's launcher and panel head, the split hero and the callout panel bands, the price band, the menu's badges and highlighted row, the reveal slider's after label, the map's directions chip, a step bubble's badge; the words on it read `--on-primary`, and its hover and press darken it, so they stay distinct even where a theme's fill is its old hover shade. `--primary-ink` is the primary as words on `--surface` and `--surface-alt`: the eyebrow, a serif accent in a heading, the current nav entry and panel link, inline accent links, a feature number, the info tone. Both new tokens fall back to `--primary` where they are read, so a site that sets neither looks as it did, and a band that restates `--primary` carries both with it. A bright brand color that cannot pass text contrast keeps `--primary` and sets the other two deeper; the practice's theme (`src/styles/theme.css`) sets `--primary` `#fc4a1a`, `--primary-fill` `#d63a10` (white on it 4.70 to 1), and `--primary-ink` `#b8300b` (5.38 to 1 on `--surface`, 4.97 on `--surface-alt`, 4.80 under the bar's hover tint).

| Token | Default | What it colors or sets |
|---|---|---|
| `--primary-fill` | `--primary`, read in place | Every primary field that carries words: `.btn-primary`, the dock's launcher, panel head, and lead icon, the split hero and callout panel bands, the price band, a step bubble's badge, a menu badge, a highlighted menu row, the reveal slider's after label, the map's directions chip. Its hover is 84% of it mixed with `--shade`, its press 74% |
| `--primary-ink` | `--primary`, read in place | The primary's words on `--surface` and `--surface-alt`: the eyebrow, `em.serif` and a heading's `.serif`, the current nav entry and group on the solid bar, the current panel link, inline accent links and hovers, feature numbers and links, the FAQ's links, the gate's brand line and links, the info tone, the surface button inside `.on-primary` |
| `--on-primary` | `#fff` | Anything set on the primary fill: a primary button's words, the dock's head and lead icon, the split hero's copy and accent, the callout panel, the price band, a step bubble's badge, a menu badge, a highlighted menu row, the feature card. Read whole, never softened, since a fill cut to pass leaves no room for a mix |
| `--on-dark` | `#fff` | Anything on a dark band or over a photograph: the skip link, the transparent header and its current entry (8.1.0), the dark header's text (mixed with `--surface`), the phone menu's rules, the footer's headings and links, a hero's headline, the contact card, the process band, a ghost button and a chip on dark, the reveal slider's handle |
| `--on-dark-chip` | `#efe7da` | A chip's words on a dark band (the credentials chips, `Chip onDark`) |
| `--on-dark-quiet` | `rgb(248 244 237 / 0.74)` | Quiet text on the dark process band |
| `--on-dark-faint` | `rgb(248 244 237 / 0.52)` | The quietest text on a dark band: the closing bar's copyright and credit (5.23 to 1 on `#151515`), where a light ground's gray such as `--neutral-500` falls short |
| `--shade` | `#000` | Pure shadow: a lightbox backdrop, a caption's wash, a headline's text shadow, the dark button's press, a primary fill's hover and press, the price card's ground, and the fallbacks behind `--hairline` and `--shadow-md`. A `::backdrop` that inherits no custom property (before Safari 17.4 and Chrome 122) falls back to `--backdrop-shade`, which `defaults.css` sets on the backdrop itself |
| `--scrim` | `#140f0b` | The warm wash a hero lays over its photograph, and the reveal slider's before label |
| `--placeholder-ink` | `#8a7c68` | The hatching and ring of a placeholder before photography exists |
| `--ink-inset` | `--ink-soft`, read in place | Soft words on the inset well (`--surface-inset`): a placeholder's shot brief, the map facade's hint, a profile placeholder, the reveal slider's before brief. `--neutral-600` read 4.4 to 1 there on the practice's palette, `--ink-soft` reads 6.14 |
| `--shadow-md`, `--shadow-lg` | `0 4px 14px rgb(0 0 0 / 0.08), 0 12px 32px rgb(0 0 0 / 0.06)`, `0 10px 30px rgb(0 0 0 / 0.12), 0 30px 70px rgb(0 0 0 / 0.1)` | Theme tokens a theme is expected to set, as every template's does: the raised shadow (an image frame, the map's chip, a card) and the higher one (a lifted frame, a pricing card, a panel). The defaults are plain black at a low alpha, so a theme without them still draws a shadow and no site's tint leaks into another |
| `--font-script` | `"Brush Script MT", "Segoe Script", "Snell Roundhand", cursive` | The sign off's script line, a token a theme is expected to set: the templates self host Yellowtail and name it there. The package bundles no font, so its default is a generic chain of the system scripts |
| `--hover-tint` | `rgb(33 28 23 / 0.06)` | The light bar's hover behind a nav entry |
| `--mark-height`, `--mark-ground` | `88px`, `#fff` | Another organization's mark (`MarkRow`): its height in a row, and the ground of the card `FeatureDetail` pins it on over a photo (`marksOn="media"`), where the height is 60px, 44px on a phone |
| `--review-gold` | `#f5b301` | The footer rating's stars when the theme sets no `--star-fill` |
| `--grade-a` to `--grade-d`, each with `-line` and `-bg` | A `var(--tone-good)` (`#197538`) on its ground `var(--tone-good-bg)`, B `#8a5f00` on `#c99a1a`, ground `#fdf5dc`, C `var(--tone-warn)` (`#a84500`) on `#e8650a`, ground `#fff0e3`, D `var(--tone-bad)` (`#b3261e`) on its ground `var(--tone-bad-bg)` | The grade chip's words, rule, and ground, green to red whatever the brand is. A grade whose value is a tone's reads the tone, so a theme restating the tone moves both |
| `--weight-light`, `--weight-regular`, `--weight-medium`, `--weight-semibold`, `--weight-strong`, `--weight-bold`, `--weight-heavy` | 300, 400, 500, 600, 650, 700, 800 | Every font weight in every layered sheet. A font kit with only 400 and 700 maps each name to one of those (medium to 400, semibold, strong, and heavy to 700), so the browser synthesizes no weight |
| `--brand-mark-height` | `30px` (20px inside `ArtifactShell`) | The header mark's height, and a sent document's recipient mark; the width follows the image's own ratio |
| `--sticky-cta-space` | `0px`, read in place | The room the phone's sticky bar reserves wherever it can show, from the first measure and before it slides in, which the closing bar pads its foot by; `SiteShell` sets it on its root from `StickyCTABar`'s measurement, and a theme never does |
| `--header-max`, `--header-gutter` | `--max-width`, `--gutter`, read in place (on the bar, and on the light menu's top row, which sits where the bar's content does) | The bar's and the mega panel's width and side gutter, for a design that runs the bar wider than the content (8.1.0) |
| `--nav-open-bg`, `--nav-open-ink` | `--hover-tint` read in place, `currentColor` (the bar's words) | The open group's pill (8.1.0) |
| `--nav-phone-pad`, `--nav-phone-size` | `6px 16px 6px 12px`, `0.95rem` | The header phone pill's padding and its number's size (8.1.0) |
| `--heading-transform`, `--heading-weight`, `--heading-tracking`, `--heading-color` | `none`, `--weight-heavy`, `-0.02em`, `currentColor` (inherited) | Every `h1` and `h2` the package sets (section headings, the heroes', the page hero's). The color never reaches a heading on a ground that says it is dark or the primary fill, by `data-ground` (8.2.0: every such section the package draws wears it, the hero, the process band, the callout panel, the price band, the credentials band, the contact card, and a site's own dark band may) or by `.on-primary` or `.on-dark`, nor one a component colors itself (8.1.0) |
| `--subheading-tracking` | `-0.015em` | Every `h3`'s tracking, and two thirds of it every `h4`'s (`-0.01em` at the default), as `--heading-tracking` reaches `h1` and `h2`; a brand setting headings flat sets it to `0` (8.2.0). Set a length; a theme that sets `normal` gets `normal` on `h3` and a flat `h4` (8.3.0: the `h4` took its parent's tracking) |
| `--hero-kicker-weight`, `--hero-kicker-tracking`, `--hero-kicker-size` | the eyebrow primitive's own (`--weight-medium`, `0.18em`, `0.74rem`), read in place from its private properties | The hero's eyebrow line, both layouts (8.2.0) |
| `--hero-lead-measure` | `52ch` | The hero's lead paragraph's measure, both layouts (8.2.0) |
| `--hero-stack-gap` | none; unset, each gap keeps its own (18, 22, and 32px on the full hero, 12, 22, and 26px on the split hero), read in place | One gap between the hero's kicker and headline, headline and lead, and lead and actions, both layouts (8.2.0) |
| `--hero-gap-kicker`, `--hero-gap-lead`, `--hero-gap-actions` | `--hero-stack-gap` when set, else the gap's own (kicker to headline 18px, 12px on the split hero; headline to lead 22px; lead to actions 32px, 26px on the split hero), read in place | Each of the hero's three gaps on its own, both layouts (8.3.0) |
| `--hero-lead-leading` | `1.55` | The hero's lead paragraph's line height, both layouts (8.3.0) |
| `--hero-kicker-display`, `--hero-kicker-leading` | `inline-block`, declared in `defaults.css`; inherited, read in place | The hero's kicker as the inline block it has been, in a line box of the copy's leading that stands it taller than its type; `block` with a leading of its own lays it out as a block whose height is that leading, so a design's kicker takes its drawn height (8.3.0) |
| `--hero-actions-gap` | `14px` | The gap between the hero's actions, side by side or stacked (8.3.0) |
| `--hero-split-photo-min` | `230px` | The split hero's photo height on a phone, where it stacks over the copy; a design that wants the photo to stand taller there sets it (9.8.0) |
| `--hero-split-pad-block` | `--section-space`, read in place | The split hero's copy column's top and bottom padding; over a transparent bar from 900px the bar's height is added above it, as before (8.3.0) |
| `--hero-lead-size` | `clamp(1.05rem, 2.2vw, 1.35rem)` | The hero's lead paragraph (`subtitle`), both layouts; a split hero whose lead wraps too long sets it smaller (8.2.0) |
| `--card-title-color` | `currentColor` (inherited) | A `FeatureGrid` card's title (8.1.0) |
| `--callout-transform`, `--callout-sub-font` | `none`, inherited (read in place, since no custom property can hold `inherit`) | A `CalloutPanel` title's case and its line's face (8.1.0) |
| `--callout-sub-transform`, `--callout-sub-tracking` | `none`, `normal` | A `CalloutPanel` subtitle's case and tracking (8.2.0) |
| `--proof-star-fill` | `--primary`, read in place | A star row in a `ProofStrip` value (8.1.0) |
| `--hero-split-pad` | the wrap's edge, computed on the copy (read in place) | The split hero's copy sides (8.1.0) |
| `--footer-mark-height`, `--footer-nap-weight` | `38px`, `--weight-semibold` (the plain address: the column's own, read in place, since no custom property can hold `inherit`) | The footer lockup's mark and the address, phone, and email lines (8.1.0) |
| `--footer-link`, `--footer-link-hover` | `--neutral-200`, `--on-dark`, read in place | The footer's column links and every footer link's hover, apart from the neutrals that also draw outlines (8.2.0) |
| `--footer-link-hover-decoration` | `none` | The line a footer column link and a contact line take on hover (`underline`), for a theme whose links are already the hover's color, where a hover by color alone shows nothing (8.2.0) |
| `--footer-link-size` | `1em` (the footer's own size, as the links always inherited) | The footer's column links' size, to a design's proportion (8.3.0) |
| `--footer-brand-width` | none; unset, the brand column's share is 1.4, or 2 beside the hours from 1100px, read in place | The brand column's share of the footer's row from 760px, a link column's being 1 (8.3.0) |
| `--closing-rule-inset` | `0px` | How far in from each side the rule above the closing bar starts; `max(var(--gutter), calc((100% - var(--max-width)) / 2 + var(--gutter)))` sets it inside the content's width (8.3.0) |
| `--closing-link`, `--closing-link-hover` | `--neutral-300`, `--surface` mixed 96% with `--on-dark`, read in place | The closing bar's links, the credit's among them, and their hover. Their own pair, since the closing bar's links have always read a step quieter than the footer's (8.2.0) |
| `--menu-card-bg`, `--menu-card-ink` | `--primary-deep`, `--on-primary`, read in place | The mega panel's feature card: its ground, and its eyebrow, headline, line, and ticked points. The card is the primary field (`.on-primary`), so its button stays light; a theme that sets a light ground here checks the button against it (8.2.0) |
| `--menu-rule` | `--hairline`, read in place | The light phone menu's row dividers (8.2.0) |
| `--menu-badge-bg`, `--menu-badge-ink`, `--menu-cta-bg`, `--menu-cta-ink` | `--primary-fill`, `--on-primary` (as 8.0.0 drew them), read in place | The phone menu's badge and call to action. A theme whose sheet's ground equals its primary sets them to `--on-primary` and `--primary-ink`, or they vanish into the sheet (8.1.0) |
| `--link-columns-min` | `170px` | The least a `LinkColumns` column narrows to (8.1.0) |
| `--field-label-font`, `--field-label-size`, `--field-label-weight`, `--field-label-case`, `--field-label-tracking`, `--field-label-color` | `--font-mono` read in place, `0.74rem`, the inherited weight read in place, `uppercase`, `0.1em`, `--neutral-600` read in place | Every form field's label: `.field label`, and the labels of `AddressSearch` and `MultiSelect`; a design with labels in the body face sets `--field-label-font: var(--font-sans)`, `--field-label-case: none`, `--field-label-tracking: 0`, and its own size and weight (8.5.0) |
| `--field-border` | `--neutral-200`, read in place | Every form field's border, the pickers' and their lists' included (8.5.0) |
| `--field-error-size`, `--field-error-weight`, `--field-error-border-width` | `0.82rem`, the inherited weight read in place, `1.5px` | A refused field's message size and weight, and its border's width (8.5.0) |
| `--form-footnote-size` | `0.82rem` | The contact form's footnote size (8.5.0) |
| `--field-padding-block`, `--field-padding-inline` | `14px`, `16px` | Every form field's padding, the services button and the address search with them, so a form stays even (the search keeps its 44px for the pin) (8.5.0) |
| `--page-hero-kicker-font`, `--page-hero-kicker-size`, `--page-hero-kicker-weight`, `--page-hero-kicker-tracking` | `--font-mono`, and the eyebrow's own size, weight, and tracking, read in place | `PageHero`'s kicker, as `--hero-kicker-*` set the hero's (8.5.0) |
| `--contact-section-main`, `--contact-section-side` | `5`, `3` | `ContactSection`'s columns' grow ratio, the 1.25 to 0.75 the contact design draws; each at least 1, or a column alone on its line stops short of the width (8.6.0) |
| `--contact-section-main-basis`, `--contact-section-side-basis` | `30.25rem`, `18.25rem` | The widths the columns grow from: they stand side by side while both and the gap fit, about 900px on a site's default gutter (8.6.0) |
| `--contact-section-gap`, `--contact-section-side-gap`, `--contact-section-card-pad` | `clamp(24px, 4vw, 56px)`, `24px`, `clamp(20px, 3vw, 34px)` | The gap between the columns (and between the card and the column under it), between the side column's items, and the card's padding (8.6.0) |
| `--page-hero-title-size`, `--page-hero-pad-block` | `clamp(2.4rem, 7vw, 4.2rem)`; none, each side keeping its own padding, read in place | `PageHero`'s headline size, and its band's top and bottom padding alike (8.5.0) |
| `--heading-fit` | `calc(100cqi / 11)` | The most a page or section heading grows to, by the width of its column, so an ordinary long word (sixteen letters in heavy capitals) fits a line whole: every heading size the sheets set (`h1` to `h3`, `PageHero`, `Hero`, `FeatureDetail`, the blog post's title) is the smaller of its own clamp and this. The column is the nearest heading container (`SectionHeading`, a hero's copy, the page hero's measure, a feature row's copy); a heading in none is held to the viewport. A theme whose heading face runs wider sets a larger divisor (9.12.0) |
| `--form-footnote-align`, `--form-footnote-link-weight`, `--form-footnote-link-color` | each the inherited value, read in place | The contact form's line under its button (`footnote`, now `.form-footnote` in the sheet rather than an inline style): its alignment, and its links' weight and color (8.5.0) |
| `--hours-rule`, `--hours-time-font`, `--hours-time-size` | `1px dashed --neutral-200` and `--font-mono`, read in place; `0.85rem` | `HoursTable`'s line under each row (a whole border value: `1px solid var(--hairline)` for a solid hairline), and its times' face and size (8.5.0) |
| `--expandable-ground` | `--surface`, read in place | The ground an inline `ExpandableText` control fades over at the end of its clamped line; a form in a card sets `var(--card)` (8.5.0) |
| `--expandable-gap` | `0.75em` | The gap between an `ExpandableText`'s paragraphs when it folds by paragraph (`paragraphs`), the folded ones included; `PageHero` sets it to its lead's `22px` (10.7.0) |
| `--field-error`, `--field-error-border`, `--field-error-bg` | `--primary-ink` (then `--primary`), `--primary-deep`, `--primary-tint`, read in place | A refused field's message, a refused field's border, and the count of fields to fix over the form: its words, border, and ground. A design that sets errors in the tone palette sets `--field-error: var(--tone-bad)`, `--field-error-border: var(--tone-bad)`, and `--field-error-bg: var(--tone-bad-bg)` (8.5.0) |
| `--section-space`, `--block-gap`, `--card-min` | `clamp(56px, 9vw, 120px)`, `44px`, `240px` | The section rhythm where no `base.css` sets it (an app importing `components.css` alone); with `base.css` the density settings win (see [Density](#density) for where they are written) |
| `--eyebrow-size` | `0.74rem` | Every eyebrow's size (`Eyebrow`, `SectionHeading`'s kicker), and so the hero's and the page hero's kickers, which read it unless `--hero-kicker-size` or `--page-hero-kicker-size` is set (10.17.0) |
| `--proof-label-size` | `0.86rem` | A `ProofFact`'s label, in a `ProofStrip` or a `Marquee` (10.17.0) |
| `--footer-heading-size`, `--footer-brand-heading-size` | `0.84rem`, `0.72rem` | The footer's column headings, and the smaller heading over the hours when they sit in the brand column (10.17.0) |
| `--highlight-badge-size`, `--menu-badge-size` | `12.5px`, `0.66rem` | A `HighlightCard`'s badge, and the badge on an entry in the header's menu and in the phone menu (10.17.0) |

The review carousel's dots and a ghost button's outline already read neutral tokens a theme sets, so they take none of their own: the dots `--neutral-200` (hover `--neutral-500`, current `--ink`), the outline `--neutral-300` (hover `--ink`). Three more read a fallback in place: `--star-fill` colors every filled star (`StarRating`'s, which falls back to the text color, and the footer's rating, which falls back to `--review-gold`), `--font-condensed` sets a `CalloutPanel` title's face, and `--neutral-700` colors prose bodies (`ProseBlocks`, the blog's index and post), falling back to `--ink`. The tone palette (`--tone-good` and its kin) is declared with the defaults and described under [Page Components](#page-components).

`@atelic-action/ui/tokens` carries the palette and the font stacks with no React import, so a build script or a plain text renderer can read them. `toThemeCSS(palette)` writes the palette out as the site token declarations (`--surface`, `--surface-dark`, `--card`, `--ink`, `--primary`), and `themeTokenMap` exposes which palette key each token takes.

Every color the palette sets words in reads 4.5 to 1 or better on both the paper and the ground, which `tst/tokens/tokens.test.ts` holds (8.0.0). `faint` departs from the jq's value on purpose: the brand kit's Faint, `#6e6757`, where the jq has `#8a8272`, which reads 3.38 to 1 on the ground at the 11px a masthead's title and meta are set in; the new value reads 4.99 on the ground and 5.43 on paper. `accent` (`#FC4A1A`) is the mark and never small words (3.31 on paper, 3.04 on the ground); words take `accentInk`, the brand kit's Orange Ink, `#B8300B` (5.86 and 5.38). `accentInk` is optional: for a palette that names only an accent, `accentInk(palette)` darkens the accent toward black one step at a time until it reads 4.5 on both grounds (`#FC4A1A` alone gives `#C73A15`), keeps an accent that already passes as it is, and falls back to the ink for a color that is not a hex. `contrastRatio(a, b)` is the WCAG ratio it measures by. No piece sets white words on the accent; a runner that does uses the brand's fill, `#D63A10`, not the accent. The palette carries three more optional keys beyond the jq's eight: `up` (`#2F7A4B`, a calm green, 5.07 on paper) and `down` (`#B23A2E`, a calm red kept well apart from the orange accent, 5.74), the colors a record's aside or a change wears by its direction, and `warm` (`#966319`, an amber between `up` and the accent, darkened from the jq's `#B7791F`, which read 3.52, to 4.96 on paper and 4.55 on the ground) for a record's aside that is cooling but not cold. They are optional so a client palette written before 0.5.0 still compiles, and a palette without them borrows the Atelic values. None maps to a site token.

## Page Components

The blocks a page composes, each styled in `styles/components.css` inside the `atelic-ui` layer, so a site's own unlayered rule resizes or recolors any of them. They were cut from a client's baseline writeup on 2026-10-02 (ATE-600), which is the worked example of them on one page.

Each says what it is for in the [Component Index](#component-index), and its props, their defaults, and how it behaves on a phone, to a keyboard, and on paper are on its doc comments in `src/components/`.

**StarRating outside a site.** It is the one component that does not sit under `.atelic-ui` or read a theme token: its styles are in `styles/star-rating.css`, and its two colors are the `--star-fill` and `--star-outline` custom properties, falling back to the text color and a faint tint of it. An app that installs the package for this component alone imports that one sheet, not `components.css`.

**Tones.** `good`, `warn`, `bad`, `info`, and `muted` are the one palette the package carries, because good, a warning, and broken read green, amber, and red whatever the brand is. A component sets `data-tone`, and `--tone`, `--tone-fill`, and `--tone-bg` follow for whatever sits inside. A site's theme may restate `--tone-good` and the rest on `.atelic-ui`; `info` and `muted` come from the theme's own primary and neutral tokens.

## In an App

The page components also work in an app that has its own base styles (Tailwind, shadcn) and wears none of the site chrome. Three things make that so (0.10.0):

1. **The same root class, without the site base.** Every rule in `styles/components.css` answers to `.atelic-ui`. An app imports no `base.css`, so the class brings no resets with it, and an app puts the class on the region that holds a package component and nothing else in it restyles. Prefer a region to `body`: the components use plain class names (`.stat .num`, `.callout`, `.note`), and an app with markup of its own under those names would have a page wide scope reach it. `body` is right only for an app that has checked it has none, and it is the one way to cover a component rendered in a portal.
2. **The app imports one sheet**, `@atelic-action/ui/styles/components.css`, and neither `base.css` nor `chrome.css`. An app's own unlayered CSS always wins over the package. With Tailwind the app **must declare the layer order before any stylesheet loads**, in a `<style>` in the `<head>` of its `index.html`: `@layer properties, theme, base, atelic-ui, atelic-ui-theme, components, utilities;` (`atelic-ui-theme` matters only on a site that imports `styles/theme.css`; named there, Tailwind's components and utilities outrank it. The theme sets plain names such as `--primary`, `--card`, `--radius-*`, and `--font-*`, which a Tailwind and shadcn app reads as its own, so an app with that stack does not import the theme and writes its own tokens). A layer ranks by where it is first named, and a bundler is free to name the package's first, which ranks it below Tailwind's reset; the reset then strips the padding, margins, and borders off every component, while colors and type still look right, so it is easy to miss. Named there, the package ranks above the reset and below the app's utilities.
3. **The app maps its tokens** onto the ones the components read, in its own stylesheet on the same scope:

| Token | What it colors |
|---|---|
| `--ink`, `--ink-soft` | Text and quieter text |
| `--neutral-100`, `--neutral-200`, `--neutral-500` | Hairlines, tracks, and captions |
| `--surface-alt` | The quiet ground behind a muted tone |
| `--ui-primary` (falls back to `--primary`), `--primary-bright`, `--primary-tint` | The accent, its brighter fill, and its tint |
| `--ui-card` (falls back to `--card`) | A raised surface |
| `--font-sans`, `--font-mono`, `--radius-sm` | Type and the small radius |
| `--tone-good`, `--tone-warn`, `--tone-bad`, each with `-fill` and `-bg` | Optional: the package defines these, and a dark theme restates them |

`--ui-primary` and `--ui-card` exist because an app's own `--primary` and `--card` may hold something else: shadcn keeps bare HSL channels there, which are not a color on their own. A site sets neither and nothing changes.

```css
/* app.css */
.atelic-ui {
	--ink: hsl(var(--foreground));
	--ink-soft: hsl(var(--muted-foreground));
	--neutral-500: hsl(var(--muted-foreground));
	--neutral-200: hsl(var(--border));
	--neutral-100: hsl(var(--muted));
	--surface-alt: hsl(var(--muted));
	--ui-primary: hsl(var(--brand));
	--primary-bright: hsl(var(--brand));
	--primary-tint: color-mix(in srgb, hsl(var(--brand)) 12%, transparent);
	--ui-card: hsl(var(--card));
}
```

**Unit tests.** The package ships TSX source, and Vitest compiles it like any other module. A file under `node_modules` has no tsconfig of its own to name a JSX runtime, so a test that renders a package component fails with `React is not defined` until the test config says which to use: `esbuild: { jsx: "automatic" }` at the top level of `vitest.config.ts`. The app build needs nothing, since the React plugin sets it for Vite.

`StarRating` needs none of this: its sheet is unscoped and reads no token. The chrome (`SiteHeader`, `Footer`, and the rest) and `NotFound` remain site shaped and are not meant for a signed in app.

## The App Shell

`@atelic-action/ui/app` is the shell every signed in Atelic app is built on, moved here from `template-application`'s `src/shared` and its two stores in 1.0.0: the mobile first frame (the desktop rail, the tab bar, the menu sheet), the `AppPage` scaffold and its toolbar, the auth guard, Google sign in with a JWT and refresh session against a JSON api, the transport and query layers, the auth and units stores, and the helpers the template carried (dates, phrasing, units, search, envelopes). `@atelic-action/ui/app/ui` is the shadcn kit the shell is set in. Unlike the rest of the package the shell imports TanStack Router and is styled with Tailwind, since an app is built on both. [ui.atelic.me/app](https://ui.atelic.me/app) shows all of it running a made up bakery.

### The Provider

The shell reads nothing from the app's files. The app hands it its facts once, through `AppProvider`, rendered around the router so the stores are hydrated before the first route loads:

```tsx
// src/main.tsx
import { AppProvider, ErrorFallback } from "@atelic-action/ui/app";
import { appConfig } from "@/app/config";
import { navItems } from "@/app/nav";

createRoot(rootElement).render(
	<StrictMode>
		<Sentry.ErrorBoundary
			fallback={(props) => <ErrorFallback {...props} showDetails={import.meta.env.DEV} />}
		>
			<AppProvider config={appConfig} nav={navItems}>
				<RouterProvider router={router} />
			</AppProvider>
		</Sentry.ErrorBoundary>
	</StrictMode>,
);

// src/routes/__root.tsx
function RootLayout() {
	return (
		<AuthGuard>
			<AppLayout>
				<Outlet />
			</AppLayout>
		</AuthGuard>
	);
}
```

Its props are on `AppProvider` in `src/app/AppProvider.tsx` and `AppConfigProvider` in `src/app/context/AppContext.tsx`, and the config's keys on `AppConfig` in `src/app/config.ts`.

Inside it, `useAppConfig()` and `useNav()` read the two facts, and `useUser()` the signed in user. The transport and the stores run outside React, so the provider also records the config where they read it; code that calls the api before the provider first renders calls `configureApp(appConfig)` itself. `AppConfigProvider` is the config and nav alone, for a test that mounts one surface.

**The user type.** The shell knows the fields it reads (`AppUser`: the name, the avatar, the username, the unit preferences). An app registers its own user once, and `useUser`, `useAuthStore`, and `session.me` hand it back typed in full:

```ts
// src/app/types.ts
declare module "@atelic-action/ui/app" {
	interface Register {
		user: User;
	}
}
```

**The stores moved with the shell**, because the transport cannot work without the auth store and the user context keeps the units store in step with the account. Both persist under the app's prefix exactly as before (`<storagePrefix>-auth`, `<storagePrefix>-units`), so a signed in browser stays signed in across the move. An app's own stores (`cookingStore` in pinole) stay in the app.

### The Stylesheet

The shell is Tailwind and shadcn, shipped as source like everything else here. `@atelic-action/ui/styles/app.css` carries the shadcn token mapping (`@theme`), the default light and dark token values, the base layer, and the `ap-*` scaffold; the app imports it straight after Tailwind, in its own Tailwind entry, and overrides any value in its own theme after it:

```css
/* src/styles/globals.css */
@import "tailwindcss";
@import "@atelic-action/ui/styles/app.css";

@plugin "tailwindcss-animate";
@plugin "@tailwindcss/typography";

/* The app's @font-face rules (it serves the files), then its own tokens. */
```

The import has to come before any other rule, or it is dropped without a word: the build passes and the shell renders unstyled. Tailwind never scans `node_modules`, so the sheet carries `@source "../app";`, which points Tailwind at the shell's components relative to the sheet, and the app adds nothing. An app that keeps its own tokens and does not import the sheet adds the equivalent line from its own stylesheet instead:

```css
@source "../../node_modules/@atelic-action/ui/src/app";
```

Proven on a copy of pinole-app thinned onto a packed tarball: with the line or the import, the built CSS holds every utility the shell uses; with neither, 165 of them are missing.

The light theme's words pass 4.5 to 1 on what they sit on, and `tst/app/app-contrast.test.ts` reads the sheet to hold it there (8.0.0). Two stock shadcn values fell short and moved: `--destructive` is `0 72.2% 50.6%` (`#dc2626`; 4.63 to 1 under `--destructive-foreground`, 4.83 as words on a card, 4.66 on the ground) and `--muted-foreground` is `240 3.6% 43.5%` (`#6b6b73`; 4.81 on `--muted` and `--accent`, the grey a highlighted row wears). `--color-destructive-hover` is the fill mixed 85% with black, for a destructive fill's hover and press and for destructive words on the grey while pressed, so hovering never lightens the fill under its words. The provider's sonner toaster shows rich colors, whose stock light tones read 4.25 (success), 4.34 (error), 4.35 (info), and 3.07 (warning); the sheet darkens each tone's words through sonner's own variables, on a selector one element more specific than sonner's so the load order does not matter: success `hsl(140, 100%, 24%)` 5.22, info `hsl(210, 92%, 40%)` 5.28, warning `hsl(31, 92%, 32%)` 5.52, error `hsl(360, 100%, 41%)` 5.11. Destructive words read `--color-destructive-ink`, which falls back to `--destructive`, so the light theme's one red serves both; the dark theme sets `--destructive-ink` to `0 90.6% 70.8%` (red 400, `#f87171`, 6.48 to 1 on its card, 5.62 on the grey highlight), since its fill, `0 62.8% 30.6%`, read 1.79 to 1 as words on the card (8.1.0). The rest of the dark theme's values are shadcn's and are not yet checked. The sheet sits outside the `atelic-ui` layer on purpose: its tokens and resets are in Tailwind's base layer and the scaffold is unlayered, as the template carried them, so the shell renders as it did.

### The Kit

`@atelic-action/ui/app/ui` exports the shadcn components the template carried: `Accordion`, `Alert`, `AlertDialog`, `Avatar`, `Badge`, `BadgeList`, `Button`, `Callout`, `Card`, `Checkbox`, `ClearButton`, `Command`, `CountryDropdown`, `Dialog`, `DropdownMenu`, `Form`, `Input`, `Label`, `OptionSelect`, `Pagination`, `Popover`, `Progress`, `SearchInput`, `Select`, `Separator`, `Sheet`, `Slider`, `Switch`, `Textarea`, and `Tooltip`, each with its parts. A new kit component lands here, not in an app, and it is written by hand into `src/app/ui/` and exported from its `index.ts`: the package carries no `components.json`, because `bunx shadcn add` writes its imports through the `@/` aliases the package never uses (consumers resolve none of ours), so a component taken from the shadcn registry has its imports made relative before it lands. The main entry adds the frame and its pieces (`AppLayout`, `AppPage`, `AppPageToolbar`, `Breadcrumbs`, `SectionCards`, `ActionButton`, `FormActionButtons`, `PageSkeleton`, `PageError`, `AuthGuard`, `ErrorFallback`, `GoogleGlyph`).

**What a reader and a keyboard get (8.0.0).** Each kit component's names, roles, focus, and defaults are on its doc comments in `src/app/ui/`, and the frame's in `src/app/layout/` and `src/app/ErrorFallback.tsx`.

**The toolbar's notice.** `AppPageToolbar`'s `notice` sits beside the row on a desktop (1024 and up), where `.ap-tools` is one wrapping row: after the search and the actions, before the filters. Below 1024, where the toolbar stacks, it is a line of its own under the search and the actions and above the filters. It is a plain block, never a live region (Component Rule 14).

The app's stack is optional peer dependencies, so a marketing site installs none of it: TanStack Router and Query, Tailwind, `sonner`, `zustand`, `zod`, `react-hook-form`, `class-variance-authority`, `clsx`, `tailwind-merge`, `cmdk`, the Radix primitives the kit uses, and `country-data-list`, at the ranges `template-application` already pins. An app that imports the shell has them all already.

### Thinning an App onto It

Delete `src/shared/`, `src/stores/authStore.ts`, `src/stores/unitsStore.ts`, and their tests (`tst/shared/`, `tst/stores/authStore.test.ts`, `tst/stores/unitsStore.test.ts`), then repoint every import:

| Old Path | New Path |
|---|---|
| `@/shared/components/layout` and every file in it | `@atelic-action/ui/app` |
| `@/shared/components/ui/<name>` | `@atelic-action/ui/app/ui` |
| `@/shared/components/AuthGuard`, `ErrorFallback`, `GoogleGlyph` | `@atelic-action/ui/app` |
| `@/shared/context/SidebarContext`, `@/shared/context/UserContext` | `@atelic-action/ui/app` |
| `@/shared/hooks/useDebounce`, `useIsDesktop`, `useWakeLock` | `@atelic-action/ui/app` |
| `@/shared/lib/<name>`, every file but `env` | `@atelic-action/ui/app` |
| `@/shared/lib/env` | The app's own `src/app/env.ts`: `export const env = parseEnv(import.meta.env);` |
| `@/shared/types`, `@/shared/types/query` | `@atelic-action/ui/app` |
| `@/stores/authStore`, `@/stores/unitsStore` | `@atelic-action/ui/app` |

Then the handful of edits the seam asks for:

1. **`src/app/config.ts`** resolves `apiBaseURL` itself (`env.VITE_API_BASE_URL ?? "https://api.example.com"`).
2. **`src/app/types.ts`** registers its `User` (above).
3. **`src/main.tsx`** wraps the router in `AppProvider`, and passes `showDetails={import.meta.env.DEV}` to `ErrorFallback`, which no longer reads the environment.
4. **`src/routes/__root.tsx`** keeps only `AuthGuard` and `AppLayout` around the `Outlet`; the query client, the rail state, the user, and the toaster are the provider's.
5. **`src/styles/globals.css`** keeps Tailwind, its plugins, its fonts, and any token of its own, and imports `app.css` in place of the `@theme` block, the token sets, the base layer, and the `ap-*` scaffold.
6. **`activeSection(pathname)`** takes the items now: `activeSection(pathname, navItems)`.
7. **`components.json`** no longer has a `src/shared` to add to; a new kit component is written by hand in the package's `src/app/ui/` (see [The Kit](#the-kit)).

**Tests.** Mocking `@atelic-action/ui/app` replaces what the app's own code imports from it, and nothing the shell imports from itself. A component that calls `session.me` sees a mock written over the entry (`vi.mock(import("@atelic-action/ui/app"), async (original) => ({ ...(await original()), session: mockSession }))`), but the transport reads the auth store, the token refresh, and the config through its own relative imports, so a mocked `useAuthStore` or `ensureValidToken` never reaches `apiFetch`. A test that runs through the transport (a feature's api module, a query hook) therefore drives the real shell and mocks only `fetch`:

```ts
import { configureApp, useAuthStore } from "@atelic-action/ui/app";
import { appConfig } from "@/app/config";

beforeEach(() => {
	configureApp(appConfig);
	useAuthStore.setState({
		token: "test-token",
		refreshToken: "test-refresh",
		expiresAt: Date.now() + 60 * 60 * 1000,
		user: testUser, // the app's own fixture user
		isAuthenticated: true,
	});
	vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ data: [] })));
});
```

An `expiresAt` an hour out keeps the refresh path quiet; one inside five minutes sends the transport to the refresh endpoint first, through the same mocked `fetch`.

## Storybook

Every component's states live as stories, and every story runs as a test in a real browser. The built Storybook is served at [ui.atelic.me](https://ui.atelic.me) for the people building with the package: `vercel.json` builds it with `bun run storybook:build` and serves `storybook-static/`, and it is never search inventory, so `stories/public/robots.txt` disallows everything and both of its heads (`.storybook/manager-head.html` and `preview-head.html`) carry `noindex`. The old `/app` and `/app.html` paths, where the app shell used to be shown, redirect to its stories.

```bash
bun run storybook        # the dev server on the repo's own source, at localhost:6006
bun run storybook:build  # the static site, written to storybook-static/ (gitignored)
bun run test:stories     # every story as a test, in headless Chromium
bun run test:run         # the unit tests in tst/, on jsdom, as before
```

The stories live in `stories/`, outside `src/`, one file per component in a folder mirroring it (`stories/chrome/SiteHeader.stories.tsx`), and import the components from `src/` by relative path, so they always show the code in the repo. The configuration is `.storybook/`. Neither publishes: the package's `files` names `src`, `dist`, `bin`, and the changelog. **[stories/README.md](stories/README.md) is how a story is written**: the names, the states a component needs, what a `play` function covers, how a bug a story exposes is marked and logged (one findings file per writer group, in `stories/findings/`), which files each group of writers owns, the components still owed, and the fixtures.

**The test run.** `vitest.config.ts` holds two projects. `unit` is the jsdom suite in `tst/`, unchanged, and `bun run test:run` runs it alone. `storybook` runs every story through `@storybook/addon-vitest` in Vitest's browser mode on Playwright's Chromium, headless: the story renders, its `play` function runs, and axe checks the page after it, failing the story on any violation (`a11y: { test: "error" }`). A story pins its width (`phone` 390, `tablet` 820, `desktop` 1280, `narrowDesktop` 1180, `smallDesktop` 900) and the run sizes the page to it, so layout is asserted as geometry. A marker for a known bug fails the run the day the bug is gone, accessibility markers included ([stories/README.md](stories/README.md#accessibility-and-bugs)). Playwright's Chromium is installed once per machine with `bunx playwright install chromium`; CI installs it with its system libraries and caches it.

**The frame.** A story is mounted the way its consumer mounts the component, chosen by the first segment of its title. Site pieces render inside a `.atelic-ui` root with every package sheet in a site's import order, then the practice's own theme sheet (`src/styles/theme.css`), then the fonts and the page ground (`.storybook/theme.css`). `App/` stories run inside `AppProvider` with a fixture app under a memory router, with the shell's Tailwind sheet mounted only while the story shows, so its reset never reaches a site story. `Email/` stories render their rows in the email theme on a 680 column, with no sheet at all.

**The layer order.** `.storybook/preview-head.html` names the layers before any sheet loads (`properties, theme, base, atelic-ui, atelic-ui-theme, components, utilities`), the line an app's `index.html` carries, since Storybook injects sheets in whatever order its modules load. `stories/foundations/CascadeLayers.stories.tsx` proves it: the package outranks Tailwind's reset loaded after it, an app's utilities outrank the package, and an unlayered rule wins with less specificity.

**The toolbar.** Density sets `data-density` on the story's root (default, compact, comfortable; see [Density](#density)), and the viewport menu offers the same widths the tests pin.

## Releases

What each release changed for a site, newest first, is in [CHANGELOG.md](CHANGELOG.md); the current contract is on the components.

## Working Beside a Site

Vite never reloads a package under `node_modules`, copied or linked. After each batch of package edits, or a package update under a running server, stop the site's dev server, delete its `node_modules/.vite`, and start it with `bun run dev --force`. Until then the page keeps its first version, or fails with "does not provide an export named". The site's own `src/` still reloads. Check the served file with `curl` before trusting a picture.

Use `http://localhost:<port>`, never `127.0.0.1`. Vite can listen on IPv6 alone, and then `127.0.0.1` answers nothing. Run `lsof -nP -iTCP:<port> -sTCP:LISTEN` before restarting a server that looks down.

## Proving an Unpublished Version

Prove a release on a site by copying it in, never by a link:

1. **Let the writer finish.** Copy a worktree only after everyone writing to it has committed and stopped, and tell anyone reviewing beside the proof not to commit into it. Before and after the copy, check that `git status --porcelain` is empty and HEAD is the commit being proven. A half written file can pass every gate and change only the layout.
2. **Install the site from its lockfile first,** while its `package.json` still names a published version. A frozen install fails once it names one npm does not have.
3. **Build the package** (`bun run build`), so `dist/` is current.
4. **Copy it in.** Move the site's `node_modules/@atelic-action/ui` aside whole, make a new folder in its place, and copy in the worktree's `src`, `dist`, `bin`, and `package.json` with `cp -R`. If the release adds a dependency or changes the version range of one, install that range with `bun add --no-save`.
5. **Run the site's gates,** browser tests included, and compare captures at 1280 and 390. Run at most two sites' builds at once, since the prerender crawls a local server. If one fails with `ETIMEDOUT` or `ECONNREFUSED` on `127.0.0.1`, rerun it alone before suspecting the release.
6. **Restore.** Delete the copy, move the original back, and run a frozen install. Raise the site's range only after the version is on npm.

A symlinked `src` fails for reasons of its own. Vite follows the link to files outside `node_modules/@atelic-action/ui`, so the site may not compile their JSX, and the browser tests can fail with "React is not defined" while the build passes. `bun add` with a `file:` folder also makes a link, and it brings a second React, so unit tests fail on hooks. Repeat any failure seen under a link with a copy before believing it. Never delete anything through a link, since that deletes the worktree's own files.

Bun caches a packed tarball by its name and version. Give each repack a new file name, install it with `--no-cache`, and find a string only the new build has in the installed copy before trusting a result. Before moving from a tarball to the same version on npm, delete the site's `node_modules/@atelic-action/ui`, or the tarball's files stay. A version published in the last few minutes may resolve only with `--no-cache`.

## Releasing

1. Bump `version` in `package.json`, add the release's entry to [CHANGELOG.md](CHANGELOG.md) under its version, and merge both to `main`: patch for a fix, minor for a new component or prop, major for a breaking prop or class rename.
2. Tag the merged commit `vX.Y.Z` with the same version and push the tag:

   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```

3. The Publish workflow checks that the tag matches the version, runs the gates, and publishes to npm with provenance. It authenticates through npm trusted publishing (the package's Trusted Publisher names this repo and `publish.yml`, and its allowed actions must permit direct `npm publish`, since a configuration created after 2026-09-03 allows only `npm stage publish` by default), so no token is stored, and it needs npm 11.5.1 or later, which Node 24 ships.
