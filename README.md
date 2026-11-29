# @atelic-action/ui

Shared UI for the Atelic templates: the site chrome (header, menu, footer, sticky CTA bar, and closing bar), the not found page and the routing that keeps it alive, the scroll spy hook, and the one base stylesheet. The marketing and artifact templates install it instead of carrying their own copies, so a chrome fix lands once and every site picks it up with `bun update @atelic-action/ui --latest`.

The package ships source, not a build. Its TSX and CSS arrive as written and compile inside each site's own Vite. The one exception is the access gate's server side, which ships compiled (see [The Access Gate](#the-access-gate)).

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
| `Callout` | `@atelic-action/ui/components` | Presents one finding, a title and an explainer in a tone, in a report or an app; it is not `CalloutPanel`, the business's headline claims. | [Components/Callout](https://ui.atelic.me/?path=/docs/components-callout--docs) |
| `Disclosure` | `@atelic-action/ui/components` | Folds away detail a reader may not need, as a document's native fold or as an app's controlled card. | [Components/Disclosure](https://ui.atelic.me/?path=/docs/components-disclosure--docs) |
| `MonthCalendar`, `MonthCalendarProps`, `MonthCalendarLabels` | `@atelic-action/ui/components` | Lets a visitor pick one day from the days a business works, as the When step of a request does. | [Components/MonthCalendar](https://ui.atelic.me/?path=/docs/components-monthcalendar--docs) |
| `MultiSelect`, `MultiSelectOption`, `MultiSelectProps` | `@atelic-action/ui/components` | Lets a reader tick any number of options from a list in a form or a filter, where a `Select` takes only one. | [Components/MultiSelect](https://ui.atelic.me/?path=/docs/components-multiselect--docs) |
| `Tabs`, `TabsItem` | `@atelic-action/ui/components` | Splits a page into panels behind a row of tabs when a reader needs one panel at a time, every panel staying in the page. | [Components/Tabs](https://ui.atelic.me/?path=/docs/components-tabs--docs) |
| `StackedBar` | `@atelic-action/ui/components` | Shows the parts of one whole as a single bar with a key, when each part's share matters; see `ColumnChart` for change over time. | [Components/StackedBar](https://ui.atelic.me/?path=/docs/components-stackedbar--docs) |
| `ColumnChart` | `@atelic-action/ui/components` | Compares one figure across periods in labeled groups, when a trend over time matters more than the parts of a whole; see `StackedBar`. | [Components/ColumnChart](https://ui.atelic.me/?path=/docs/components-columnchart--docs) |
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
| `BlogIndex` | `@atelic-action/ui/sections` | Lists a site's journal posts as a plain stack, newest first, for its archive page. | [Sections/BlogIndex](https://ui.atelic.me/?path=/docs/sections-blogindex--docs) |
| `BlogPost` | `@atelic-action/ui/sections` | Shows one journal post with its headline, byline, and body. | [Sections/BlogPost](https://ui.atelic.me/?path=/docs/sections-blogpost--docs) |
| `Breadcrumbs` | `@atelic-action/ui/sections` | Shows where a page sits under the site, as a trail of links back up to the home page, in a full width band under the header. | [Sections/Breadcrumbs](https://ui.atelic.me/?path=/docs/sections-breadcrumbs--docs) |
| `CalloutPanel` | `@atelic-action/ui/sections` | Pulls a few short claims about the business onto a primary field after a section's copy. | [Sections/CalloutPanel](https://ui.atelic.me/?path=/docs/sections-calloutpanel--docs) |
| `CTASection` | `@atelic-action/ui/sections` | Closes a page with the site's primary action, the last section on every page. | [Sections/CTASection](https://ui.atelic.me/?path=/docs/sections-ctasection--docs) |
| `ComparisonTable` | `@atelic-action/ui/sections` | Shows before and after, graded row by row, when the change is the point. | [Sections/ComparisonTable](https://ui.atelic.me/?path=/docs/sections-comparisontable--docs) |
| `ContactForm` | `@atelic-action/ui/sections` | Lets a visitor send the business a message; use it for a plain request, and `ScheduleRequestForm` when they ask for a time. | [Sections/ContactForm](https://ui.atelic.me/?path=/docs/sections-contactform--docs) |
| `ContactFormAddress`, `ContactFormConsent`, `ContactFormLabels`, `ContactFormPlaceholders`, `ContactFormThanks`, `ContactFormValues`, `ContactFormField`, `isPhoneNumber`, `isZIP` | `@atelic-action/ui/sections` | The shapes the contact form's opt in props take, what a visitor wrote, and the form's default phone and ZIP checks. | none |
| `ContactFormSent`, `ContactThanksWords`, `ContactFormFailure` | `@atelic-action/ui/sections` | What the contact form hands its thanks and its failure callback beside the endpoint's words, and the type of the thanks's words. | none |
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
| `RevealSlider` | `@atelic-action/ui/sections` | Compares two frames, such as before and after, by dragging a handle across them. | [Sections/RevealSlider](https://ui.atelic.me/?path=/docs/sections-revealslider--docs) |
| `ReviewCarousel` | `@atelic-action/ui/sections` | Shows a business's rating with one review at a time, for a page with room for a single quote; use `ReviewWall` for the full set. | [Sections/ReviewCarousel](https://ui.atelic.me/?path=/docs/sections-reviewcarousel--docs) |
| `ReviewWall` | `@atelic-action/ui/sections` | Shows every review on a page of its own, filterable and sortable; use `ReviewCarousel` for a highlight on another page. | [Sections/ReviewWall](https://ui.atelic.me/?path=/docs/sections-reviewwall--docs) |
| `SplitSection` | `@atelic-action/ui/sections` | Sets two columns side by side, copy beside copy or a photo beside copy, for any section that is neither a grid nor a list. | [Sections/SplitSection](https://ui.atelic.me/?path=/docs/sections-splitsection--docs) |
| `SiteConfig` and its member types (`Density` among them), `Surface`, `formatClock`, `formatHoursRange`, `isClosed`, `isHoneypotFilled`, `trackEvent` | `@atelic-action/ui/sections` | The site contract the sections read, and the hours, honeypot, and lead event helpers. | none |
| `GridLayout`, `GridLayoutProps`, `GridLayoutByColumns`, `GridLayoutByWidth` | `@atelic-action/ui/primitives` | Sets any set of items in one aligned grid, when the items should line up in columns rather than wrap as they please. | [Primitives/GridLayout](https://ui.atelic.me/?path=/docs/primitives-gridlayout--docs) |
| `HighlightCard`, `HighlightCardProps` | `@atelic-action/ui/primitives` | Lifts out one thing (a finished piece of work, an article, an event) as a card, when a page shows a few of them side by side. | [Primitives/HighlightCard](https://ui.atelic.me/?path=/docs/primitives-highlightcard--docs) |
| `Bubble`, `ImageFrame`, `ProseBlocks`, `QuoteCard`, `StarRow`, `TickList` | `@atelic-action/ui/primitives` | Holds an icon or a step number in a round tile (`Bubble`), frames an image, sets prose, a pull quote, a row of stars, and a tick list. | [Primitives/Bubble](https://ui.atelic.me/?path=/docs/primitives-bubble--docs) |
| `SiteShell` | `@atelic-action/ui/chrome` | Wraps a whole marketing page in its header, footer, and the rest of the chrome; reach for it first, and for the pieces alone only when a page differs. | [Chrome/SiteShell](https://ui.atelic.me/?path=/docs/chrome-siteshell--docs) |
| `BasePathProvider`, `useBasePath`, `useWithBase`, `joinBase`, `stripBase`, `hasBase`, `normalizeBasePath` | `@atelic-action/ui/routing` | The base path a site is served under, read by every piece that builds a link. | none |
| `joinBase`, `stripBase`, `hasBase`, `normalizeBasePath` | `@atelic-action/ui/routing/base-path` | The same pure base path helpers, built, for what Node runs. | none |
| `marketingConfig` | `@atelic-action/ui/vite` | A marketing site's whole Vite configuration as one call. | none |
| `buildRelease`, `sentryUpload`, `SentryUpload`, `environmentPlugin` | `@atelic-action/ui/vite` | The commit a build is filed under, the source map upload's settings, and the plugin that names the build's environment for the browser. | none |
| `isMiss`, `MissMatch`, `CATCH_ALL_ROUTE_ID` | `@atelic-action/ui/routing` | Whether a router's matches are a miss, for a site's root route. | none |
| `routerErrorOptions`, `RouteErrorFallback`, `RouteErrorProps`, `reportRouteError` | `@atelic-action/ui/routing` | Is the page a router shows when a route crashes, in place of a blank screen. | [Routing/RouteErrorFallback](https://ui.atelic.me/?path=/docs/routing-routeerrorfallback--docs) |
| `startErrorReporting`, `ErrorCatcherScript`, `ErrorCatcherScriptProps`, `errorCatcherScript`, `reportError`, `installCatcher`, `readCatcher`, `afterFirstPaint`, `throwLaunchCheck`, `LAUNCH_CHECK_MESSAGE` | `@atelic-action/ui/monitoring` | Error reporting in the browser: the inline early catcher, and the start that loads the Sentry SDK after first paint. | none |
| `reportServerError`, `reportServerErrorLater`, `WaitUntilContext`, `refusalError`, `scrub`, `reportRefusedResponse`, `withErrorReporting`, `parseDSN`, `parseStack`, `buildEnvelope` | `@atelic-action/ui/monitoring/server` | Error reporting from a function or the middleware, built for what Vercel runs uncompiled. | none |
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
| `--radius-sm` | `8px` | Small controls: a picker's options, a select, a hint, a boxed callout, a document's shot |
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

A sent artifact's header names who the document is for as well as who it is
from: pass `recipient: { src, alt }` on the `brand` (added 0.6.0) and the
lockup reads "atelic × <their mark>", the sender's wordmark and run first, a
quiet times sign, then the recipient's mark at wordmark height. Cut the mark
for the surface the header wears (a light mark for the dark bar) and keep it
an image; the chrome draws no second wordmark. A marketing site's lockup
passes no recipient. The run after the wordmark reads `--brand-accent` when
the theme sets it (a client branded host pins the sender's orange there) and
falls back to `--primary` (0.6.1), and the recipient's mark sits at the same
height as the sender's, `--brand-mark-height`.

The mark is the brand's own artwork. A site whose logo is cut once per
surface passes `logo.onLight` (drawn on the light bar) and `logo.onDark`
(drawn on the dark bar, over a hero, and in the footer), and the chrome
never recolors a cut on its own surface. A site that passes `logo.src`
alone keeps what it had: a light mark that the header tints to ink on the
light bar. Every header mark stands at `--brand-mark-height` (30px unless
the theme sets it) and runs as wide as its own ratio, so a wide wordmark
reads at a height the theme picks, and `logo.wordmark: false` drops the
live name beside artwork that already spells it; with no mark at all the
name stays, so the home link is never empty.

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

A glyph tile (`logo.tile`) wins over all three; its letter is drawn by the
stylesheet, so it is never text in the home link, and the link's name is
always the words it shows (the brand's name, or the wordmark when it names
something else), then "home".

The menu is a native `<dialog>` opened with `showModal()`, so Escape, focus containment, and focus return come from the browser.

## The Not Found Page

`NotFound` is the page an unknown path renders: a headline, a row of popular pages, and the closing call to action. It renders the body only, so a site wraps it in its own shell, and it wears the site's own classes (`.page-hero`, `.eyebrow`, `.lead`, `.final-cta`, `.btn`).

On a statically prerendered TanStack Start site the markup is the easy part. The host serves the `/404` prerender for every miss, and the page survives hydration only with three pieces in the site:

1. **A catch all route**, `src/routes/$.tsx`, rendering the site's page (noindexed). Never a dedicated `/404` route: an unknown path then matches only the root, TanStack's hydrate throws, and the page goes blank.
2. **The router options:** `createRouter({ routeTree, ...staticNotFoundRouting(NotFoundPage, { useMatches }) })`, with `useMatches` imported from `@tanstack/react-router` and handed in, so the package imports no router. A miss hydrates through its pending state first, so pending has to render the same page or React reports a mismatch (a pending view of plain `null` is React error 418 and a blank body on every miss). Given `useMatches` (8.2.0), the pending view draws the page on a miss alone (`isMiss`) and nothing on any other route's pending state; without it, the pending view is the page itself, as before. The options also set `defaultPendingMs: Infinity` (9.7.0), so a client navigation never times out into the pending view: the page being read, header and all, stays until the next is ready, where a navigation slower than the router's second used to hide the page behind a pending view of nothing. Hydration marks its boundary pending itself, so a miss still hydrates through the pending view. A site's own `defaultPendingMs` goes before the spread or is overridden. `catchAllId` names a catch all route other than `/$`. The pending view counts as a miss the catch all route's match, a route whose `staticData.missing(params)` says its params name no page, and a match the router already reports as not found (8.3.0). **A route with params that can claim a path with no page behind it (a blog slug nobody wrote) sets `staticData.missing`**: the host serves that path the 404 prerender, which hydrates through the pending state before the route's loader runs, so a loader's `notFound()` arrives too late for that first render and the page would hydrate blank.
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

A site's root route asks whether the matches are a miss twice: to emit the 404's head tags from the root (tags on the still pending catch all route would land twice), and to draw a miss inside the site's shell from the root layout, so the shell stays mounted while the not found body swaps from its pending render to its own and a menu opened in the first moments stays open. `isMiss(matches)` from `@atelic-action/ui/routing` answers it with no router import: the catch all route (`/$`) took the path, or a route's `staticData.missing(params)` says its params name no page.

```tsx
// src/routes/__root.tsx
import { isMiss } from "@atelic-action/ui/routing";

head: ({ matches }) => ({ ...(isMiss(matches) ? buildPageHead(site, notFound.meta) : {}) }),
// RootLayout
const miss = useMatches({ select: isMiss });
return miss ? <SiteShell site={site}><Outlet /></SiteShell> : <Outlet />;
```

`staticNotFoundRouting` is for prerendered sites only. On a live app the pending state is a real loading moment and the page would flash through every slow load, so an app sets `defaultNotFoundComponent` alone. A browser test is the only proof any of this works; template-marketing's `e2e/not-found.spec.ts` is the one to copy.

## Primitives

`Button`, `Chip`, `Eyebrow`, `Lead`, and `SectionHeading` are the small pieces a page is set in, the same in every template. Each renders from props and wears a class of the same name (`.btn`, `.chip`, `.eyebrow`, `.lead`, `.section-head`), styled by `primitives.css` from the theme tokens.

```tsx
import { Button, SectionHeading } from "@atelic-action/ui/primitives";

<SectionHeading eyebrow="Pricing" title="One number" lead="Flat and posted." />;
<Button href="/contact" size="lg" arrow>
	Book a visit
</Button>;
```

`PrimaryButton` and `SecondaryButton` (3.13.0) are the two buttons a marketing page uses, by name: the primary is the large primary button with the arrow, the shape `CTASection` closes every page with, and the secondary is the large ghost beside it, always second. A page reaches for those and never picks a variant and a size by hand, so no two pages drift; the header's compact button is the header's own. `Button` stays underneath for the few other shapes (a form's submit, a dark surface).

`Button` is an anchor when it has an `href` and a real button otherwise. It puts the base path from `BasePathProvider` on a root path `href` (0.19.0), so a site served under a prefix needs no wrapper; with no provider above it the `href` renders as given. Its arrow is hidden from the name a screen reader hears.

`AddressSearch` and `ExpandableText` (8.5.0) are the two form primitives. `AddressSearch` is the ARIA combobox: it asks the `provider` a site passes (`suggest` from the typed text to suggestions, `resolve` from a pick to `{ street, city, state, zip }`, each handed an `AbortSignal`) after a pause in the typing, drops an answer that comes back after a newer question, and hands the parts to `onPick`; it knows no service, so a site wraps Google's address autocomplete, or any other, in those two functions and passes the credit its terms ask for as `attribution`. Without a provider it renders nothing. A provider may also have `prepare()`, which the search calls on each focus of the field.

`googlePlacesProvider({ apiKey, regionCodes, near, types, language, region })` is the one provider the package ships. It runs on the Maps JavaScript API's Places library (the Autocomplete Data API, the New one), not the Places web service: Google documents a website restricted key for the JavaScript API and does not document one for calling `places.googleapis.com` from a browser, where its security guidance files the web service under servers. The script loads on the field's first focus (`prepare`), never at page load, and once per key; it uses the API when the page already has it, waits for a Maps script already on the page rather than adding a second, and takes the older `google.maps.places` namespace where `importLibrary` is missing. A failed load takes its tag back out; searches then hand back the same failure for 30 seconds rather than adding a tag per keystroke, and the field's next focus tries again at once. One `AutocompleteSessionToken` covers every search up to a pick; the pick's `fetchFields` ends the session, and the next search makes a new token, so a search and its pick bill as one session. The pick asks for `addressComponents` alone, an Essentials field. Suggestions default to addresses, buildings, and units (`street_address`, `premise`, `subpremise`; up to five types); `regionCodes` limits the countries, and `near` (`lat`, `lng`, `radius` in meters) prefers a point without limiting to it. The form's ZIP check is US only, on purpose: every consumer is a US business, and a pluggable check waits for the first one that is not. A failed load or search offers nothing, so the plain fields still take the address; an aborted search rejects. The key is a browser key: restrict it to the site's domains and to the Maps JavaScript API and Places API (New).

**Google's attribution.** Google's Places policies ask for attribution wherever its content shows without a Google map: the Google Maps logo where there is room, or else the text "Google Maps", unmodified, never translated (`translate="no"`), never wrapped, 12 to 16 pixels in a regular weight, at 4.5 to 1 contrast, inside the same container as the content, near its top or bottom. "Google" alone is accepted for now as the older form; "Powered by Google" does not appear in the current policy. `GoogleMapsAttribution` draws the text form, and `AddressSearch` sets it under the suggestions; a site that wants the logo passes its own node as `attribution`.

`ExpandableText` clamps prose to `lines` with a Show more under it (`aria-expanded`, its words by prop); the cut is a line clamp, so every word stays in the page and a checkbox it labels (`labelFor`) is named by the whole text, and anything a reader acts on goes in `more`, hidden and `inert` while closed. With `inline` the control sits at the end of the last line instead: closed, over the line's end on a fade of `--expandable-ground` after an ellipsis drawn with empty alternative text; open, after the last word. It stays a sibling of the text, so a checkbox the text labels is never named with the control's words. The multi select beside them is a component, `MultiSelect` in `@atelic-action/ui/components`, since an app draws it too.

`Spinner` (9.4.0) is the loading animation for sites built from this package: a site component that waits reaches for it rather than drawing its own. The app shell in `src/app/` keeps its own. It is a ring in the primary color turning on a faint track of it, with a label (default "Loading") a screen reader hears, in three sizes by `size`: `sm`, 20 pixels across on a 2 pixel stroke, beside a line of text or inside a button; `md`, 32 on 3, the default; and `lg`, 72 on 6, for a wait that holds a space on its own, as `EmbeddedScriptFrame`'s does. Under `prefers-reduced-motion` the ring holds still and the label shows beside it, at every size. It is no live region of its own, so the caller decides whether the wait is announced: `EmbeddedScriptFrame` sets it in an `<output>` and swaps it for its fallback in the same place.

`GridLayout` (9.8.0) is one aligned grid of anything, each child a cell. Its columns are counted outright, `columns` from 700px and `narrowColumns` below it (two, or fewer when `columns` is fewer), or they fill the row at `minItemWidth` pixels, keeping the empty tracks so a card alone on its line stays a card's width, or, with `stretch`, letting fewer items share the whole row. `gap` takes any CSS length, and `rules` draws a hairline under every item with the rules spacing the rows. With counted columns, `visibleRows` holds the grid to that many rows at every width: the items past them stay in the HTML for a search engine and are hidden by the sheet at each width from the counts alone, so the server draws the closed grid and nothing is measured; while hidden they are out of the tab order and the accessibility tree, and a Show All button (`showAllLabel`, `showFewerLabel`, with `aria-expanded` and `aria-controls`) opens and closes them, drawn only at a width where items wait. It is a list by default (`as="div"` for plain cells). `HighlightCard` (9.8.0) is the card a grid of highlights is made of: an `eyebrow`, a `title` (a heading by role, Component Rules 21, at `headingLevel`, default 3), a `body` line in the page's ink and a quieter `detail`, and a `meta` line, with a 112 pixel square picture beside them when it has an `image` or a `placeholder` brief, or none at all. The picture goes through `ImageFrame`, so it takes the base path, loads lazily, and draws the brief before the photography exists, silent to a screen reader. With `href` the whole card is the link (a new tab with `external`, which a screen reader is told, `newTabLabel`); without it the card is plain. A grid of recent work is `<GridLayout minItemWidth={320}>` of cards with pictures, and a row of articles `<GridLayout minItemWidth={280} stretch>` of cards without.

`Bubble` (3.11.0) is the round tile set beside a heading or a numbered step, holding either a lucide icon the caller sizes (`icon`) or a short mono index (`num`, such as "01"); given both, the icon sits inside and the number rides a small badge on the lower right rim, the way an unread count sits on an app icon. It comes in three sizes (`sm`, `md`, `lg`: 36, 48, and 60 pixels across, `md` by default) and lifts its fill for a dark band with `onDark`, the way `Chip` does. It is decoration and wears `aria-hidden`, so the heading beside it carries the meaning, the step's number included.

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

The default middleware holds back everything `needsSession` does: all of a host but the login page, what that page loads (`/assets/` apart from `/assets/doc/`, `/fonts/`, `/brand/`, the favicon and logo), everything under `/api/auth/` (the two sign in functions, and the one place under `/api/` where a host must add nothing private), `robots.txt`, `health.json`, and a website build proxied under `/proto`. A site whose matcher already leaves its open paths out passes its own test, and one whose link opens something other than a document names it:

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

1. **The early catcher.** `ErrorCatcherScript`, placed first among the root route's `<head>` scripts, is a 443 byte inline script (281 gzipped, ES5, no dependencies) that listens for `error` and `unhandledrejection` from the first moment and holds up to twenty (`CATCHER_CAP`) in a buffer on `window.__atelicErrors` (`CATCHER_GLOBAL`), counting the rest as dropped; the count rides on each replayed error as `earlyDropped`. It is the page's first script and runs before any other script on the page; it is not the first element in `<head>`, since React 19 hoists the title, the meta tags, the preloads, and the stylesheets ahead of it, and nothing it does depends on that. An error thrown before the app's own JavaScript runs is held, not lost.
2. **The start function.** `startErrorReporting({ dsn, release, environment })` from `@atelic-action/ui/monitoring` (with `environment` defaulting to the build's `import.meta.env.VITE_ENVIRONMENT`) makes sure the catcher is listening (installing it when the page has none), then after first paint (falling back to the load event where the browser cannot report paints, and to ten seconds whatever happens) loads the Sentry browser SDK, replays what the catcher held, each tagged `early`, and takes the catcher's listeners off so nothing is reported twice. With no `dsn` it does nothing and loads nothing. The SDK chunk is the client set up by hand with six integrations (event filters, function to string, the global handlers, linked errors, dedupe, the page's URL and user agent): no tracing, no replay, no breadcrumbs. Measured alone with esbuild, the chunk weighs 69.9 KB raw, 24.6 KB gzipped, and 22.3 KB in brotli, where the old `@sentry/react` chunk with browser tracing, measured the same way, weighed 136.2 KB, 47.0 KB, and 41.5 KB; a site's own build bundles them with what it shares, so its figures differ (a real site's new chunk measured 81 KB raw and 28 KB gzipped, replacing one of 425 KB raw and 141 KB gzipped). `AppErrorBoundary` hands a render crash to the same buffer (`reportError`), since React keeps a caught crash from the window's handlers; on a page where reporting never started and no inline catcher runs, the crash is let go quietly rather than held by a catcher nobody reads. A route's render crash reaches that boundary too on TanStack Router 1.170, where a route has a catch boundary of its own only when an `errorComponent` applies to it, so on a site that sets none the crash rises to `AppErrorBoundary` and is reported once. A route or a site that sets its own `errorComponent` with no `onCatch` puts a boundary in the way that catches the crash and reports it to nobody. `routerErrorOptions()` (8.2.0, below) closes that: spread into `createRouter`, it gives every route the boundary, its `defaultOnCatch` hands what any of them catches to `reportError` once, and its `defaultErrorComponent` draws the same `ErrorFallback` page, so the report no longer depends on which boundary is nearest. The package carries `@sentry/browser`, so a site needs no Sentry dependency of its own.
3. **The server reporter.** `@atelic-action/ui/monitoring/server`, built like the gate so a Vercel function imports it uncompiled: `reportServerError(error, { dsn?, request?, tags?, release?, environment? })` posts a Sentry envelope to the ingest the DSN names (`SENTRY_DSN`, then `VITE_SENTRY_DSN`), with the stack's frames, the runtime as a tag, and the release from `VERCEL_GIT_COMMIT_SHA`. It waits two seconds at most, never throws, and resolves whether or not the send worked. `withErrorReporting(handler)` reports a handler's throw and throws it again. `reportServerErrorLater(error, { context?, ...options })` (8.2.0) starts the same send and returns at once: it hands the send to the platform's `waitUntil`, the `context` a handler was given (an edge middleware's or a function's second argument) or else the request context Vercel keeps for a function, so the function stays alive until the send finishes after the answer has gone; with neither, the send runs without blocking the answer and may be cut short when the runtime freezes. Await `reportServerError` where the report must land before the handler goes on (before a throw, or in a handler that waits anyway); call `reportServerErrorLater` where the person is waiting on the answer (a refused send the form should say at once). The gate's middleware reports anything it throws, and passes and blocks exactly as before. A thrown value that is no error (a plain object) is written out as JSON, its own `cause` left for the chain to report, cut to the message cap and a margin, and scrubbed, each property of a thrown value is read on its own so a getter that throws drops that field alone, and a value with no prototype never makes the reporter throw (9.7.0). `refusalError(response, service?)` (8.2.0) turns a refused upstream answer (a send the mail service would not take) into an error a report may carry: the service's name, the status, and the error body's `name` and `message` alone, each with anything shaped like an email address replaced by `[address]` (a sentence's closing period kept outside it) and anything shaped like a phone number (grouped as one is written, a plus sign and its digits run together, or a seven digit local number written with a hyphen or a space such as `555-0142`, never a dot, 9.7.0) by `[number]` (8.3.0), a date written with slashes (`11/23/2026`) kept, then cut to 300 characters, nothing else of the body read. The fields are still the upstream's free text: a name or a street quoted in words passes through, so report the refusals of a service whose errors are about the request, never one that echoes what a person wrote; `reportRefusedResponse(response, { service, request, tags, context })` builds it and sends it with `reportServerErrorLater`, resolving once the body is read and never waiting on the send.

**The launch check.** Once reporting has started, `window.__atelicErrors.test()` in the browser's console throws an error from the package's own code on the next turn, uncaught, named "Atelic error reporting launch check: thrown on purpose from @atelic-action/ui" (`LAUNCH_CHECK_MESSAGE`). Run it on a site's first production deploy: the error should reach Sentry under the deploy's release and environment with a readable, source mapped stack. A stack of minified names means the upload did not run.

Two noises are left out, the list kept short: an error whose top frame is a browser extension's (`chrome-extension://`, `moz-extension://`, `safari-extension://`, `safari-web-extension://`), and the in app webview bridges failing ("Java object is gone", "Error invoking postMessage").

**What is captured:** uncaught errors and unhandled rejections in the browser, from before first paint on; render crashes `AppErrorBoundary` catches, and with `routerErrorOptions()` any a route's own boundary catches; a function's or the middleware's throw, and whatever a function reports by hand. **What is not:** performance, sessions, replays, breadcrumbs, console output, and the expected misses (a contact form's validation answer, a malformed or expired gate cookie). **Privacy:** a server report carries the request's method, its path with no query string, and its user agent, and nothing else from the request: never a body, never another header. A browser report is cut the same way before it leaves the page: the page's URL and each stack frame's file lose their query string and fragment, the referrer goes, and the user agent is the one header kept. A contact form's request holds a person's name, address, and message.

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

`src/routes/__root.tsx` puts the catcher first among the scripts in `<head>`, and imports the boundary from the package in place of its own copy, so a render crash outside a route is reported too (the site deletes its `src/shared/components/AppErrorBoundary.tsx` and `ErrorFallback.tsx`, whose package twins are the same page with a long message that wraps). The catcher renders only when the build has a DSN (`enabled`, 8.2.0, default true), so a build with none ships no catcher holding errors nobody reads:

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

**Fields.** A field has a `key`, a `label`, a `kind`, and whether it is `required`. The seven kinds are `text`, `email`, `phone`, `list`, `choice` (9.2.0), `address` (`{ street, city, state, zip }`), and `checkbox`. Each is read and checked by its kind: words that are not a string read as empty, an email must be well formed, a required phone must be one a phone can dial, a list holds 20 choices of 100 characters at most, and words hold 200 characters unless `limit` says otherwise. A `choice` is one answer out of its `options`, which it must list: an answer on the list is the value (the options compared trimmed, as the answer is, and the trimmed option recorded), an empty one is `""`, and one not on the list (a tab left open across an edit to the list can send one) is read as `""` and reported on production, never refused, a required choice included. `blank` is the words the office's email prints for a field the form sent holding nothing (the Source Selector's is "Not given"); without it an empty field prints no row. A listed choice the form did not send at all prints nothing, reads as `null`, and is reported on production, since the form and the function disagree. A key the site did not list is never read; when it is one `ContactForm` sends for an opt in field (`phone`, `address`, `services`, and the rest), the form and the function disagree, and production reports it while the submission goes on. Limits count characters as a visitor would. Beyond that, `company`, `canary`, and `turnstile` are the endpoint's own (the honeypot, the canary's token, and the guard's token): `createContact` throws when the function loads for a field under any of them or under the guard's own token key, for a key listed twice, for a choice with no options, and for a receipt with no guard, so a mistake in a site's settings stops its tests and never loses a visitor's words. A new field of an existing kind is one line in the site's list and no change to the package; a new kind is a change here. `PLAIN_FIELDS`, the default, is the form with no opt in: a name, an email, a topic, and a message.

**The office's email** is one layout on every site: the `name` field as the heading, a table of every other shown field that holds something (or names `blank` words) in the order the site listed them, then the `message` field. A submission the guard could not vouch for says so in the footer: "This one was not checked for spam." An email address and a number a phone can dial are links. `show: false` keeps a field out of the email, the name and the message included, while still handing it to every destination. The subject is `Website inquiry:` and the first of the `subject` keys that holds anything, with line breaks taken out and cut at 120 characters. A reply goes to the first email field's address.

**The contract.** A destination is a `name`, an optional `timeoutMs`, an optional `retry` (10.1.0, true when left out), and one `send(submission, { signal, attempt })` that answers `delivered`, `duplicate`, or `failed`, where a failure is `down` (worth one more try, unless `retry` is false) or `refused` (never tried again). The submission is `{ id, fields, checked }`: the fields by key, one id that is the same on both tries, which a destination hands its service as the key that makes a second send safe, and whether a check vouched for it (9.2.0): true when the guard passed it, false when the endpoint has a guard that could not answer, and left out when it has none or the submission is a canary. A destination may read `checked` to decide what to do with a submission no check vouched for, as a CRM may hold such a lead on a line of its own. `send` must be safe to call twice with the same submission, and a throw counts as down. A destination whose own client already retries sets `retry: false`, since the relay's second try would multiply the client's own. Its `send` must still be safe to call twice: a visitor who presses the button again after a failure can send the same submission again, under the same id. A destination's name is what a report calls it, never a client's name.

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

**What the relay does.** Every destination is tried at once, and none waits on another. A try not answered within the destination's limit (3 seconds by default) is given up, its signal aborted, and counts as down. A destination that is down is tried once more after `retryWaitMs` (1 second by default), unless its `retry` is false: then it gets one try, with no wait after it, and the other destinations still get their second. The whole relay is held to `deadlineMs` (8 seconds by default) whatever the limits add up to, so a lengthened setting cannot outlast the platform. On the defaults the longest a visitor waits is 7 seconds. Nothing is stored and no delivery is tried after the relay resolves.

**The visitor's answer.** `createContact` answers 200 when any destination took the submission and 502 only when none did, and 403 (`{ ok: false, code: "guard" }`) when the guard refused it. A success is `{ ok: true, receipt }`, `receipt` true only when Resend took the copy to the visitor; the honeypot's quiet success is the answer a real send with the same token would usually get (`receipt` true only when the endpoint has a receipt turned on and the body carried a token, false otherwise), so a bot learns nothing from it, and a canary's answer is as it was. `ContactForm` shows its failure message on a 502, and on a 400 the endpoint's own words for what to fix (a field over its limit), since trying again would not help; on a 403 from the guard, or any 429 (the platform's rate limit answers that), it shows `blockedMessage`, the site's words for calling instead. A site that shows failures its own way passes `onError`, which is called once either way, handed the endpoint's words when it gave any and `{ blocked }` beside them (true for a 403 from the guard and for a 429), so it can say "call us instead" rather than "try again", and `inlineError={false}` to keep the form's own message off.

**The guard.** `guard` is one check a submission passes before any destination sees it, behind a contract of its own (`name`, the `tokenKey` the form sends its token under, the `timeoutMs` its one try may take, and `check(token, { id, requestID, request, signal })`, `id` the submission's and `requestID` the request's own (9.7.0), the `signal` aborted when the endpoint stops waiting, which a guard hands on to its own calls as `turnstileGuard` does), so the endpoint holds no check. The endpoint takes each submission in this order, stopping at the first that answers: the body, the honeypot (a quiet 200), the canary, the fields (a 400), whether the endpoint can deliver at all (the unset `RESEND_API_KEY` or canary inbox that answer 500), the guard (a 403), then the destinations and the receipt; the fields and the delivery settings come before the guard, so a submission about to be refused, or a deploy that cannot deliver, costs no check and spends no token. The endpoint holds a guard to the `timeoutMs` it names and half a second more, never past 3500 ms whatever a guard names (3500 ms for one that names none), since a site may pass a guard of its own; a check cut off there, or one that throws, is unanswered, so the worst case below holds for any guard. `turnstileGuard({ secret?, timeoutMs? })` is Cloudflare Turnstile's: one POST to siteverify carrying the secret (`TURNSTILE_SECRET_KEY`, read at each check), the token, the visitor's address from `x-forwarded-for`, and the request's own id (`requestID`) as the idempotency key (the submission's id until 9.7.0, which a resubmit now keeps, so a fresh token is never checked under an earlier token's key), one try cut off at 3 seconds. It answers one of three ways. Passed: the submission goes on. Failed, only when Cloudflare calls the token bad (`invalid-input-response`, `timeout-or-duplicate`): the endpoint answers 403 and no destination and no receipt is reached. Unanswered, for everything else (no token from the form, the secret unset or wrong, `bad-request`, which Cloudflare answers when the endpoint's own request is malformed, `internal-error`, a thrown fetch, the time limit, an answer that is not 2xx or not JSON): the submission is delivered, marked `checked: false`, gets no receipt, and is reported after the answer, tagged `guard` and `reason: "guard-unanswered"`; an unset secret is reported on production alone, like the endpoint's other settings. A missing token is unanswered and `quiet`, and how the endpoint takes it depends on the body. A token key that arrived empty is not reported: the form tried, failed, and already reported a real visitor from the browser, and a bot that sends it empty would otherwise file one report for every submission and bury the rest. A body with no token key at all, on an endpoint that names a guard, means the form may be running no check (a guard set in the function and not on the form) or a post made directly, and production reports it (`reason: "guard-no-token-key"`). Either way it is delivered unchecked, with no receipt and the office's unchecked line. A form that sends a token to an endpoint that names no guard is reported on production, since the check is then on in one half alone, and the submission goes on. A lead is never lost to a check that could not run; only a token Cloudflare itself calls bad is refused. A canary skips the guard, since a token cannot be made without a browser, and the honeypot is caught before everything, so a bot that fills it costs no check.

**The receipt.** `receipt` (`from`, `subject`, `next`, `signature`, `note`, `timeoutMs`, each with a neutral default, and `copy`) sends the visitor a receipt at the first email field's address. It comes from a no-reply address: `receipt.from` when a site names one, else the endpoint's `from` with the address's local part made `no-reply` and the display name kept (`noReplySender`: "Summit Movement Studio <forms@atelic.me>" sends as "Summit Movement Studio <no-reply@atelic.me>"). It carries no reply address, so a reply goes nowhere, and its last line, small and faint, says so: `note`, by default "This address is not monitored, so a reply to this email will not be read.", which a site words its own (with its phone, say), and an empty `note` prints none. By default it holds nothing the visitor wrote: "We have your message.", what happens next, the signature (by default the display name of the endpoint's `from`), and the note. That is on purpose. The address is whatever was typed into the form, and a solved challenge proves a browser, not that the address is the typist's, so a receipt that repeated the visitor's words would let anyone send their own text, under the business's name, to any inbox: an open relay. `copy: true` adds the greeting by the `firstName` field or else the `name` field, either one only when the site shows it (`show: false` keeps it out here as everywhere), a table of what was sent (the empty fields left out, their `blank` words too), and the message, escaped by the same code as the office's email; turn it on only where that risk is accepted. It is sent only when the guard passed the submission, a destination took it, it is not a canary, `RESEND_API_KEY` is set, and the submission holds an email address: so it never goes to an address a bot typed, and never promises a message nobody has. One try, 3 seconds at most whatever `timeoutMs` says (a longer setting is held to 3), under its own idempotency key; a receipt that fails is reported (`reason: "receipt"`) and the visitor is still answered 200.

**The Source Selector.** A site states its `Source` once (`label`, `options`, `required`, `placeholder`, `officeLabel`) and hands the same object to `ContactForm`'s `source` and to `sourceField` in its function. The form draws `SourceSelector` after the services or the topic and before the message, refuses an unanswered one when it is required (its words under `errorText.source`), and posts the answer as `source`, empty when none was chosen. `sourceField` makes it a `choice` field under `source`, called "Heard about us" in the office's email, which prints "Not given" when the form asked and the visitor skipped it, and nothing when the form did not send the question. `SourceSelector` stands alone on any form too: it wears `.field`, whose rules (the control, the select's chevron, the error) live in `fields.css`, the one sheet `sections.css`, `primitives.css`, and `components.css` all import, so it draws the same select whichever of them a page loads.

**The guard on the form.** `ContactForm`'s `guard` takes the widget's site key, and runs only when the form posts to an `endpoint`; with the mail handoff alone it does nothing. The script loads once, the first time the visitor focuses anything in the form, never with the page; the widget renders into a container the form owns, and its type, invisible, is set where the widget is made in Cloudflare, so nothing shows. At submit the form runs the challenge and posts its token as `turnstile`, waiting for a script still loading, and resets the widget after every submit, since a token is good once. The widget lives in the form's own container, so when the thanks replaces the form and a new form comes back on "send another", the old widget is removed and a new one rendered into the new form. When the script fails to load, the challenge errors, the browser cannot run it, or no token arrives within 10 seconds, the check cannot run. The form reports that once, through the browser's error reporting (`reportError`, under the `handled` kind), and sends the message anyway with an empty token, which the endpoint delivers unchecked. The visitor sees the ordinary thanks. An error the widget raised before the submit, such as a site key or a domain Cloudflare refuses, fails the next submit at once rather than after the 10 seconds. A widget that failed a submit, for any reason but a browser that cannot run the challenge at all, is dropped, so the next focus or submit renders a fresh one. A token that arrives late, from a widget already dropped, is ignored. The thanks's `title` and `lead`, as functions, are handed `{ receipt }` beside what was sent, so a site says "a copy is on its way" only when one is.

**The rate limit** is not package code. It is a Vercel firewall rule on the endpoint's path, set per project, and the platform answers what it stops with a 429, which the form shows as the blocked message.

**The privacy policy.** Cloudflare allows the invisible widget only on a site whose privacy policy references its Turnstile Privacy Addendum. Every site says it in the same words, `TURNSTILE_PRIVACY_NOTICE` from `@atelic-action/ui/forms/guard`, carried as a paragraph of the site's privacy document (`{ type: "p", text: TURNSTILE_PRIVACY_NOTICE }` in its `LegalDoc`), never retyped, so a change to the wording is made here once and reaches every policy on its next update of this package. A site with no privacy page gets one before its guard goes on.

**A local run** uses Cloudflare's documented test keys, never the live ones, and no deployed environment ever carries them. Site keys: `1x00000000000000000000BB` is invisible and always passes, `2x00000000000000000000BB` invisible and always fails. Secrets: `1x0000000000000000000000000000000AA` always passes, `2x0000000000000000000000000000000AA` always fails. The always passes secret passes every token, real or made up (siteverify answers `success: true` with `metadata.result_with_testing_key`), so an endpoint running on it has no check at all: on a preview deploy, whose address is public, anyone could pass it and, with a receipt on, have mail sent to any address. A site's Preview environment therefore gets no Turnstile keys, and a site turns all three pieces on together, only when a key is set: the function names `guard` and `receipt` (a function naming `turnstileGuard()` with no secret delivers every submission unchecked, and `createContact` throws for a receipt with no guard), and the page passes `guard` to `ContactForm` (a guard whose site key is undefined is a check that cannot run, reported on every send). The marketing template's `api/contact.ts` and contact page are the wiring to copy; the examples above show the pieces, not the switch. The guard is proven on a production deploy with the real secret, where a made up token is refused with a 403. Cloudflare lists the test keys on its Turnstile testing page; that the always passes secret takes any token was read from siteverify's own answer on 2026-11-25.

**Failures are never silent.** Each destination that fails is reported after the answer has gone (`reportServerErrorLater`), except when no destination took the submission: then the relay sends its reports before it resolves (`reportServerError`, awaited, two seconds at most), since the visitor is waiting on the 502 anyway and a report sent after it may be cut short (9.7.0). Either way it is tagged with the `route`, the `destination`, and the `reason`, and saying whether it refused, was down on both tries, or was down on its one try, with the cause chained under it. A destination that took the submission but could not be sure of it answers with a `warning`, which is reported the same way under the reason `unconfirmed`. A report never carries the submission, and the relay takes anything shaped like an address or a phone number out of a destination's own words (`scrub`) before reporting them; a destination still builds its cause from the service's status and error name, as `refusalError` does.

**The canary.** A submission whose `canary` field matches `CONTACT_CANARY_TOKEN` goes to `CONTACT_CANARY_TO` (one address, or several split by commas) by email and to no other destination, so a canary never creates a lead in a CRM. It is not held to the form's required fields, since `atelic-contact-canary` sends the plain four whatever the form asks.

**Resend.** Each try carries the submission's id as the `Idempotency-Key`, which Resend remembers for a day, written under the site's host (`keyNamespace`, `example.com/<id>`) so two sites sharing one Resend account never share a key; the receipt and the confirmation carry the same namespace. Behind a guard the office's email key ends with the verdict (`keySuffix`, `example.com/<id>/checked` or `/unchecked`), since the email carries the unchecked line when the guard could not answer: a resubmit whose verdict flipped is other words, which Resend would refuse under the first key, so it sends under its own, and the same words under the same verdict send once. A second try whose first landed late sends nothing more, and a first try still in flight (409 `concurrent_idempotent_requests`) reads as a duplicate with a warning, since its outcome is never seen. A 429 or a 5xx is down; any other refusal is refused.

**The submission's id is the browser's** (9.7.0). The browser makes the key because only it knows a resubmit is the same inquiry: `ContactForm` and `ScheduleRequestForm` make one UUID per fill and send it under `submissionID`, keep it while the words they send stay the same, and make a new one once any field changes (an edited inquiry is a new one, and Resend refuses a key it has seen with other words) or a send goes through. So a visitor who presses the button again after a timeout reaches Resend under the key the first try used, and the office gets one email. The endpoints take the id only when it is a well formed UUID and otherwise make their own, so a missing, forged, or malformed one behaves as every POST did before. Every destination is handed the same id as `submission.id`, so a CRM destination that dedupes on it dedupes the resubmit too. `submissionID` is a reserved key, like `company`, `canary`, and `turnstile`.

**The platform's limit.** A site states its function's limit in `vercel.json`, above the relay's deadline plus the two seconds a report may take after the answer. With the guard and the receipt on, a visitor waits 14.5 seconds in the worst case (the guard held to its 3 and half a second, the relay's 8, the receipt's 3), inside the 15; a report sent after that worst case answer may still be cut short by the limit:

```json
{ "functions": { "api/contact.ts": { "maxDuration": 15 } } }
```

| Variable | What it does |
|---|---|
| `RESEND_API_KEY` | The sending only Resend key. Unset, it is reported on production alone, and the form answers 500 unless the site names another destination, which still gets the submission |
| `CONTACT_TO` | The inbox for inquiries, or several split by commas. Unset, the practice's inbox |
| `CONTACT_CANARY_TOKEN`, `CONTACT_CANARY_TO` | The canary's shared secret and the inbox its submissions land in |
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

| Key | What it sets |
|---|---|
| `kinds` | What a request can be for, in the dropdown's order: an `id` the form sends and a destination reads, the `label`, the minutes a `visit` and a `call` take (a way left out is not offered), whether the `materials` dropdown shows under it, and the `note` shown when it allows one way |
| `materials`, `materialLabel` | The optional second dropdown under a kind that sets `materials`; a material's `only` (`"visit"` or `"call"`) narrows the request to that way, with its `note` (`materialLabel` defaults to "Material") |
| `hours`, `slotMinutes` | The office day on the business's clock, written `"08:00"`, and the step between the times offered (30 by default); the last time offered finishes by closing for the way's length |
| `timeZone` | The business's IANA timezone. Every day and time is on its clock, so a server in UTC and a browser anywhere agree on what today is |
| `leadBusinessDays`, `holidays`, `closedDays`, `horizonDays` | How many business days out the first day is (2), whether the United States federal holidays are left out on their observed days (true), any other day the business is shut, and how many days past the first day the calendar runs (60) |
| `confirmWithin` | The promise: "2 business days" by default, in the summary, the request received, and both emails |
| `phone` | The office's phone, beside every step, in the phone's bar, and in the customer's email |
| `source` | How did you hear about us, optional; an answer may ask for a typed detail |
| `modes` | The words each way reads in (`label`, `line`, `short`, `long`, `next`, `only`), each replacing its default ("At your property", "By phone") |

**The form.** `ScheduleRequestForm` takes the config, the `endpoint`, and the page's own pieces: `address` (the contact form's address search, `provider` or `googlePlacesKey`, and `states`), `consent` (the text consent, its own unticked checkbox, `text` and `links`), `guard` (`{ siteKey }`, Cloudflare Turnstile run at the send as `ContactForm` runs it), `labels` and `errorText` for every word it draws, `blockedMessage`, `errorMessage`, and `onLead` (the GA4 `generate_lead` event with `form_name: "schedule"` by default). What: the kind, the material under a kind that shows them, and a visit or a call as `ChoiceCards`, or one line when the kind or the material allows one way. When: a `MonthCalendar` offering no weekend, no federal holiday, no closed day, and no day sooner than the lead, and the times in a dropdown grouped Morning and Afternoon. Who: the name, the phone, the email, the address (required for a visit, optional for a call), the Source Selector with its detail, a note, and the consent. A step refuses to go on until it is answered, with a count of what to fix and focus on the first field to fix; a new step puts focus on its heading. A send the endpoint refuses for its day or its time goes back to When with the endpoint's own words. The request received says it is a request and not a booked appointment, reads it back, says the office confirms within the promise, and gives the phone; it says a copy is on its way only when the endpoint sent one. `initial` and `initialStep` open it holding answers (a link that arrives with a kind), and `today` pins the calendar in a story.

```tsx
<ScheduleRequestForm
	config={schedule}
	endpoint="/api/schedule"
	address={{ googlePlacesKey: import.meta.env.VITE_GOOGLE_MAPS_KEY, states: ["CO", "WY"] }}
	consent={{ text: consentWords, links: [{ label: "Privacy Policy", href: "/privacy" }] }}
	guard={siteKey ? { siteKey } : undefined}
/>
```

**The shell.** `StepForm` takes the `steps`' names, the `current` step, `onStep` (a finished step's name is a button back to it), `onBack`, `onNext` (the step's button and Enter in any field both call it, so a form checks its step before it moves on), `nextLabel`, `busy`, the step's `title` and `lead`, its fields as `children`, an `alert` over the step, the `summary` rows (`{ label, value, detail }`, empty ones reading "Not chosen yet"), the `promise` under them, the phone bar's two lines as `sentence`, and the `phone`. From 900px the summary is a card pinned beside the step; below it the summary is a bar fixed to the foot of the screen whose lines open the whole summary as a native modal dialog (focus held inside, Escape and the close button close it, focus goes back), with a back arrow, the step's button, and a call button; before anything is chosen the bar offers the number. A page holding one leaves its contact dock and its sticky call bar off a phone, by the sheet's own rule, since the bar holds the call button. The rule is keyed to the forms' roots (`.step-form`, `.schedule-request-form`), never the bar, so on a page holding `ScheduleRequestForm` the dock and the sticky bar stay off through the request received screen too, where the bar is gone (9.6.0); the room kept under the page for the bar goes with the bar.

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

It reads the body, drops a honeypot catch behind a quiet success, and reads the request on the business's own day: a kind not on the list, a way the kind or the material does not offer, a weekend, a holiday, a closed day, a day before the first or after the last, and a time off the grid or too late to finish by closing are each refused 400 by name, with a `code` naming the step (`what`, `when`, `who`), as are a missing name, phone, or email, a number nobody can dial, and a visit with no street. Then whether it can deliver (500 without a way to), the guard (403), and the relay: the office's email through Resend to `SCHEDULE_TO` (else `CONTACT_TO`, else the practice's inbox), leading with the requested day and time and the zone's name, the way and its length, and a line that nothing is set until the office confirms, then who asked and everything they entered, a reply going to them; and the site's other destinations at once. It answers 502 when no destination took the request, so a request nobody at the business was told about is never answered as sent. `confirmation` (`from`, `brandName`, `logo`, `address`, `footNote`, `look`, `copy`, `timeoutMs`) sends the customer the request email, under the same rule as the contact receipt: only behind a guard that passed, never for a canary, only once a destination took the request, from a no-reply address, one try of 3 seconds at most; it throws when the function loads without a guard, as a config with a problem does (`scheduleConfigProblems`). By default the email repeats nothing the customer typed, for the receipt's reason; `copy: true` adds the greeting by first name and the address or the number to call, as the design draws it. The canary is the contact endpoint's: `CONTACT_CANARY_TOKEN` sends it to `CONTACT_CANARY_TO` alone, skipping the calendar. State `"api/schedule.ts": { "maxDuration": 15 }` in `vercel.json`: 14.5 seconds is the worst case, as for the contact form.

**What a destination receives**, `ScheduleFields`: `kind` and `kindLabel`, `material` and `materialLabel` (empty when none), `mode` (`"visit"` or `"call"`) and `modeLabel`, `day` (`2026-12-02`), `time` (`09:00`, 24 hour, on the business's clock), `minutes`, `timeZone`, `appointmentStart` and `appointmentEnd` (ISO 8601 instants with the zone's offset for that date, `2026-12-02T09:00:00-07:00`, so a CRM sets an appointment without knowing the site), `firstName`, `lastName`, `name`, `phone`, `email`, `address` (`{ street, city, state, zip }`, or null), `source` and `sourceDetail`, `note`, and `textConsent`. The length comes from the config, never from the form.

**The calendar** (`@atelic-action/ui/forms/calendar`) is one implementation read by the form in the browser and the endpoint on the server: `checkDay(day, today, rules)` says whether a day may be asked for and why not, `timeSlots(rules, minutes)` the times, `dayIn(timeZone)` today on the business's clock, and `zonedInstant(day, time, timeZone)` the instant. The federal holidays are kept on the days they are observed: one on a Saturday the Friday before, one on a Sunday the Monday after, and a Saturday New Year's Day on the December 31 before.

## The Artifact Documents

`@atelic-action/ui/artifact` is the pieces an artifact document is built from and the site around it, so a fix to a piece reaches every business's documents with one version bump. The composed documents themselves (`Writeup`, `Read`, `Report`, `Note`, and the sealed `Gate`, with their content types and their stylesheet) live in [`@atelic-action/artifact`](https://github.com/atelic-action/artifact) since 2.0.0, which depends on this package for everything below:

- **The pieces:** `GradeChip` and `gradeLabel` with the `WriteupGrade` type, `SignOff` with the `WriteupPerson` type, `Shot` with the `WriteupShot` type (a crop taller than it is wide is measured in the browser, marked `data-portrait`, and held to 200px wide on screen and 1.8in in print; a layout that sizes its shots itself sets `--op-shot-portrait-max: none` to opt out, on screen and in print alike), and the plain data text (`Paragraph`, `Runs`, `ArtifactAnchor`, `isEmpty`, and `isQuery`, with the `ArtifactLink`, `ArtifactQuery`, `ArtifactRun`, and `ArtifactParagraph` types: a paragraph is a string or runs of text, `{ text, href }` links, and `{ query, href? }` search queries, so a routine can write a document as JSON). A query renders as `<em class="query">` around the words in curly quotes, which the component adds, so content passes the bare words; with an `href`, the link sits inside the `em` around the quoted words.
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

`artifactConfig` returns the TanStack Start plugin with prerendering on, the crawler following links but kept out of `/images/` (where a prerendered page would overwrite a real file), one prerendered page for `/`, for each path the site names, and for `/404`, and no sitemap; the React plugin; the environment plugin and, with the three Sentry variables set, the Sentry upload (it skips the document chunks and the server bundle, and its maps carry no source text, so a document's content is never uploaded); `privateChunks()`; the `@` alias to the site's `src`, resolved from the directory Vite is run in; and `ssr.noExternal: ["@atelic-action/ui", "@atelic-action/artifact"]`, so the documents compile too. Nothing links to an artifact page, so a page a site leaves out of `pages` ships with no HTML in it. `artifactPages` is the list alone.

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
| `atelic-reader-link <email> [path] [--days <n>]` | Mints the sign in a send carries: a link that signs the reader in at the wall and lands them on the page (query kept), good on every open for 14 days by default and 30 at most. Signs with `GATE_SESSION_SECRET` and refuses an address `GATE_ALLOWLIST` would not admit, both read from the environment | `reader` |
| `atelic-serve-static` | Serves `dist/client` on `127.0.0.1` the way Vercel does, on `PORT` or 4173 | The `webServer` command in `playwright.config.ts` |
| `atelic-print-sheets <url or dist/client> <out.pdf> [sheets] [page] [port]` | Prints a page to PDF with headless Chrome, reports the sheet count, and fails when a count is given and missed | `print` |
| `atelic-seal-document <config.json> [out.json]` | Seals a document into the payload that `@atelic-action/artifact`'s `Gate` reads, one wrapped key for each reader. The payload names no one: no address, and readers numbered `r1`, `r2` whatever the config calls them | `seal` |
| `atelic-clean-sitemap` | Strips fragment and trailing slash duplicates out of `dist/client/sitemap.xml`; says so and passes when a based build wrote none | A marketing site's `build`, after vite |
| `atelic-check-base-path` | Fails the build when a root path in `dist/client` lacks the base path, or `vercel.json` lacks (or strays from) the two rewrites a based cut needs; a `VITE_BASE_PATH` rehearsal only warns about `vercel.json` off Vercel | Last step of a marketing site's `build` |
| `atelic-check-images` | Fails the build when `public/images` holds an image over 250 KB, a PNG over 64 KB, or a JPEG that is not a sharing card (`og.jpg` or `<name>-og.jpg`): every photo ships as WebP at about 2x its rendered width (template-marketing's CLAUDE.md, Image budget) | First step of a marketing site's `build` |
| `atelic-contact-canary` | Posts a token bearing test message to `$SITE_URL/api/contact` and passes only on a Resend id and the expected destination (`CONTACT_EXPECTED_TO`, `CONTACT_CANARY_TOKEN`); a `.invalid` `SITE_URL` is the off switch | `check:contact`, run daily by the canary workflow |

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

A site served under a prefix (`/proto`) says so once. `BasePathProvider` (from `@atelic-action/ui/routing`, a React context whose default base is "") hands the base to everything below it, and `Button`, `Chip`, `ImageFrame`, and every section that builds a link or an image source read it through `useBasePath` and `useWithBase`. A root absolute path gets the prefix; an external URL, a protocol link, a fragment, and a path that already carries the base pass through. `SiteShell` mounts the provider from its `basePath` prop, which defaults to `site.basePath`, so a page rendered inside the shell needs nothing more. The pure helpers (`normalizeBasePath`, `joinBase`, `stripBase`, `hasBase`) are exported beside it for a site's own code.

`@atelic-action/ui/routing` is TypeScript source like the rest, so Node cannot load it, and a Playwright spec runs under Node. The four helpers are therefore also built and exported alone as `@atelic-action/ui/routing/base-path` (1.0.0), the way the readers are, and a site's `e2e/` imports them from there:

```ts
// e2e/base.ts
import { marketingBasePath } from "@atelic-action/ui/vite";
export { hasBase } from "@atelic-action/ui/routing/base-path";
```

The provider stays in the source entry on purpose. A built copy of it would be a second React context, and a site mounting that copy would hand its base to none of the sections, which read the source one.

### SiteShell

`SiteShell` (in `@atelic-action/ui/chrome`) is the page wrapper: the `.atelic-ui` scope around the skip link, the header, `<main>`, the sticky CTA bar, the footer with its closing bar, and, when `site.gate.watermark` is on, the watermark (off by default since 9.6.0; [The Screen and the Watermark](#the-screen-and-the-watermark)), all mapped from the `SiteConfig`. It takes `site`, `currentPath` (the package imports no router), `basePath`, and `nav` (defaults to `site.nav`), plus `heroNav`, `stickyCTA`, `footer`, `pageNav`, `navOnDark`, `hideNavCTA`, `density` (defaults to `site.density`; see [Density](#density)), `contactDock` (on by default; mounts the dock when `site.contactDock` is set), and `credit` (the practice's credit on the closing bar's right side; the copyright prints either way). 5.0.0 renames `CreditBar` to `ClosingBar` with no alias, replaces `.credit-bar` and `.footer-bottom` with `.closing-bar`, and `footer.note` prints at the far right of the closing bar. Since 6.0.0 the closing bar is two sides, `left` and `right`, that each take anything: left out, they are `Copyright` with the business's name and `Credit`, the practice's made with line; `null` empties a side. `credit` off empties the right side and keeps the copyright, and a `footer.note` stands in place of the credit whether `credit` is on or off. A plain click on a link inside the shell to the page being read (the same path as `window.location`, a trailing slash ignored, with no hash and the same query once tracking parameters are set aside) does not load the page again: the window goes back to the top instead, at once under `prefers-reduced-motion`, so a vendor's tool or a half filled form on the page survives a tap on the header's call to action or any other link to the page itself (9.4.1). A click with a modifier, a link that opens a new tab, and an in page `#` jump behave as they always have. A site keeps a wrapper a few lines long:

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
- **The hours,** optional, drawn only when the site gives them: by default inside the brand column, under the address, the phone, and the email, as a compact list (days, then ranges) under a small Hours label (`hoursHeading`), so the four link columns keep the row's room (8.8.0; `footer.hoursPlacement`, `Footer`'s `hoursPlacement`). `footer.hoursPlacement: "column"` sets them as a column of their own instead, each row's days beside or over its range, as the column's width allows (8.1.0); on a phone, where the footer is two across, the cells under the brand column pair up with none left alone (8.3.0): beside an even count of link columns the hours take the row's whole width with their rows two across and the link columns pair up under them, and beside an odd count the hours stay a column of their own, rows stacked, paired with the first link column. `Footer` counts the link columns it draws (a column with no links is left out first). In the brand column each link column is at least ten times its link text's size wide (so `--footer-link-size` scales it), or as wide as the widest column's longest label once `Footer` has measured it on the client (9.7.0), and the brand column is as wide as its content needs, its longest line set whole (the lockup, the rating, an address line, the email, a row of the hours), so a short brand block is as narrow as it reads and `--footer-brand-width` shares out the rest (8.4.0); while the row holds every floor, the brand column and the link columns share it, and when it cannot, the brand column takes a row of its own with the link columns under it, all across while their floors fit and two by two below that (8.3.0). The floors are measured for the link columns `Footer` draws, so two or three columns keep the brand column beside them as long as theirs fit. The link columns share one box beside the brand column, so the brand column sits beside all of them or above all of them, never beside some; inside it one measure, the floors against the box's own width, drives the four across or two by two step, so no breakpoint disagrees with it. Once `Footer` has measured on the client it decides four across or two by two itself, against the box's real width and the widest column's, and names the choice on the box (`data-link-columns`), which the sheet sets as exactly a quarter or exactly a half, so a fourth column is never left alone (9.7.0). From 9.11.0 the same measure decides among three layouts from real widths, named on the grid (`data-footer-layout`): every link column beside the brand when the brand at its own width and the four fit the row (`beside`); else, for four columns, the four two by two beside the brand (`beside-two`), the brand on the left at its own width, the box the footer grid's 32px from it, and the columns 40px between the rows and 32px between the two, the gaps the phone footer pairs its columns with; and only when even that does not fit, the brand on a row of its own with the columns under it (`stacked`), as before. Three columns never sit two by two beside the brand, which would leave one alone, so they keep the brand above them when they do not fit beside it. Each column is decided at its widest label rounded up and a pixel more, so the hair under its share the sheet takes never wraps that label, and the gaps the measure decides with are read from the sheet's own custom properties on the grid. On a phone, where the link box is `display: contents`, the measure does nothing and sets nothing. From 760px, where the footer lays its row, the brand never takes a row of its own while two by two fits beside it, which left the right half of the brand's row empty at a tablet's width; below 760 the phone footer pairs the columns under the brand, as it always has. It measures again when the footer or the box changes size, the fonts load, or the columns or their labels change. Before that (the prerender, a page with no script) the sheet chooses as it always has, labels held whole, so a site whose labels fit sees nothing move on load. With no link column the box is not drawn.
- **Four link columns:** Company, Resources, Social, and Legal, in that order. From 760px the columns share one row at their shares but never narrower than their longest word, wrapping a column to a second row before a label breaks inside itself (8.1.0). A Social link carries its icon in front of its words. A column with no links is left out, and the grid sizes itself to the columns shown.
- **The closing bar:** `ClosingBar` under it all, `Copyright` with the business's name on the left and `Credit` on the right while the two share a line; when they do not (a phone, a long attribution), the credit wraps under the copyright and both start at the same edge, and a copyright longer than the line wraps inside itself (8.3.0).

The rating's stars are hidden from assistive technology, so the line, linked or not, is named by its words ("4.8 on Google"); `ratingLabel` gives the link a fuller name when a site wants one ("4.8 on Google, opens the Google profile"). Linked, it opens in a new tab as the address does. With the hours as a column the footer holds six columns, so from 760px to 1100px the brand column keeps a row of its own above the other five, and from 1100px all six share one row with the brand column a little wider; a phone sets the brand column over two across, as without them. The rating's five stars read `--star-fill`, the same token `StarRating`'s filled star reads, and fall back to `--review-gold` (`#f5b301`) when a theme sets none, so one line in `theme.css` recolors every star on a site (8.0.0). The logo is the header's lockup drawn on the dark band (8.1.0): the mark the dark surface resolves to, by the header's own order (see the table under [Rendering From Props](#rendering-from-props)), with the wordmark beside it, composed by the same parts the header's `BrandLockup` draws. Its picture is silent there, since the words name it. `logo.wordmark: false` draws the mark alone, named by `logo.alt`; a glyph tile keeps the name beside it, and a logo with no picture is the words alone. The column headings are level 2 by default (`headingLevel` takes 2 to 6): the footer is a landmark beside the page's main content, so its sections sit one level under the page's `h1` whatever the page's own outline ends on, which satisfies axe's `heading-order` on every page and keeps the columns in a screen reader's heading list. Each is a `div` with `role="heading"` and `aria-level`, wearing `.footer-heading`, rather than an `h2`: a site's own bare `h2` rule is unlayered, so it beats every rule in the package's layer whatever its weight, and it is written for a page's section titles, not these small labels. A heading by role keeps the outline and matches no element rule, with no `!important` and no specificity raised.

The header carries the services and the service areas, so the footer does not repeat them. It holds no blurb, no call to action, and no credential badges; a site that needs one of those puts it on a page.

`SiteShell` fills the footer from the `SiteConfig`, so a site names nothing twice:

| The footer shows | From the config |
|---|---|
| The rating | `footer.rating`, as printed (`"4.8 on Google"`) |
| The rating's link | `footer.ratingHref`, else `mapLinkURL`, the Google profile, whenever a rating is set; `footer.ratingLabel` names it |
| The address and its link | `address` and `mapLinkURL`; `footer.showAddress: false` drops the address |
| The hours | `hours`, each row's `labelShort` and its range on `clock` ("8:00 am to 5:00 pm", or "08:00 to 17:00" with `clock: "24h"`); `footer.hoursPlacement` sets them inside the brand column (the default) or as a column; `footer.showHours: false` keeps them out of the footer and in the structured data |
| The phone and the email | `phone`, `email` |
| Company | `nav` |
| Resources | `footerLinks` |
| Social | `socialLinks`, each with its `icon` (`facebook`, `github`, `instagram`, `linkedin`, `mail`, `star`, `user`, `yelp`, `youtube`) |
| Legal | `legalLinks` |
| The closing bar's right side | the practice's credit, or `footer.note` in its place |

A site whose footer genuinely needs other columns names them outright in `footer.columns`, which replaces the derived four. Rendering `Footer` directly, a site passes `columns` itself.

Moving to 7.0.0: `footerBlurb` and `footer.contactHeading` are gone from the config, and `Footer` no longer takes `blurb`, `socialLinks`, `links`, `extraLinks`, `contactHeading`, `hours`, or `legalLinks`. Delete `footerBlurb` from the site config; the rest carries over through the mapping above. The hours stay in the config for the structured data and the page sections that print them, and since 8.1.0 the footer draws them again (see [8.1.0 in the changelog](CHANGELOG.md#810)).

### The Mega Menu

A nav entry in the config is a page or a group. A group is an entry with `columns`, its panel's sections from left to right; its `to` is the group's own page. On a desktop the label is a control that opens a panel under the bar, as wide as the page's wrap whatever it holds, and every panel opens to the same height (440px), the feature card's, so moving along the bar never makes it jump. A mouse hover or a keyboard focus opens a group, a click pins it open, and Escape, a click outside, or focus leaving it closes it; left and right walk the bar, the down arrow steps into the panel, and up and down walk every link in it, whatever section holds it. A closed panel stays in the HTML, `inert`.

A section is one of four kinds, named by `kind`; a section without one is a link column, and a section naming a kind this version does not know is left out of the panel, the menu, and the base path mapping alike, never drawn as another kind (a group left with no section is a plain link):

| Kind | What it draws | Its data |
|---|---|---|
| link column (`kind` left out, or `"links"`) | A mono heading over its links. The heading is itself a link when it has an `href`. A link may carry a `description` under it, a `badge` ("Popular") in a pill after its label, and `children`, drawn indented under it with an elbow, each with its own `badge`; `quiet` sets a link in the softer words and the regular weight, for a long list such as the towns under a region (8.1.0) | `{ heading, href?, links: [{ label, href, description?, badge?, external?, quiet?, children? }] }` |
| `"picture"` | One photo filling the section, its caption over a wash at the foot, the whole of it a link named by the caption | `{ kind: "picture", image: { src, alt? }, caption, href }` |
| `"rows"` | Icon rows two across under an optional heading: a lucide icon by name, a label, and a short line, one row (`highlight`) set on the primary | `{ kind: "rows", heading?, rows: [{ label, description?, icon, href, highlight? }] }` |
| `"cards"` | Small cards under an optional heading, set off by a rule: a kicker, a title, and a meta line beside a square picture, or a quiet tile without one | `{ kind: "cards", heading?, cards: [{ kicker?, title, meta?, image?, href }] }` |

A row's `icon` is one of `calculator`, `calendar`, `card`, `chat`, `document`, `help`, `home`, `mail`, `map`, `phone`, `pin`, `play`, `shield`, `star`, `tool`, `truck`, and `users` (the `NavIcon` type), each a lucide icon. `feature` is the card at the panel's right, 340px wide on `--primary-deep`: a picture taking the height the words leave, an eyebrow, a headline, a line (`text`), ticked `points` (`TickList`), and its action as a `Button` with the arrow, which turns light on the card (`.on-primary`). `allLabel` is off unless given; given, it links the group's own page first in the panel at a column link's weight.

Every link in a panel that leads to the page being read carries `aria-current="page"`, the picture, the cards, a column heading, and the group's own link included, and a flat bar link on the current page is marked as a group holding it is. On the solid bar the current entry reads `--primary-ink`; over a hero the transparent bar keeps it in `--on-dark` with its siblings and marks it with an underline, so it reads on a dark photograph whatever the theme's primary (8.1.0). The sections share one row and wrap to a second when their least widths outrun it (a picture, icon rows, and cards beside the feature card at a narrow desktop, or two link columns, icon rows, and cards on a wide wrap), so none is squeezed past reading or pushed out of the card. A section's least width is the larger of its floor (a link column's list 120px, the icon rows 320px, the cards 240px, the picture 220px) and its longest word, and words in a panel break only as a last resort, so no label breaks inside a word to make a row fit (8.1.0).

On a phone and a tablet the menu opens each group as an accordion, one at a time, and every group starts closed whenever the menu opens, the one holding the current page included. It draws the same data: each section's heading, a link's children indented under it with the same elbow, the badges kept, icon rows and cards as plain links of their labels and titles, and a picture as a plain link of its caption. A plain entry wears a number, and the numbers count plain entries alone, so a group between them leaves no gap. The link to the page being read carries `aria-current="page"` and, for the eye, the 2px underline the bar marks its current entry with, under its words alone (8.2.0).

The menu has two sheets, chosen by `menu.surface` in the config (`SiteHeader`'s `menuSurface`, `SiteMenu`'s `surface`), with one behavior: the native modal dialog traps focus, Escape closes it, focus returns to the burger, and the page behind holds still. `dark`, the default, is the sheet every site had: the dark surface, large light entries with their numbers, the call to action mid sheet, and the contact block at the foot. `light` (8.2.0) sets the page's ground and ink: a top row with the header's lockup, drawn for the light ground and linking home, and a round outlined close button, where focus starts; the entries as rows under hairlines, a group's label bold in ink at a moderate size with a chevron at the right, turning the primary's words while it is open, its sections' headings small quiet caps labels, a link's children, badges, and `quiet` honored; and a foot on `--surface-alt` under a hairline, pushed to the bottom of the screen while the list is short, holding the call to action across its width (with the arrow when `cta.arrow` is set) and a card per header number, an outlined card with the number's words in small caps over the number, the whole card a `tel:` link (the contact block's one phone when the header has none). The light sheet sets no numbers on its entries, and it shows no email and no address: the dark sheet's contact block has them, the light sheet's design does not, so a site that needs them on a phone keeps the dark sheet or puts them on a page. Its top row is the bar's height and is inset as the bar's content is (`--header-max`, `--header-gutter`), so opening the sheet moves neither the lockup nor the button under the reader's thumb, and its row dividers read `--menu-rule` (default `--hairline`). On either sheet the contact dock's launcher steps aside while the menu is open.

The burger takes `menu.burger` (`SiteHeader`'s `burger`): `labelAfter` sets the three lines before the words `menuLabel` puts beside it, and `outlined` draws it in an outlined pill; both are off by default (8.2.0). While the menu is open only the lines fold to an X. The phone's round call button beside the burger is named by its number's `label` and the number, or "Call" and the number when it has no label (8.2.0).

The menu's words come from the config: the call to action reads `cta.menuLabel` when set, else `cta.label` ("Order ahead for Saturday" in the menu where the bar says "Order ahead"), and each header number reads its `menuLabel`, else its `label`, else "Call" (8.2.0). A number's `label` keeps its place in the desktop bar's phone pill. With no header numbers the menu lists the contact block's one phone, which reads `phone.menuLabel`, else "Call", on either sheet (8.4.0); only the menu reads it, and `ContactInfoCard`'s row takes its own `phoneLabel`.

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

`SiteShell` puts the base path on every link and picture a section holds. The footer's Company column lists the entries themselves and never a group's links. A bar holding a group or a number keeps the burger up to 1180px instead of 900px, since it needs the room; the second of two numbers shows from 1360px, and the menu lists both. `header.phones` takes up to two, each a tel link; the first is also the round call button beside the burger on a phone.

`contactDock` in the config turns on the floating launcher: `label` is the launcher's words, `title` and `subtitle` the panel's head, `footnote` its foot, and `items` the ways to reach the business, each `{ label, description, icon, href }` or, for something already on the page such as a chat vendor's window, `{ label, description, icon, onSelect }`: the type takes one or the other and never neither. A dock item always points at the business's own flow. The dock lifts over the phone's sticky bar while it shows and rides above the footer as it scrolls in. It finds the bar by the `data-dock-lift` attribute `StickyCTABar` wears, which keeps `data-showing` current, or failing that a site's own `.sticky-cta`, read as showing by its `show` class when it keeps no `data-showing` (`lift` names another selector), and the footer by `avoid`, a ref or a selector, which `SiteShell` fills with a ref to its own footer. When the page's elements change it asks the two selectors again once a frame, and binds and measures anew only when the bar or the footer it finds is not the one it holds (a route change, a bar that mounts late), never for the dock's own changes and never on a scroll frame; it measures again when either, or the page, changes size. While open, the launcher reads `closeLabel` ("Close") and the panel's own close button `panelCloseLabel` ("Close panel"), so the two never share a name. Rendered with `track={false}` it sets no inset of its own and sits in the stylesheet's corner, 24px in from the right and the bottom, 16px on a phone.

### Density

The space a section leaves above and below itself is one token, `--section-space`, with three settings chosen by `data-density` on the `.atelic-ui` root. `SiteShell` sets it from its `density` prop, which defaults to `site.density`:

| Setting | `--section-space` | `--block-gap` | `--card-min` |
|---|---|---|---|
| `default` | `clamp(36px, 4.6vw, 64px)` | 28px | 0 |
| `comfortable` | `clamp(56px, 9vw, 120px)` | 44px | 240px |
| `compact` | `clamp(24px, 3.2vw, 44px)` | 20px | 0 |

`.section` pads with it, and the steps derived from it keep their old proportion to it: `.section-md` 0.7, `.section-sm` 0.6, `tight-top` and `tight-bottom` a third, the `PricingBand` 0.84, `PageHero` and the not found opener 0.72 on top and 0.5 below, and the `FeatureDetail` rows 0.6, whose first and last rows now sit flush with the section around them. `--block-gap` is the space between a section's heading and the grid under it (`FeatureGrid`, `ProfileCards`, `LinkColumns`, `CalloutPanel`, and `Gallery` at 0.77 of it), and `--card-min` the least a `FeatureGrid` card stands. A site that wants its own value sets the property on `.atelic-ui` in its own sheet, outside the layer. `ArtifactShell` pins `comfortable`, so a document reads as it did; the app shell reads none of these.

### The Primitives and Helpers Beside the Sections

The primitives that came with them, in `@atelic-action/ui/primitives`: `ImageFrame`, `ProseBlocks`, `QuoteCard`, `StarRow`, and `TickList`, with `Bubble` (see Primitives) beside them. `StarRow` stays beside `StarRating` on purpose: it draws only the filled stars a review shows, to the nearest half star and in the brand color, named by the rating as given ("4.5 out of 5 stars"), where `StarRating` draws the whole scale with outlines in half steps and can take a rating.

The entry also exports the helpers the sections use, for a site's own code: `formatClock`, `formatHoursRange`, and `isClosed` for hours, `isHoneypotFilled`, and `trackEvent`.

Hours print one of two ways, everywhere they appear (the footer, `LocationSection`, and `HoursTable`, which takes `clock` as a prop when used on its own): "9:00 am to 5:00 pm" on the 12 hour clock, the default, or "09:00 to 17:00" when the site's config sets `clock: "24h"`. The 12 hour mark joins its time with a no break space, so "pm" never wraps alone. `formatClock` and `formatHoursRange` take the same `clock` option for a site's own code.

### The Marketing Vite Config and Commands

```ts
// vite.config.ts
import { marketingConfig } from "@atelic-action/ui/vite";
import { site } from "./src/site.config";

export default marketingConfig({ site, pages: [{ path: "/blog/first-post" }] });
```

`marketingConfig` carries what the template's `vite.config.ts` did: Vite's `base` and the router's `basepath` from `site.basePath` (or a `VITE_BASE_PATH` rehearsal), a refusal when a based `site.url` does not end with its base, TanStack Start prerendering with the crawler and the 404 page (copied to `404.html` by the build), the pages a site names, a sitemap on the origin of `site.url` (`sitemapHost` to change it) and none for a based cut, React, the `@` alias, and `ssr.noExternal`. `extend` merges a site's own needs over it. It leaves `build.cssCodeSplit` at Vite's default (1.0.0): every sheet rides in the site's one base sheet, so no component imports a stylesheet, and with the flag forced off TanStack Start fails the build looking for a `style.css` that is never written. A site that gives a component its own stylesheet again passes `extend: { build: { cssCodeSplit: false } }`. A site's scripts:

```json
{
	"build": "tsc -b && vite build && cp dist/client/404/index.html dist/client/404.html && atelic-clean-sitemap && atelic-stamp-health && atelic-check-base-path",
	"check:links": "atelic-check-links",
	"check:contact": "atelic-contact-canary"
}
```

`playwright.config.ts` serves the build with `atelic-serve-static`, which serves a based build both under its prefix and without it, as the template's copy did.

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

Runner emails are mobile first. A layout that squashes on a phone is fixed here, in the components every runner shares, never in a report page. A fixed column table is for numbers alone and never carries a name; names go in a `RecordStack`. One long token (an address, a path, a long word in a narrow day) breaks inside its cell rather than holding the email open past the phone: `Row`, `Item`, `Note`, `ListRow`, `ReadBlock`, a `DayStrip` day, a left aligned `Records` cell, and both failure pages' logs carry `wrapLong` (`overflow-wrap: anywhere` with `word-break: break-word`, which mail clients honor inline), exported for a runner's own blocks (8.0.0). A `Records` column `width` is pixels at the desktop column and is drawn as its share of the table (630 pixels inside a card's row, or the columns' sum when they ask for more), so the same widths keep sibling tables on one grid and narrow on a phone.

`RecordStack` takes `records`, each a `RecordStackItem` (`title`, `url`, `meta`, `note`, `badge`, `callout`), and renders one table row per record: the title on its own line at 15px, bold and wrapping freely, linked when `url` is set; a mono meta line beneath it with the items joined by middle dots (empty items drop); an optional note beneath that; a hairline between records and none after the last. No cell carries a width, so a name of any length wraps at 320 pixels instead of squashing. An optional `badge` (a stage word such as `"Contacted"`) sits on the title line in a small mono uppercase pill on a `line` hairline, in its own right aligned unbroken cell, so the title keeps wrapping beside it and the badge stays on the title's first line. An optional `callout` (`{ eyebrow, text }`) sets a short task under the meta and the note in the accented `Note` idiom: the eyebrow in the accent, the text at 13px, and a 2px accent rule down its left edge. A record with neither renders exactly as it did before. `recordStackText(records)` is its plain text twin: each title on its own line under a two space indent with any badge after it in square brackets (`Blue Heron Plumbing [Contacted]`), the meta and the note wrapped under a four space indent, any callout as its eyebrow in upper case over its text under that same indent, a blank line between records, and no line past `textWidth` (68 columns, indent included).

The Company Cards additions (0.7.0, from the `Company Cards IA` design, 2026-09-29) ride on the same item and change nothing for a record without them. `badges` is a list of further pills after `badge`, each with a `tone`: `faint` is the quiet stage word, `ink` a bold pill in ink on a 1.5px border (the next touch), `accent` the same in the accent (New). `timeline` (`{ days, touches, opens }`, each day count back from today) draws the record's recent days between the title and the meta line as one table cell per marked day and one per run of empty days between them (seven cells for three marks, never thirty, since Gmail clips a message past about 100 KB), an 8px ink square on each send day and a 5px accent dot on each known open day, the two stacked when they share a day, all standing on a `line` hairline with a 1.5px ink tick at today's edge and an axis row beneath (`30d` on the left, `today` on the right); nothing is positioned, so it survives Gmail. `RecordTimelineStrip` renders one on its own. `aside` (`{ text, strong, tone }`) sets a fact right on the meta line with its number in bold and colored by tone: `up` fresh, `warm` cooling, `accent` cold. In the text twin every pill follows the title in brackets, the timeline is one character per day (`10d [#······@·o|]`: `#` a send, `o` an open, `@` both, `·` nothing, `|` today), and the aside ends the meta line; `recordTimelineText` and `recordBadges` are the helpers it uses.

`Masthead` takes an optional `meta` (`"Week 39 · 09/21 to 09/27"`) set in the eyebrow style at the right end of the row, so the title card no longer carries the week. It is a right aligned, unbroken block floated after the wordmark and title: on the same line while the row has room, and dropped under the title on its own line, still right aligned, when it does not (checked at 320 pixels). `Eyebrow` takes `strong`, which sets the label at 15px and weight 700 in ink rather than faint, with a slightly tighter tracking, so a section such as `MQL · 15` reads as a heading on a phone.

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

The failure page takes two optional strings (4.1.0): `step`, what failed as a short label (`"Claude model call"`), and `fix`, what to do in a sentence or two that may hold a command. Given either, the reason line under the headline becomes a labelled block, one row per fact on a hairline with a faint eyebrow over its value: What Failed (the step), Why (the reason), and What to Do (the fix, its label in the accent and its value in mono), then the log tail under its own Log eyebrow. A row whose value is empty or only whitespace is left out, so an empty reason leaves no bare Why. The preheader leads with the step when there is one (`Claude model call: OAuth token revoked`). Given neither, the page is byte for byte what it was before, held by a frozen copy in `tst/email/frozen/`.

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

Where the jq takes a pre rendered html string (`$rows`, `$body_html`, `$cells_html`, a records cell's `html`, a stat's caption), the React prop is `children` or a `ReactNode`. Where the jq escapes a string argument, the prop is a plain string and React does the escaping.

| jq Function | Component | Props |
|---|---|---|
| `eyebrow` | `Eyebrow` | `text`, `strong` (added 0.5.0, no jq counterpart) |
| `card` | `Card` | `children` |
| `fold` | `Fold` | `summary`, `children` |
| `big_fold` | `BigFold` | `summary`, `count` (a `ReactNode`, absent for the jq's `""`), `children` |
| `title_line` | `TitleLine` | `name`, `right` |
| `item` | `Item` | `name`, `right`, `subparts`, `body`, `foldLabel`, `foldBody`, `linkText`, `url`, `last` |
| `note` | `Note` | `eyebrowText`, `text`, `accented`, `last` |
| `empty_row` | `EmptyRow` | `text` |
| `stat` | `Stat` | `n`, `caption` (a `ReactNode`: the jq takes raw html here) |
| `stats_row` | `StatsRow` | `children`, the `Stat` cells |
| `list` | `List` | `fontSize`, `children` |
| `list_row` | `ListRow` | `children` |
| `lead_row` | `LeadRow` | `lead`, `rest` |
| `row` | `Row` | `last`, `children` |
| `fold_row` | `FoldRow` | `last`, `children` |
| `bar` | `Bar` | `logged`, `target`, and since 8.0.0 `label`, its text alternative ("2 of 5" by default, `false` for a bar beside a count that says it) |
| `group_row` | `GroupRow` | `text`, `first` |
| `target_row` | `TargetRow` | `text`, `logged`, `target` (null is a count with nothing to measure it against), `note`, `last` |
| `scoreboard` | `Scoreboard` | `children`, the `GroupRow` and `TargetRow` rows |
| `read_block` | `ReadBlock` | `text`, `divider` |
| `sub_eyebrow` | `SubEyebrow` | `text` |
| `badge` | `Badge` | `letter`, and since 8.0.0 `label`, what the letter stands for, read in its place |
| `day_strip` | `DayStrip` | `days` (an entry takes `badgeLabel` since 8.0.0), `last` |
| none | `RecordStack` | `records`, each with an optional `badge`, `callout`, and since 0.7.0 `badges`, `timeline` and `aside` (born here on 2026-09-24, with no jq counterpart); `RecordTimelineStrip` takes `label`, its text alternative, `recordTimelineSummary` of the timeline by default (8.0.0) |
| `records` | `Records` | `columns`, `rows`; a cell's `html` is a `ReactNode`. Since 8.0.0 a data table with `th scope="col"` headers, and a column's pixel `width` drawn as its share of the table |
| `masthead` | `Masthead` | `title`, `wordmark` (defaults to `atelic`), `meta` (added 0.5.0, no jq counterpart) |
| `title_card` | `TitleCard` | `eyebrowText`, `headlineLines`, `lede`, `stats` (the rows under the lede, in place of the jq's `$stats_html`) |
| `footer` | `Footer` | `meta` |
| `page` | `renderEmail` | `title`, `preheader`, `children`, `palette`, `fonts` |
| `failure_page` | `renderFailureEmail`, or `FailurePage` as body rows | `runnerTitle`, `eyebrowText`, `reason`, `logTail`, and since 4.1.0 the optional `step` and `fix` (no jq counterpart) |

The plain text alternative part ports as plain functions with no React anywhere in them: `spaces`, `rpad`, `lpad`, `wrap`, `textRule`, `textSection`, `textRead`, `textBar`, `textTarget`, `textTableGrid`, `textTable`, `recordStackText`, `textWidth`, plus `asciiUpcase` and `asciiDowncase`. Every width counts Unicode codepoints, the way jq's `length` does.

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
| `--field-error`, `--field-error-border`, `--field-error-bg` | `--primary-ink` (then `--primary`), `--primary-deep`, `--primary-tint`, read in place | A refused field's message, a refused field's border, and the count of fields to fix over the form: its words, border, and ground. A design that sets errors in the tone palette sets `--field-error: var(--tone-bad)`, `--field-error-border: var(--tone-bad)`, and `--field-error-bg: var(--tone-bad-bg)` (8.5.0) |
| `--section-space`, `--block-gap`, `--card-min` | `clamp(56px, 9vw, 120px)`, `44px`, `240px` | The section rhythm where no `base.css` sets it (an app importing `components.css` alone); with `base.css` the settings under [Density](#density) win |

The review carousel's dots and a ghost button's outline already read neutral tokens a theme sets, so they take none of their own: the dots `--neutral-200` (hover `--neutral-500`, current `--ink`), the outline `--neutral-300` (hover `--ink`). Three more read a fallback in place: `--star-fill` colors every filled star (`StarRating`'s, which falls back to the text color, and the footer's rating, which falls back to `--review-gold`), `--font-condensed` sets a `CalloutPanel` title's face, and `--neutral-700` colors prose bodies (`ProseBlocks`, the blog's index and post), falling back to `--ink`. The tone palette (`--tone-good` and its kin) is declared with the defaults and described under [Page Components](#page-components).

`@atelic-action/ui/tokens` carries the palette and the font stacks with no React import, so a build script or a plain text renderer can read them. `toThemeCSS(palette)` writes the palette out as the site token declarations (`--surface`, `--surface-dark`, `--card`, `--ink`, `--primary`), and `themeTokenMap` exposes which palette key each token takes.

Every color the palette sets words in reads 4.5 to 1 or better on both the paper and the ground, which `tst/tokens/tokens.test.ts` holds (8.0.0). `faint` departs from the jq's value on purpose: the brand kit's Faint, `#6e6757`, where the jq has `#8a8272`, which reads 3.38 to 1 on the ground at the 11px a masthead's title and meta are set in; the new value reads 4.99 on the ground and 5.43 on paper. `accent` (`#FC4A1A`) is the mark and never small words (3.31 on paper, 3.04 on the ground); words take `accentInk`, the brand kit's Orange Ink, `#B8300B` (5.86 and 5.38). `accentInk` is optional: for a palette that names only an accent, `accentInk(palette)` darkens the accent toward black one step at a time until it reads 4.5 on both grounds (`#FC4A1A` alone gives `#C73A15`), keeps an accent that already passes as it is, and falls back to the ink for a color that is not a hex. `contrastRatio(a, b)` is the WCAG ratio it measures by. No piece sets white words on the accent; a runner that does uses the brand's fill, `#D63A10`, not the accent. The palette carries three more optional keys beyond the jq's eight: `up` (`#2F7A4B`, a calm green, 5.07 on paper) and `down` (`#B23A2E`, a calm red kept well apart from the orange accent, 5.74), the colors a record's aside or a change wears by its direction, and `warm` (`#966319`, an amber between `up` and the accent, darkened from the jq's `#B7791F`, which read 3.52, to 4.96 on paper and 4.55 on the ground) for a record's aside that is cooling but not cold. They are optional so a client palette written before 0.5.0 still compiles, and a palette without them borrows the Atelic values. None maps to a site token.

## Page Components

The blocks a page composes, each styled in `styles/components.css` inside the `atelic-ui` layer, so a site's own unlayered rule resizes or recolors any of them. They were cut from a client's baseline writeup on 2026-10-02 (ATE-600), which is the worked example of them on one page.

| Component | What it is | Notes |
|---|---|---|
| `Checklist` | A short list of checks, each passed or failed | Two columns when there is room, one on a phone. `passLabel` and `failLabel` name the icons for a screen reader |
| `IconList` | A list whose bullets are icons | `icon` and `tone` on the list set every bullet; an item's own override them. The bullet is decoration, so a screen reader hears only the items. A dot when no icon is set; the text's color when no tone is |
| `ReportCard` | A name, a grade, and one line on it per row, in labeled groups, each row's parts centered on it | A row with `href` is a link from edge to edge with a chevron at its end; a link inside `line` still goes where it points. `before` sets the earlier grade faded beside the grade; no `grade` draws a dash read as not graded. `legend` explains the letters beside the `title`, or under the card with `legendAt="foot"`; `labels` sets the screen reader's words. The grade is `GradeChip` |
| `Rank` | A figure with its badge, for a table cell | `figure` is the rank, the place, or a dash for none; `tone` colors the badge and `meaning` names it for a screen reader; `href` links the figure, in a new tab with `newTab`. The figure's slot is a fixed width, so the badges line up down a column |
| `DataTable` | A table whose first column names each row, sortable by any column marked `sortable` | A click on a heading sorts on a wide screen, and a table wider than the page scrolls inside its own box, which takes a tab stop and the name `ariaLabel` (default "Table") only while it scrolls. On a phone each row stacks, every fact wearing its column's label, and a dropdown sorts. A cell is a node, or `{ display, sort }` when what it shows is not what it sorts by; a formatted number in a string (`"$12,047"`, `"0.24%"`) sorts as a number. It renders in `defaultSort` on the server. Every other row sits on a tinted ground; `striped={false}` turns that off. A column marked `fit` hugs its content, for a swatch or a mark beside a figure. A column with a `hint` draws a `Hint` beside its heading, before the label when the column is right aligned; on a phone the heading row is hidden, so the hint is too. A cell given as `null` or `undefined`, or left out of a short row, is empty: it draws a short gray rule, the `.data-table-empty` class, which a screen reader hears as "None" or as the column's `emptyLabel`, and it sorts last whichever way the column runs. The first cell names the row, so it is never drawn as empty; give every row a name. A typed string is always content, a dash included, so type nothing for an empty cell. A document may wear `.data-table-empty` for its own neutral mark, so every empty cell reads the same |
| `Hint` | An info icon that opens a short explainer beside a word | Opens on hover or focus, stays open on a click or a tap, closes on Escape or a tap elsewhere. The bubble opens from the icon's left edge and slides left when it would run off the screen. `side="before"` puts the icon before its word, for a right aligned heading. `label` is what a screen reader calls the button; the bubble is its description. Print hides it |
| `StatRow` | A row of large figures, each over what it counts and its `period`. `variant="quiet"` is the glance row for a working page: a light figure in the text color over a small capitalized label, hairlines between; `unit` sets a figure's unit small beside it | `trend` draws an arrow before a figure that is itself a change. `deltas` list comparisons beneath: an arrow, how far, against what (`basis`), and the earlier figure (`was`), each in its own tone, since a spend falling and a cost falling read differently |
| `Callout` | One finding: an icon in its tone beside the title, the explainer under it | `variant="box"` sets it apart on a tinted ground, for something missing or owed |
| `Disclosure` | A section the reader opens and closes, in two forms chosen by whether `open` is passed | Controlled (`open` and `onToggle`), it is an app's card: the caller remembers what was folded, a closed body is not rendered, the label is the toggle, `meta` (a count, a flag) sits beside it outside its name, and `headingLevel` makes the label a real heading. Uncontrolled, it is a document's fold: a native `details` with a `summary` line that carries the point and `defaultOpen`, so it works before any script loads, find in page opens it, and it prints open. `Collapsible`, the fold's old name, was folded in at 0.18.0 |
| `Tabs` | Panels behind a row of tabs, on Radix for the arrow keys and the roles | Each tab's `id` names it in the URL: the tab is `<id>-tab`, its panel `<id>-panel`. A hash of `#<id>` opens the tab and scrolls to the tab row, and a hash naming any element inside a panel opens that panel and scrolls to it, on load, on a hash change, and on a click of a link to the hash already in the address bar, so a link in one panel lands on a finding in another. Every panel stays in the page: the inactive ones carry `hidden="until-found"`, so find in page reveals one and the tab follows. `defaultId` picks the first tab open; `selectedId` and `onSelect` hold it in the caller; either one naming no tab opens the first. Radix Tabs is a dependency of the package, so a site installs nothing for it. `ariaLabel` names the list and has no default. On paper the list is hidden and every panel prints under its label, as a heading at `headingLevel` (2 by default) |
| `StackedBar` | One bar split into the parts of a whole, with a key | A part of zero is keyed and not drawn |
| `ColumnChart` | A bar a period, the periods in groups that carry a label and a total | Months in quarters is the case it was cut for: a quarter reads against the one before it and the same one a year earlier. A bar given its own tone, apart from its group's, is named with the legend's words for that tone, so the mark is never told by color alone; with no bars the chart shows and says `emptyLabel` ("No data to show") |
| `ThresholdScale` | Zones on a scale and a pin for each reading | For a number judged against lines, like a load time against good and poor. Each track is named by its reading, its figure, and the zone it falls in ("Home page: 4.1 s, Poor"); a reading on a line belongs to the zone the line closes |
| `StarRating` | A row of stars showing a rating in half star steps, and taking one when given `onChange` | Each star is two hit areas, plain elements marked `data-rating`; picking the current rating clears it. Editable, it is one slider to a pointer, a keyboard, and a screen reader, holding no control of its own; read only, a picture named by the rating. `fillColor` and `outlineColor` take any CSS color, `size` and `max` set the star and the scale |

**StarRating outside a site.** It is the one component that does not sit under `.atelic-ui` or read a theme token: its styles are in `styles/star-rating.css`, and its two colors are the `--star-fill` and `--star-outline` custom properties, falling back to the text color and a faint tint of it. An app that installs the package for this component alone imports that one sheet, not `components.css`.

**A part's own color.** `StackedBar` takes a `color` on a segment, any CSS color, for parts that are not good or bad (the protein, carbs, and fat of a meal), and it wins over `tone`. `showKey={false}` draws the bar alone for a page that keys the parts its own way; the bar keeps its spoken summary.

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

| Prop | What it is |
|---|---|
| `config` | An `AppConfig`: `name` (aria labels), `mark` (the wordmark), `storagePrefix` (every storage key and cookie), `publicRoutes` (exact paths a signed out visitor may load), `publicPages` (prefix patterns ending in `/*`, rendered in the public chrome), `apiBaseURL`, which the app resolves itself (`env.VITE_API_BASE_URL ?? "https://api.example.com"`), since the package never reads `import.meta.env`, and the optional `profileHref` |
| `nav` | The `NavItem[]` every nav surface reads, sub pages as `children`; the one place a destination is declared |
| `queryClient` | Optional; defaults to the shell's, whose mutation cache raises `meta.toast` |
| `toaster` | Optional; sonner's `Toaster` at the top right by default, `false` for none |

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

**What a reader and a keyboard get (8.0.0).** `CountryDropdown` shows each country by its name alone, with nothing fetched. The dropdown's popover is named (`ariaLabel`, "Countries" by default) and its search sits above the list, never inside the listbox. Elsewhere in the kit: `Progress` reports its `value` (`aria-valuenow`) against its `max`, and with no value is indeterminate; `Slider` names each thumb, the reachable `slider`, with its own `aria-label` or `aria-labelledby` and a range's thumbs with `thumbLabels`, and draws a thumb per value; `CommandDialog` takes `title` ("Commands" by default, visually hidden unless `showTitle`) and hands focus back to what opened it; `CommandSeparator` has no role and `CommandEmpty` is one disabled option, so the list holds only options and groups; `Alert` announces only with `announce` (`"assertive"` is `role="alert"`, `"polite"` a status), and `AlertTitle` is a paragraph unless given a heading `level`; `Form` describes a field only by the description and message on the page; `Pagination` shows Previous; `SearchInput` and the toolbar's search keep focus in the box when cleared by keyboard; the `OptionSelect` and `Select` list is the trigger's width, its border inside it. In the frame: `PageSkeleton` is `aria-busy` with visually hidden words (`label`, "Loading"), its pulse stopped under reduced motion; `PageError` is an alert, announced once as it appears, so render it when the error happens; `ErrorFallback`'s details box takes focus to scroll and shrinks below a long line on a phone; a collapsed rail link is named by its label, the user menu by the name or the initials it shows, and a toolbar action by its words and its `ago` time (`ariaLabel` is for an action with no words, and keeps the time).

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

The stories live in `stories/`, outside `src/`, one file per component in a folder mirroring it (`stories/chrome/SiteHeader.stories.tsx`), and import the components from `src/` by relative path, so they always show the code in the repo. The configuration is `.storybook/`. Neither publishes: the package's `files` names `src`, `dist`, and `bin` alone. **[stories/README.md](stories/README.md) is how a story is written**: the names, the states a component needs, what a `play` function covers, how a bug a story exposes is marked and logged (one findings file per writer group, in `stories/findings/`), which files each group of writers owns, the components still owed, and the fixtures.

**The test run.** `vitest.config.ts` holds two projects. `unit` is the jsdom suite in `tst/`, unchanged, and `bun run test:run` runs it alone. `storybook` runs every story through `@storybook/addon-vitest` in Vitest's browser mode on Playwright's Chromium, headless: the story renders, its `play` function runs, and axe checks the page after it, failing the story on any violation (`a11y: { test: "error" }`). A story pins its width (`phone` 390, `tablet` 820, `desktop` 1280, `narrowDesktop` 1180, `smallDesktop` 900) and the run sizes the page to it, so layout is asserted as geometry. A marker for a known bug fails the run the day the bug is gone, accessibility markers included ([stories/README.md](stories/README.md#accessibility-and-bugs)). Playwright's Chromium is installed once per machine with `bunx playwright install chromium`; CI installs it with its system libraries and caches it.

**The frame.** A story is mounted the way its consumer mounts the component, chosen by the first segment of its title. Site pieces render inside a `.atelic-ui` root with every package sheet in a site's import order, then the practice's own theme sheet (`src/styles/theme.css`), then the fonts and the page ground (`.storybook/theme.css`). `App/` stories run inside `AppProvider` with a fixture app under a memory router, with the shell's Tailwind sheet mounted only while the story shows, so its reset never reaches a site story. `Email/` stories render their rows in the email theme on a 680 column, with no sheet at all.

**The layer order.** `.storybook/preview-head.html` names the layers before any sheet loads (`properties, theme, base, atelic-ui, atelic-ui-theme, components, utilities`), the line an app's `index.html` carries, since Storybook injects sheets in whatever order its modules load. `stories/foundations/CascadeLayers.stories.tsx` proves it: the package outranks Tailwind's reset loaded after it, an app's utilities outrank the package, and an unlayered rule wins with less specificity.

**The toolbar.** Density sets `data-density` on the story's root (default, compact, comfortable; see [Density](#density)), and the viewport menu offers the same widths the tests pin.

## Releases

What each release changed for a site, newest first, is in [CHANGELOG.md](CHANGELOG.md); the current contract is on the components.

## Releasing

1. Bump `version` in `package.json` and merge it to `main`: patch for a fix, minor for a new component or prop, major for a breaking prop or class rename.
2. Tag the merged commit `vX.Y.Z` with the same version and push the tag:

   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```

3. The Publish workflow checks that the tag matches the version, runs the gates, and publishes to npm with provenance. It authenticates through npm trusted publishing (the package's Trusted Publisher names this repo and `publish.yml`, and its allowed actions must permit direct `npm publish`, since a configuration created after 2026-09-03 allows only `npm stage publish` by default), so no token is stored, and it needs npm 11.5.1 or later, which Node 24 ships.
