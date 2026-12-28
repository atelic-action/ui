# Changelog

This is the dated record of what each release of `@atelic-action/ui` changed for a site, newest first. The current contract is on the components themselves: each one's doc comments and its page in [the Storybook](https://ui.atelic.me).

## 12.5.0

A Browser Error Report Carries the Requests and Page Moves That Led Up to It.

Nothing breaks: no prop, option, or export is removed or renamed, and a site changes nothing to take it.

### What Every Site Sees

1. Each error a page reports to Sentry now carries a trail of the last 30 requests the page made and moves it made between pages. An error the browser raises with no stack, such as "NetworkError: A network error occurred" when a request is cut off, could not be traced to its request before; the failed request now sits at the end of the trail, marked as an error. A request is its method, its address with no query string or fragment, and its status, never a body or a header. A move is where it left and where it went, cut the same way. What a reader clicked or typed, console output, and the SDK's own events are still never collected. The trail starts when the SDK loads, after first paint, so a request made before then is not in it.
2. The error reporting script, which a page downloads after first paint, grows by about 4 KB gzipped (26.8 KB to 30.8 KB measured alone).

## 12.4.0

A Build No Longer Fails on an Outside Picture, and a Wide Card and an Overlay Hero Ask for a Cut Wide Enough.

Nothing breaks: no prop, option, or export is removed or renamed, and a piece given no frame draws exactly the `<img>` it drew before.

### What Every Site Sees

1. `atelic-picture-cuts --check` no longer fails a build on a picture drawn from an outside address. It read any address holding `/images/` as the site's own, so `https://cdn.example.com/images/job.webp` failed the build naming `/images/job.webp`, a file the site could never add. It now reads only a path on the site itself (`/images/...`, or the same under a base path, or an absolute address on the page's own origin as `og:image` writes it), in a `src`, a `srcset`, or a `url(...)`.
2. A wide `HighlightCard` given a set through `pictureSet` and `PICTURE_FRAMES.cardWide` asks for a cut wide enough. The frame assumed a picture 200px tall, while a card with a short body and three links stands about 251px at 900px wide and up to 332px at 560px, so a sharp screen fetched a cut too narrow for the cover crop. The frame now holds the height a card with three links stands at each width. A card with no set, or a set with its own `sizes`, is unchanged, and so is the card's default `sizes`.

### What Is New

1. `PICTURE_FRAMES.overlay`, the frame of `Hero`'s default layout: the full width over a hero at least a screen tall. A site that builds its hero's set with `leadImage` and this frame gets a `sizes` that knows the crop (`max(100vw, calc((100svh) * 1.5))` for a 3 by 2 picture), so a tall phone fetches the cut the photo is really drawn at, where the bare `100vw` fetched one far too narrow. `Hero`'s own default `sizes` stays `100vw`, read from the frame, since the piece never knows its picture's ratio.

### What a Site Changes

1. A site whose overlay hero takes a set passes `PICTURE_FRAMES.overlay` to `leadImage`, and deletes any `sizes` of its own it wrote for the hero.
2. A site whose wide cards stand taller than one with three links (five links, or a long body beside a narrow column) names its own frame, as any site may.

## 12.3.0

Every Picture Ships at the Width It Is Drawn At: the Cuts, the Helper, and Sets on Cards, Galleries, Features, the Closing Band, and the Menu.

Nothing breaks: no prop, option, or export is removed or renamed, and a piece given no set draws exactly the `<img>` it drew before. A site takes the release and then moves its own picture code onto the package (below).

### What Every Site Sees

1. A `BlogPost` lead picture given a set with no `sizes` of its own is sized to the page's column, `calc(100vw - 32px)`, where it was `100vw`, so a phone fetches one step narrower. Nothing looks different.
2. Nothing else changes until a site hands its pictures over as sets.

### What Is New

1. `atelic-picture-cuts`, a command: it writes `src/content/images.gen.ts` (every WebP's own size, the `pictureDimensions` record) and makes each picture cut the built pages name with ImageMagick, never wider than the picture. `--force` makes them again after a picture's file is replaced, and `--prune` deletes the cuts no page names. `atelic-picture-cuts --check` is the last step of a marketing site's `build`: it fails on a stale record, a page that names an image the build lacks, or a cut that is not the width its name says. The README's [Cutting Pictures](README.md#cutting-pictures) says the order to run it in.
2. `@atelic-action/ui/pictures`, built so a site's config and records can import it under Node: `pictureSet` turns a picture and the site's `pictureDimensions` into the set a piece takes, its cuts at 640, 800, 1024, and 1600 pixels; given a frame from `PICTURE_FRAMES` it also writes a `sizes` that knows the frame's cover crop, so a picture wider than its box fetches the cut it is really drawn at. `leadImage` and `leadPoster` do the same for a hero, a post, and a video band, and `frameSizes`, `cutPath`, `cutOf`, `cutWidths`, `imageSources`, and `middleSource` are exported beside them.
3. `HighlightCard`'s `image`, a `BlogIndex` post's `image`, `Gallery`'s photos, `FeatureDetail`'s `image`, `CTASection`'s `image`, and a menu panel's picture section and feature card (`NavPictureSection`, `NavFeature`) take a set of widths (`sources`, `sizes`), the `ImageSet` the lead pictures already take. Each draws it as `srcset` and `sizes`, with a default `sizes` from how wide it draws the picture, and `SiteShell` puts the base path on every cut of a menu picture, as on its `src`.
4. The split `Hero`, `FullBleedVideo`, and `BlogPost` read their default `sizes` from the same frames.
5. `SiteConfig`'s `fontsHref` says what it is: a remote font stylesheet from any host, not only Google Fonts.

### What a Site Changes

1. Put `atelic-picture-cuts --check` last in `build`, and delete any script of its own that cuts pictures or checks them.
2. Build each picture's set with `pictureSet`, `leadImage`, or `leadPoster` from `@atelic-action/ui/pictures`, passing the record from `src/content/images.gen.ts` and the frame the piece draws it in, and delete any helper of its own that resized pictures, chose a fixed cut, or wrote `sizes`.
3. Run `atelic-picture-cuts`, build, run `atelic-picture-cuts --prune`, and build again, so the new sets' cuts exist and the cuts no page names are gone. An older cut at another width goes too, once its file is as wide as its name says.

## 12.2.0

A Marquee No Longer Shifts the Page on a Phone, and a Blog's First Picture Loads First.

Nothing to do for a site: take the release and both fixes arrive. No prop, option, or export is removed or renamed.

### What Every Site Sees

1. A page with a `Marquee` no longer shifts as it loads on a phone. A linked `ProofFact` speaks a pause through a visually hidden span, placed absolutely, and while the row stood still (before its first measure, and always under reduced motion) those spans escaped the row's clip and ran the page thousands of pixels wide. A phone laid its fixed header and bars out across that width until the script ran, then snapped them back: a layout shift on the header (`.nav-inner`) on every such page, and on the schedule form's bottom bar (`.stf-bar`). The row is now positioned, so its clip holds them. Nothing looks different.
2. `BlogBrowser` loads its first post's picture at once and at high fetch priority, its preload with it, since on a phone that picture is the largest thing painted first. Every other post's picture still waits until it nears the screen.

### What Is New

1. `HighlightCard` takes `priority`, which loads its picture at once and at high fetch priority.
2. `HighlightGrid` and `BlogIndex` take `leadPriority`, which does the same for the first card alone, for a list that opens its page. Off by default, right for a band lower on a page.
3. `BlogBrowser` takes `leadPriority`, on by default; `false` turns it off.
4. `FullBleedVideo` takes `priority`, which fetches the poster at high priority, for a band that opens its page. Off by default, since the component cannot tell where on a page it sits.

## 12.1.1

The Facebook App's Browser on iPhone No Longer Raises an Issue.

Nothing to do for a site.

### What Every Site Sees

1. An error reading "undefined is not an object (evaluating 'window.webkit.messageHandlers')" is left out of the reports. It is thrown by the script the Facebook app injects into its built in browser on iOS, not by the site, and joins the two Android webview messages already left out.

## 12.1.0

A Logger, the Same in the Browser and in a Function, and the Spam Check's Reports on It.

Nothing to do for a site. No prop, option, or export is removed or renamed.

### What Every Site Sees

1. A send the spam check stopped is reported under one fixed message, "The contact form did not send" ("The schedule form did not send" for the schedule form), where the message used to end on the cause. The two names are unchanged, `SpamCheckRefusal` for a challenge Cloudflare failed and `SpamCheckUnanswered` for a check that gave no answer, so a fingerprint rule on `error.type:"SpamCheckRefusal"` keeps working.
2. Each report carries its details as tags on the issue and fields on a log line: `form` (`contact` or `schedule`), `reason`, and `turnstileCode` when Cloudflare gave a code. `reason` is `challenge-failed` for a refusal, and for a check that gave no answer one of `no-token`, `script-failed`, `script-empty`, `script-stalled`, `no-widget`, `form-gone`, `widget-error`, `unsupported`, `visitor-timeout`, `token-expired`, `no-site-key`, `no-browser`, or `unknown`; `TurnstileUnansweredReason` in `src/lib/turnstile.ts` says what each means. The rejection is still the report's cause.
3. Every check that gave no answer on one form is now one issue in Sentry, whatever its cause, where each cause used to open its own. The first one after a site takes this release opens that issue anew. A second cause arriving while the issue is unresolved raises its count and sends no mail, so resolve the issue each time it is read.
4. A send whose twenty second wait ends with Cloudflare's script neither loaded nor failed is reported with the reason `script-stalled`, where it used to read as no token.

### What Is New

1. `logger`, from `@atelic-action/ui/monitoring` in the browser and `@atelic-action/ui/monitoring/server` in a function: `logger.debug`, `.info`, `.warn`, `.error`, and `.fatal`, each taking a message and one flat object of attributes. Every level writes a structured log line to Sentry Logs. `error` and `fatal` also raise an issue from `attributes.error` (an Error made from the message when none is given), with the other attributes as its tags, grouped by the error's name and the message. The shape, `Logger` and `LogAttributes`, is one file both sides share, `src/monitoring/logShape.ts`.
2. In the browser a log written before the SDK has loaded is held on the early catcher, up to its cap, and replayed marked `early`, as an error is. Logs past the cap are counted apart from errors.
3. A field named `source`, `early`, or `runtime` stays on the log line and is left off the issue's tags, since the package sets those tags itself.
4. `createLogger({ request, context })` on the server makes a logger whose issues carry the request as a report does and whose sends are held by the handler's `waitUntil`. No call waits or throws.
5. `reportServerError`, `reportServerErrorLater`, and `buildEnvelope` take a `fingerprint`, which groups the event in place of Sentry's own grouping by stack.

## 12.0.0

A New Thanks After a Send: a Band, What Was Sent Folded Away, Any Number of Steps, and Buttons the Site Chooses.

Nothing a site passes changes, and no prop or export is removed, but this is a major release: what was sent is now hidden until the visitor opens it, and the thanks' old classes are gone, so a site's browser test that reads the sent state changes. The thanks looks different on every site whose `ContactForm` has a `thanks`, and on every `ScheduleRequestForm`; look at the sent state on the site's contact and schedule pages after taking it.

### What a Site Changes

1. A test that reads back what was sent opens the fold first: `await page.getByText("What you sent").click()` (or the site's `summaryHeading`), then the read back is visible.
2. A test that finds the lead by `.contact-thanks-lead` finds it by `.form-thanks-lead`.
3. A test that reads the schedule form's sent state by `.srf-done` reads `.form-thanks`, with its fold opened first, since text in a closed fold is not in its `innerText`.

### What Changed

1. `ContactForm`'s thanks and `ScheduleRequestForm`'s request received are now drawn by one part. A band in the good tone carries a check, the heading, and the lead (in `.form-thanks-lead`). What was sent is read back in a fold under it, closed until the visitor opens it, and drawn only when there is a row to show. On the schedule form that puts the requested time in the fold too. Then come the steps, each numbered in a tinted circle, then a row of buttons that stacks full width on a phone. The heading still takes focus once the thanks is drawn, and it is still a heading by role.
2. `thanks.steps` takes any number of steps; an empty list draws neither the steps' heading nor a list. A number of two digits keeps its circle, and every step's words start on one line.
3. `thanks.actions` is new: any number of links under the thanks, `{ label, href, newTab?, variant? }`, drawn in the order given. The first is primary and the rest secondary unless one sets its own `variant`. None by default.
4. `thanks.again` takes an empty string to draw no Send another control. With no actions as well, no row of buttons is drawn at all. Send another is now an outlined button, where it was an underlined text link.
5. `thanks.summaryHeading` names the fold, "What you sent" by default, and `thanks.markLabel` names the check to a screen reader, "Sent" by default. `ScheduleRequestForm`'s labels gain the same pair, `doneSummary` and `doneMark`.
6. The heading is in the site's heading color (`--heading-color`), no longer in the primary color.
7. Gone: the `.contact-thanks*` classes and the schedule form's `.srf-done` card. No site's own sheet names them; a site that styled them restyles `.form-thanks*`, and a test that named them follows What a Site Changes.
8. `FormThanks` is exported from `@atelic-action/ui/sections`, with `FormThanksProps`, `FormThanksAction`, and `FormThanksRow`, so any form can draw the same thanks in its own place once it is sent. Only `title` is required; the fold, the steps, and the buttons each draw only when given. Its page in the Storybook is Sections/FormThanks.

## 11.0.1

The Spam Check Ends Cleanly: a Form Left Mid Send Reports Nothing, and a Stalled Script Is Loaded Afresh.

Nothing to do for a site. Fixes to the guarded forms that 11.0.0 brought, found in its review:

1. A form the visitor leaves while a send waits on the spam check ends that wait quietly. Its clock stops, and nothing is reported (until now a false `SpamCheckUnanswered` could be filed twenty seconds or two minutes later) and no state is set.
2. When a send's twenty second wait ends with Cloudflare's script neither loaded nor failed, the script is taken out and forgotten, so pressing send again loads it afresh rather than waiting on the stalled load again. Another form on the page waiting on the same load is told at once, and a late event from the removed script settles nothing.
3. A send that the endpoint turns back to an earlier step of `ScheduleRequestForm` (a refused day) no longer scrolls to the form's top as well as to the failure: the failure's reveal is the one scroll, so the failure is what is left on screen. A step the visitor moves to still brings the form's top into view.
4. A visitor who prefers reduced motion is scrolled with `behavior: "auto"`, not `"instant"`, which older WebKit refuses.
5. `asking` turns true only while a send is waiting, so the widget's room and reveal never stay on for a checkbox nothing waits on.

## 11.0.0

No Token, No Send: a Doubted Visitor Gets a Checkbox, and a Form Never Posts Without the Spam Check.

What the guarded forms and their endpoints do changes for every site that turns the guard on, so this is a major release. No prop, option, or export is removed or renamed.

### What Every Site Sees

1. `ContactForm` and `ScheduleRequestForm` with a `guard` render the Turnstile widget to show only when Cloudflare asks the visitor to act (`appearance: "interaction-only"`). With the widget in managed mode, most visitors see nothing, and one Cloudflare doubts gets a checkbox to click, in the form, right over the send button (on the schedule form, under the step's last field). The form stays in its sending state while it waits, and brings the widget into view as it appears (once it has its height, which the real widget takes a frame after it says it will ask), clear of the fixed header and, on a phone's step form, of the bar fixed over the screen's foot, so a checkbox that would land below the screen is seen.
2. The wait on a check that asks nothing of the visitor goes from ten seconds to twenty (`TOKEN_WAIT_MS`), since a check that gives no answer now refuses the send, and in a cold browser Cloudflare's script alone took nearly five seconds to arrive and the checkbox showed nine and a half seconds after the press. Once Cloudflare shows the checkbox, that clock stops: the form waits on the visitor until the token arrives, Cloudflare errors, Turnstile's own timeout or expiry fires, or two minutes pass (`INTERACTIVE_WAIT_MS`).
3. A form that is checking never posts without a token. Until now a check that gave no answer (no token in time, a script that did not load, a widget that errored with a code other than a failed challenge's, a browser that cannot run it) was reported and the message was sent with an empty token. Now it is refused exactly as a failed challenge is: nothing is posted, the blocked message shows, the form stays usable, no lead event fires, and `ContactForm`'s `onError` is called with `{ blocked: true }`. Pressing send again runs a fresh widget.
4. A check that gave no answer is reported once under the `handled` kind under its own name, `SpamCheckUnanswered`, in words of the same shape as the failed challenge's: "Contact form: the spam check gave no answer, and the message was not sent: " and the cause ("Schedule form" and "request" for the schedule form). The report "the spam check could not run, and the message was sent without it" is gone. A failed challenge is still `SpamCheckRefusal`, worded as before, so a fingerprint rule on `error.type:"SpamCheckRefusal"` keeps working.
5. Both endpoints, with `TURNSTILE_SECRET_KEY` set, refuse a submission with an empty token, or with no token key at all, with the guard's 403, since the form no longer sends one and anything else is a direct post. The log reads `outcome: "refused"` and `guard: "refused"`, as for a bad token. A body with no token key at all is still reported on production (`reason: "guard-no-token-key"`), because it may mean the page's form runs no check while the function names a guard, and every visitor would now be refused.
6. A send's failure shows directly above the send button, where the visitor pressed, under the widget's place: the blocked message, the endpoint's own refusal words, and the general error alike, on both forms. Until now it was drawn at the top of the form, off screen above a visitor at the button. It keeps its live region (`ContactForm`'s is its own one shot status region, always drawn; the schedule form's is an alert under the step's fields), and when any of it is out of view once it appears, the form scrolls it into view, at once for a visitor who prefers reduced motion, and not at all when it is already in view. Where the failure and the send button under it fit on the screen together, both are left in view, so the visitor can press again; where they do not, the failure wins. Field errors stay beside their fields, and the schedule form's count of fields to fix stays over the step. `ContactForm`'s thanks stays at the top, in its own region.
7. A link inside a send's failure, or inside the count of fields to fix, is underlined, a step bolder than the sentence, in its color, so the blocked message's phone number reads as a link.
8. `guard` takes an optional `theme` beside the site key, on both forms: `"light"`, `"dark"`, or `"auto"`, handed to Turnstile's `render`. It defaults to `"auto"`, Cloudflare's own default, which follows the visitor's system setting; a site on a light page pins `"light"` so a doubted visitor on a dark system does not get a dark checkbox on it.
9. The phone bar of a stepped form, showing both lines of the request so far, now keeps its visible text in its accessible name (the two lines were run together).
10. Unchanged: a canary skips the guard and is delivered with no token; an unset secret still lets every submission through unchecked, reported on production alone; a token Cloudflare could not judge (siteverify unreachable, timed out, not 2xx, not JSON, `internal-error`, `bad-request`) is still delivered marked unchecked; a filled spam trap with no token is still dropped behind the quiet success; a form with no `guard` behaves as before.

### What a Site Must Do

1. Switch the site's Cloudflare Turnstile widget to managed mode, in the Cloudflare dashboard, in the same pass as taking this release. A widget left in invisible mode keeps working, but it can never show the checkbox, so a visitor Cloudflare doubts is refused with no way through but the blocked message.
2. Know that a send with no token is refused. Check that the site's page sets `guard` whenever its function names `turnstileGuard()` with the secret set (both are turned on together only when a key is set, as the marketing template does); a page that runs no check against a function that does now refuses every visitor, and production reports it as `guard-no-token-key`.
3. Set `blockedMessage` with the business's phone link if it does not already, since more visitors may now see it.
4. Read the contact form's announcements by which region holds them: a site test that finds `ContactForm`'s status region by role now finds two, the thanks first and the failure second.

## 10.22.0

A Server Report Names the Visitor, Not the Function.

A new field on every server report and one new export, so this is a minor release. No option, prop, or endpoint changes, and no call changes its shape.

### What Every Site Sees

1. A report sent from the server while handling a visitor's request (a form's function, the access gate's middleware, anything through `reportServerError`, `reportServerErrorLater`, `reportRefusedResponse`, or `withErrorReporting` with a `request`) now carries the visitor's IP address as Sentry's user, `user.ip_address`, so Sentry shows where the visitor was rather than the address of the Vercel function that posted the report. The address is the first entry of `x-forwarded-for`, as the platform saw it.
2. The address is sent only when it is shaped like an IPv4 or IPv6 address of at most 45 characters. A report with no request (a canary run from a script, a build step), a request with no `x-forwarded-for`, or a first entry of any other shape sends no user at all. No other header is ever read for it.
3. The one log each form submission writes is unchanged and carries no address. Browser reports are unchanged too: Sentry already records the visitor's address for those.

### What a Site May Do

1. Read the visitor's address from a request with `visitorIP(request)`, from `@atelic-action/ui/monitoring/server`: the first entry of `x-forwarded-for` as it was written, or undefined. The spam guard now reads it from there, with no change in what it sends Turnstile.

### What a Site Must Do

Nothing. A site whose privacy policy describes what its error reports hold should say that a report about a failed request may include the visitor's IP address.

## 10.21.0

A Form Refuses to Send When Cloudflare Fails Its Spam Check.

A change in how the guarded forms behave, so this is a minor release. No prop, config key, or endpoint changes.

### What Every Site Sees

1. When Cloudflare Turnstile fails the challenge on a `ContactForm` or a `ScheduleRequestForm` that sets `guard` (a `300***` or `600***` error code, the two families Cloudflare lists as a challenge failure with bot behavior detected, the second of which a headless browser gets), the form now sends nothing. Until now it sent the message with an empty token, which the endpoint delivers unchecked. The visitor sees the form's blocked message, the one a 403 from the guard or a 429 shows, and the form stays usable: pressing send again runs a fresh challenge, so a person who hit a passing fault gets through. No lead event fires, and `ContactForm`'s `onError` is called with `{ blocked: true }`.
2. The refusal is reported once under the `handled` kind, in its own words ("the spam check failed, and the message was not sent", with the code) and under its own error name, `SpamCheckRefusal`, so it groups as a different issue from a check that could not run.
3. Every other way the check can fail behaves as on 10.20.0: the script did not load, no token arrived in time, the browser cannot run the challenge, or Cloudflare answered any other code (a site key or a domain it refuses). Each is reported in the same words as before, and the message is sent with an empty token.

### What a Site Must Do

Nothing. A site that sets no `blockedMessage` now shows the default, "We could not send this from your browser. Please call us instead.", to a visitor whose challenge failed; check that it reads well on the page, or set `blockedMessage` with the business's phone link.

## 10.20.0

A Business Can Show Another Organization's Mark.

A new primitive and two new props, so this is a minor release. A site that sets none of them gets the same pages as on 10.19.0.

### What a Site May Do

1. Show the marks a business has earned and is licensed to show (a certification, an accreditation, a membership) with `MarkRow`, from `@atelic-action/ui/primitives`. Each `Mark` is the organization's own file with its alt text and its size, and an optional `href` to the page that bears it out. Every mark in a row is drawn at one height, whole, never tinted or cropped, and the row wraps where its marks do not fit. `--mark-height` sets the height, 88px by default.
2. Set marks on a `FeatureDetail` with `marks`. `marksOn` says where: `points` (the default) sets them under the points, over the link, and `media` pins them on a card of their own over the photo's lower left corner, at 60px high, 44px on a phone. `--mark-ground` is the card's ground, white by default, since a mark is supplied on a white ground.

### What a Site Must Do

Nothing.

## 10.19.0

A Marquee With No Button Answers a Tap, Not a Mouse, and a Proof Fact Can Be a Link.

New props, so this is a minor release. A site that sets none of them and keeps its marquees' toggle gets the same pages as on 10.18.0, apart from the cursor and the room around the row described below.

### What a Site May Do

1. Name the keys that stop and restart a `Marquee` that is its own control (`pauseControl={false}`) with `pauseKeys`, a list of `KeyboardEvent.key` values, which work while the row itself has focus. It defaults to an empty list. `pauseKeys={["Enter", " "]}` restores Enter and Space as they worked on 10.18.0.
2. Set another cursor over a `Marquee`'s row with `cursor`, any CSS cursor, such as `cursor="grab"`. It defaults to `default`, the plain arrow.
3. Name a `Marquee` row with no toggle with `focusLabel`, the name a screen reader hears while the row moves and no key presses it. It defaults to "Moving row, still while focused".
4. Make a `ProofFact`, or a `ProofStrip` item, a link with `href`: the figure and its label together become one link, in the fact's own colors with no underline at rest, the pointer over it, an underline under a resting pointer, and a ring in the fact's own words' color under the keyboard's focus. Its name says the figure and the label apart, a comma between them ("4.9, 312 reviews"). `newTab` (default false) opens it in a new tab, never for a `mailto:`, `tel:`, or `sms:` link. Without `href` a fact's markup is the same as on 10.18.0. In a `Marquee` a mouse click or a tap on a linked fact follows the link and never stops the row, the link is in the tab order once, and the focus on it holds the row still, as for any link in a row.

### What Every Site Sees

1. A `Marquee` with `pauseControl={false}` no longer stops on a mouse click: a click with a mouse neither stops the row nor lets it go, and a desktop screen reader's click that arrives as a mouse click is ignored the same way. A tap (a touch or a pen) and a screen reader's click that arrives with no pointer still stop it until the next one, named by `resumeLabel` and described by `pausedLabel` while it is held.
2. The name a screen reader hears for that row while it moves changed from "Press to pause" to `focusLabel`, "Moving row, still while focused", since no key presses it by default and a desktop screen reader's click is ignored: the old name promised a press that did nothing. It holds still under the focus, as the name says. `pressLabel` names the row only when `pauseKeys` names a key.
3. Enter and Space no longer stop that row, since `pauseKeys` is empty by default; Space scrolls the page again while the row has focus. The row is still a named tab stop that stands still while it or anything in it has the keyboard's focus, and moves again once the focus leaves, which is the keyboard's way to stop it. A resting pointer still stops it on a device that hovers, and reduced motion is unchanged.
4. Every `Marquee` row, with its toggle or without, shows the plain arrow, where a row with no toggle showed a hand and the words in any row showed a text cursor. A link in the row keeps its pointer.
5. The keyboard's focus on a link or control in a `Marquee`'s row now brings it into the band, whole and clear of the toggle and its collar, with room at the edge it was nearest, where it could sit outside the band or cut by its edge while the reader saw its unfocused twin. A moving row is set to that point in its loop and moves on from there when the focus leaves; under reduced motion the row is scrolled there. A keyboard focus that arrives in a row a tap let go holds it again.
6. A `Marquee`'s row now clips 4px beyond its items above and below, with the room given back by a negative margin, so the band keeps its height and a focus ring around a link in the row shows whole. The ring around the focused row itself is drawn those 4px further out.

### What a Site Must Do

Nothing, unless a site relied on Enter or Space stopping a row with no toggle: it sets `pauseKeys={["Enter", " "]}`. A site that set `pressLabel` on such a row and sets no `pauseKeys` moves its words to `focusLabel`, saying what holds the row rather than what to press. The `is-pressable` class still marks a row that is its own control; no rule in the package's sheet reads it any more.

## 10.18.0

A Lead Picture Comes in a Set of Widths, So a Phone Fetches a Phone's Cut.

New props and two new exported types, so this is a minor release. A site that sets none of them gets the same pages as on 10.17.1, markup included.

### What a Site May Do

1. Give `Hero`'s `image` a set of widths: `sources`, each cut's path and its file's own width in pixels, and optionally `sizes`. The picture renders `srcset` and `sizes` on the same `<img>`, so the browser fetches the smallest cut that fills the room, and stays eager and at high priority. `sizes` defaults to `100vw` over the photo and to `(min-width: 900px) 54vw, 100vw` in the split layout, where the photo takes a little over half the hero beside the copy. `image={{ src: "/images/hero-1024.webp", alt, sources: [{ src: "/images/hero-640.webp", width: 640 }, { src: "/images/hero-1024.webp", width: 1024 }, { src: "/images/hero-1600.webp", width: 1600 }] }}`.
2. Give `FullBleedVideo`'s poster the same set with `posterSet` (`{ sources, sizes }`), `sizes` defaulting to `100vw`; `poster` stays the picture for a browser that reads no `srcset`.
3. Give `ImageFrame` `sources` and `sizes` beside `src`, `sizes` defaulting to `100vw`, the widest a frame can be drawn; a frame drawn in a column or a card says how wide it is with `sizes`, or the browser fetches more than it needs. Its `width`, `height`, and `priority` work as before.
4. Give a `BlogPost`'s `image` the same set, which its lead picture renders through `ImageFrame`.
5. Name the shapes with `ImageSet` and `ImageSource` from `@atelic-action/ui/sections` or `@atelic-action/ui/primitives`.

Each cut's path takes the base path as `src` does, and a cut with no path or no width above zero is left out. The package makes no cuts: a site supplies the files. For a full bleed hero or poster, cut the photo at about 640, 1024, and 1600 pixels wide (a 390 phone at twice its density takes the 1024, a laptop the 1600), each as WebP under the image budget, and keep `src` the middle cut. A picture drawn with a cover crop in a box taller than the picture's own ratio is drawn wider than the box (a phone's tall hero is the usual case), so a site sets `sizes` to the drawn width there, for example the box's height times the picture's ratio, or the browser picks too small a cut.

### What Every Site Sees

Nothing.

### What a Site Must Do

Nothing.

## 10.17.1

Nothing to do for a site. Each of a `ReviewCarousel`'s dots is now a 24px square to tap, WCAG 2.2's least target size, where it was the 8px dot alone, so Lighthouse's touch target check passes. The dot drawn inside is the same size and color as before, the squares touch without overlapping, and the drawn dots now sit 16px apart, where they sat 8px apart. The first dot still lines up with the reviewer's name above it, the focus ring still circles the dot itself, and the controls row keeps its height until the arrows wrap. A card with more dots than fit beside the arrows (eight or more on a 390px phone) sets the arrows on a line of their own under the dots, still at the right. For a reader who asks for less motion, the current dot now changes at once; the rule that meant to stop its slide sat before the rule it undid and lost to it.

## 10.17.0

A Band of Highlight Cards Sets as Many to a Row as Fit, and a Row of Proof Sits Under Any Opener (ATE-784, ATE-795).

New props, two new exported types, and new tokens, so this is a minor release. A site that sets none of them gets the same pages as on 10.16.0, markup and sizes included.

### What a Site May Do

1. Set a `HighlightGrid`'s cards per row by width, as `GridLayout` already could: `minItemWidth` is the least width of a card in pixels, and the row holds as many as fit, one on a phone. `<HighlightGrid layout="compact" minItemWidth={320} />` keeps the words beside each compact card's square in a readable column, where three counted columns left them a sliver just above 700px. `stretch` lets the cards fill the row when fewer than fit.
2. Name either form with the exported types `HighlightGridByColumns` and `HighlightGridByWidth`, whose union is `HighlightGridProps`.
3. Give a `Marquee` a ground of its own with `surface`, as every section takes it: `default` the page's `--surface`, `alt` the alternate `--surface-alt`, so a row of proof stands apart from an article's body on the page surface. Left out, the band keeps the card ground it always wore, and a `ground` of `dark` still wins over it (ATE-795).
4. Set anything between a browser's opener and its body with `afterHero` on `ResourceBrowser`, `BlogBrowser`, and `FAQBrowser`, such as a `Marquee` of `ProofFact`s, so a blog or a help page carries the row of proof the site's other pages set under their openers. It shows whatever is searched, and it is not a band: the first band's ground is still the one `firstBandGround` gives, as the bands under a hub page's proof row alternate as if the row were not there. A strip that should stand apart from the first band sets its own ground with `Marquee`'s `surface` (ATE-795).
5. Raise the smallest type a page sets from the theme, with a token for each size, each defaulting to the size it had: `--eyebrow-size` (`0.74rem`, every eyebrow, and so the hero's and the page hero's kickers unless their own tokens are set), `--proof-label-size` (`0.86rem`, a `ProofFact`'s label), `--footer-heading-size` (`0.84rem`, the footer's column headings), `--footer-brand-heading-size` (`0.72rem`, the heading over the hours in the brand column), `--highlight-badge-size` (`12.5px`, a `HighlightCard`'s badge), and `--menu-badge-size` (`0.66rem`, the badge on an entry in the header's menu and the phone menu) (ATE-795).

A `HighlightGrid`'s two forms exclude each other as `GridLayout`'s do. The types refuse `minItemWidth` or `stretch` beside `columns`, `narrowColumns`, `visibleRows`, or the Show All labels, so a band by width has no Show All. A call that sets both `columns` and `minItemWidth` anyway, from an untyped content object, gets counted columns, since `GridLayout` decides by `columns` first.

### What Every Site Sees

Nothing.

### What a Site Must Do

Nothing.

## 10.16.0

A Blog or Help Page Opens on Any Interior Page's Ground.

New props and two new exports, so this is a minor release. A site that sets neither prop gets the same page as on 10.15.0, markup included: the opener on the alternate ground with the kicker's rule, and the bands under it starting on the page surface.

### What a Site May Do

1. Open a `BlogBrowser`, a `FAQBrowser`, or a `ResourceBrowser` on the ground its other interior pages open on. The `hero` each takes, now the exported type `ResourceBrowserHero`, carries `surface` (`alt`, `default`, or `primary`, defaulting to `alt`) and `eyebrowRule` (defaulting to true), passed straight to `PageHero`. A purple opener with the kicker alone: `hero={{ eyebrow, eyebrowRule: false, title, lead, surface: "primary" }}`.
2. Compute the ground of the band after the page with `firstBandGround(hero.surface)` from `@atelic-action/ui/sections`: the ground the first topic or category band takes, `default` unless the opener is on `default`, when it is `alt`. A band counted from zero wears it when its place is even, so a closing band after `count` bands takes it when `count` is even and the other ground when it is odd. Count the bands the page draws, not the topics listed: one with nothing under it is left out, a search leaves out the ones it empties, and a blog adds an Other band for posts under an unlisted topic. Under a purple opener three topics run `default`, `alt`, `default`, and the closing band takes `alt`.

### What Every Site Sees

Nothing, unless it sets the new props. Set, two things follow on their own:

1. Under an opener on the page surface (`surface: "default"`), the first band takes the alternate ground and the bands alternate from there, so the opener and the first band never share a ground. `BlogBrowser`'s `surface`, left out, now follows the opener the same way; set, it is used as given. Under an opener on `alt` or on the primary fill the first band stays on the page surface, as it always was.
2. On an opener on the primary fill, the search pill's focus border and ring take `--on-primary`, where the primary's own would blend into the fill, and the FAQ page's Browse All link under the search takes `--on-primary`, where the primary's ink would vanish into the fill. A link of a site's own in `ResourceBrowser`'s `underSearch` is the site's to color there.

### What a Site Must Do

Nothing. A site that worked out its closing band's ground by hand ("an odd count of bands ends on the page's ground") keeps the right answer for an opener on `alt` or the primary fill; one that opens on `default` should read `firstBandGround` instead.

## 10.15.0

The Spam Trap Never Loses a Person, and Every Submission Leaves One Log (ATE-889).

New options, a new command, and two new exports, so this is a minor release. A site that changes nothing gets the same answers, the same emails, and the same reports as on 10.14.0, apart from the four changes below that every site sees.

### What Every Site Sees

1. A filled spam trap no longer drops a submission the spam guard passed. A browser's autofill can fill the hidden field for a real person, who was answered 200 and never heard from; both endpoints now deliver such a submission like any other. A filled trap with no passing check (no guard, no token, or a guard that could not answer) is still dropped behind the same quiet 200, and a bad token is still refused with 403.
2. Both forms draw the trap so autofill and password managers skip it: its input is named `leave-empty`, labelled in words no autofill reads, and carries `autocomplete="off"`, `tabindex="-1"`, `aria-hidden`, and the ignore attributes of 1Password, LastPass, Bitwarden, Dashlane, and Proton Pass. It is still posted as `company`, so a page deployed on 10.14.0 and the canary keep working. A form's lead event is skipped only when the endpoint will drop the send (the trap filled and no token sent); `ScheduleRequestForm` now skips it then too, where it used to count every accepted send.
3. A destination that took a submission with a caveat ("Form relay: crm took the submission, unconfirmed: ...") is reported to Sentry at level `warning`, never `error`, so a filed lead no longer reads as an outage. A refused or down destination is still an error.
4. With a DSN set, each endpoint writes one structured log to Sentry Logs after its answer for every request whose body it could read, such as "Form submission: contact delivered", naming the outcome, the trap, the guard, each destination's result and time, whether the visitor's copy went, the status, and the total time, and never a field of the submission. A drop as spam is logged at `warn` and a failure at `error`.

### What a Site May Do

1. Word the visitor's receipt wholly through `receipt`: `greeting` (with `{firstName}` where the name goes) and `greetingFallback`, `body` (its own paragraphs in place of the lead line), and `closing` (a line over the signature), beside the `subject`, `next`, `note`, and `signature` it already had. The greeting carries only a first name's first word, and only when it is shaped like a name.
2. Check the schedule endpoint daily: `atelic-check-forms` runs the canary against each form `CANARY_FORMS` names (`contact,schedule`), and fails when any fails. Add `"check:forms": "atelic-check-forms"` and run it from the canary workflow in place of `check:contact`, with `CANARY_FORMS` and, when the schedule form has its own inbox, `SCHEDULE_EXPECTED_TO`. `atelic-contact-canary` is unchanged.
3. Report at another level with `reportServerError`'s and `reportServerErrorLater`'s new `level`, and send a log of a site's own with `logServerEvent` or `logServerEventLater` from `@atelic-action/ui/monitoring/server`.

### What a Site Must Do

Nothing. A test that found the trap by its old label ("Company") or its old name finds it by "Leave this empty" or `leave-empty`. A test that counts the calls a form endpoint makes to Sentry's ingest, with a DSN set, sees one more: the log, whose envelope item is of type `log`. A `Leg` from `relay` now carries `ms`.

## 10.14.0

Nothing to do for a site; left out, the new props leave the closer exactly as it was, markup included (ATE-792).

1. `CTASection` takes `image`, a picture beside its words: `src` and `alt`, the file's own `width` and `height` so its frame holds its shape before it loads, and `href` with `newTab` to make the whole picture a link, named by its `alt`, for artwork with a button drawn into it. From 900px, where `FeatureDetail` splits, the words and the picture sit in two equal columns with its 64px gap, the picture centered against the words; below that they stack, the words first. The picture keeps its own proportions, never cropped, in the package's image frame, and loads lazily. `flip` sets it on the left, and `placeholder` holds its place with a shot brief until the file exists.
2. `CTASection` takes `align`, `"center"` or `"start"`: the eyebrow, title, lead, actions, and small print centered, or all set against one left edge. It defaults to `"center"` without a picture and `"start"` with one. Left aligned beside a picture and stacked, below 900px, the actions and the small print are centered in the column over the picture while the eyebrow, title, and lead stay left; side by side everything is left aligned, and left aligned with no picture it is left aligned at every width. To set a referral block with its graphic before the site's closer: `<CTASection site={site} title="Had a good experience?" primary={offer} footnote={terms} image={{ src, alt, width: 1920, height: 1372, href: offer.href, newTab: true }} surface="default" />`.
3. `ImageFrame` takes `width` and `height`, set on its image.

One look to know of: beside a picture, the title is sized to its column, as a `FeatureDetail` row's is, so it sets smaller than the full width closer after it.

## 10.13.0

A Stacked Table's Value Wraps Beside Its Label, Level With It (ATE-741).

No prop, token, or export changes, so this is a minor release. The one markup change is a plain box, `div.data-table-value`, added inside each figure cell to hold whatever the cell holds; the table judges nothing about what that is.

### What Every Site Sees

The stacked layout last changed in 10.9.2; these are the changes from 10.12.0, all on a phone, where a `DataTable` stacks each row.

1. A value of several words takes the room beside its label and wraps between its words there, every line starting past the label, where 10.9.2 dropped the whole value under its label. A value drops under its label only when its longest word cannot fit beside it, and a word wider than a whole line still breaks inside itself, inside the screen. A word set inside an element of the value (a link, a bold figure) breaks beside the label rather than drop under it, so that a box a site sets as a flex or grid box of its own, a link set as a chip, narrows to the line instead of running past the screen.
2. A cell of several parts reads as one run of words in one line: an icon and its figure, a figure and its unit, and whatever a site's own component draws, with the spaces between them kept as written. 10.12.0 laid each part out on its own, so a fixed gap stood in for the space between two parts and a long part could land on a line of its own.
3. An icon in a value sits in its line, centered on it and beside its words, where the base sheet draws every icon as a block. An icon alone, or a box a site sets with an icon first (a mark and its words), sits level with the label.
4. A label sits level with the first line of its value, where it was centered on the whole value, so beside a value of several lines it stays on the first.
5. A column label of one word wider than the whole row breaks inside the word rather than run past the screen, its lines as close as a label's own type sets them. A label that fits the row holds its words whole, as before.
6. A cell whose component draws nothing shows its label alone, with no blank line beside it and no dash; a cell that is empty should be given `null`, which draws the dash and is heard as the column's empty label.
7. On a wide screen and in print nothing moves: every table draws the same pixels as in 10.12.0.

### What a Site Must Do

Nothing, unless a site styles or tests a cell's direct children, and none of the practice's sites or packages do (checked 2026-12-05 against `main` of artifact, marketing, artifacts, template-marketing, template-application, and atelic-me).

A site that does: a rule written against a figure cell's own children (`.data-table td > *`, `td > svg`, `td > strong`) now meets the value box instead of the content, so it moves to `.data-table-value > *`. A test that finds a cell's words with `getByText` and expects the `td` gets the box, or the element inside it; reach the cell with `closest("td")`, or find it by its role. The first column's `th`, the row's name, has no box and is unchanged.

## 10.12.0

Nothing to do for a site; left out, the new props leave the wall as it was (ATE-792).

1. `ReviewWall` takes `rows`, to show a few rows at a time behind Load more. The first view is `rows` full rows at whatever width the wall is drawn (three across on a desktop, two on a tablet), and each press of the Load more button shows as many again until every review is out, when the button goes. A phone's first view is `phoneRows` cards, five by default, and each press shows as many more. `moreLabel` sets the button's words and `shownLabel` what a screen reader hears after a press. A press moves focus to the first card it showed, and a new filter or sort starts the result at its first view. Every card still ships in the prerendered HTML, and with JavaScript off the whole wall shows with no button. To page a reviews page: `<ReviewWall band items={reviews} rows={3} />`.

## 10.11.0

Nothing to do for a site; left out, each new prop leaves its section as it was (ATE-792).

1. `ReviewWall` takes `band`: given it, the wall draws its own section band, with the page's column inside it, the way the other sections do, on its `surface` (the page surface by default), and its `id` and `className` move to the band. A site that sets the wall inside its own section passes nothing and gets no second band.
2. `CTASection` takes `footnote`, a line of small print under the actions in the quiet gray, for the terms an offer is good for. Its `primary` already opened an outside address in a new tab with `rel="noopener"` when given `newTab`; two in a row, one on each surface, now have a story showing the pair.

## 10.10.0

What every site sees: a `FeatureDetail` with its heading above now starts its points level with the top of the photo beside them, where it used to center them against the photo (ATE-882). A band that should keep the old look passes `centered`. The layout with the heading beside the photo is unchanged.

## 10.9.3

Nothing to do for a site beyond the update (ATE-882). `marketingConfig` keeps the build's link crawler off any path that ends in a file extension. A page that linked a file in `public/` (a scan, a brochure) had that file prerendered as an HTML page, written over the real file in the build, and listed in the sitemap. `artifactConfig` already kept the crawler out of `/images/`. `atelic-clean-sitemap` drops any such file from the sitemap too, since the crawler lists every link it finds whether or not it prerenders it.

## 10.9.2

Nothing to do for a site (ATE-741). On a phone, where a `DataTable` stacks each row, a fact's label no longer breaks inside a word to make room for a long value beside it. The label holds one line, and a label of several words wraps only between them, only when the row is too narrow for it. A value too long to share the line drops under its label whole, and breaks inside a word only when it is wider than a line of its own, still inside the screen. A value that fits beside its label sits there as before.

## 10.9.1

Nothing to do for a site (ATE-741).

1. A quiet `StatRow` wraps to as many columns as hold its figures whole, each at least four and a half times the figure's size, where it used to keep every stat on one line however narrow. Four stats sit two to a line on a phone, and three wrap too when three across would break a six figure count. A figure, a label, and a comparison no longer break inside a word, and a stat that opens a line has no hairline before it. The loud row was already whole at a phone's width and is unchanged.
2. `check:wall` finds the monthly page at its new address. When the folder carries the reports route (`src/routes/reports.{-$month}.tsx`), it asks for `/reports` and for `/reports/<YYYY-MM>` for each month in `src/content/reports/`; a folder still carrying the old `report` route is asked for `/report` as before.

## 10.9.0

What every site sees: a `SplitSection` whose left column is a `SectionHeading` with an eyebrow, set straight in the column, now starts its right column level with the heading rather than the eyebrow from 920px up (the region page's intro band among them). Nothing else moves for a site that adds nothing (ATE-882).

1. A `FeatureGrid` card takes `icon`, a name from the package's icon set, drawn to the left of its title in the primary ink.
2. The icon set (`NavIcon`) adds `award`, `handshake`, and `mountain`, for a card or a menu's icon row alike.
3. On a dark or primary ground, `ExpandableText`'s Show more control draws its keyboard focus ring in the ground's own text color. It was drawn in the brand color, which vanished on the primary fill.

## 10.8.0

A Table With a Total, Ranked Rows, and Linked Headings, a Chart That Compares Two Years, and a Comparison on Its Own (ATE-741).

### What Every Site Sees

1. A `StatRow` stat's label now sits right under its figure and above its comparisons, where it used to close the stat. It holds one line: a label longer than its column ends in an ellipsis on a screen that can hover and shows its full words on hover (a plain text label is its own `title`, period included), and on paper, on a phone, and on a touch screen it wraps. Every stat's comparisons now start at one height across the row.
2. A `Hint` bubble stays inside any box above it that clips what runs past it sideways, such as a `DataTable` that scrolls, as well as inside the screen. It used to slide only to stay on screen, so a hint at the right edge of a scrolling table was cut off by the table's own box.

### New

1. `Delta` draws one comparison on its own, the line a `StatRow` draws under a figure: the earlier figure, the arrow, the change in its tone, and the basis. `bare` sets it for a table cell, with no space above it and in the cell's own type size.
2. `ColumnChart` takes `compare` in place of `groups`: two series over the same periods (`ColumnChartComparison`, its `points` each a `ColumnChartPoint`), drawn as a pair of touching bars a period, the earlier then the current, under the period's name. The legend names the two series unless the page gives its own, and the picture's name reads both figures a period. It draws the trailing six periods unless `last` says otherwise (0 draws them all). `comparisonGroups` is the same work as a function, returning the groups and the legend.
3. `DataTable` takes `total`, a row that sums the rest, drawn in the table's foot under a rule and a tint and never moved by a sort; on a phone it stacks as a row of its own.
4. `DataTable` takes `numbered`, which leads each row's name with its place in the order drawn, for a ranked list no reader sorts.
5. `DataTable` takes `evenColumns`, which gives every figure column one width and wraps a long heading by word. The name column's share is `--data-table-name-width` (22%) and a fit column's is `--data-table-fit-width` (8%).
6. `DataTable` takes `topAligned`, which sets every row's cells against their top edge, so a figure reads across from the first line of a name that runs to several. The root wears `is-top`.
7. A `DataTable` column takes `emphasis`, setting its cells heavier and a size up; `href`, linking its heading to where the measure is defined in a new tab a screen reader is told of (`newTabLabel`, "opens in a new tab"), ignored on a sortable column; and `title`, spelling out an abbreviated heading on hover.
8. Left out, every new prop leaves a component rendering as it did.

## 10.7.0

Nothing to do for a site; left out, the new prop leaves every `ExpandableText` as it was (ATE-882).

1. `ExpandableText` takes `paragraphs`: give it one child per paragraph and a count, and that many whole paragraphs show while the rest fold behind Show more, hidden and out of the tab order until opened. It defaults to 0, the three line clamp as before. `lines` and `inline` have no effect while it is set.
2. On a dark or primary ground (`data-ground="dark"` or `"primary"`, `.on-primary`, `.on-dark`), the Show more control reads in the ground's own text color. It was drawn in the brand color, which vanished on the primary fill.

## 10.6.1

Nothing to do for a site. The search on `ResourceBrowser`, and so on `FAQBrowser` and `BlogBrowser`, reads words, not a phrase (ATE-790): an item matches when every word typed is found somewhere in the text `searchText` gives for it, in any order and across its fields together, so a question holding one word and its answer the other is a match. One word matches exactly as it did. The search now ignores accents as well as case, so "creme" finds "crème". Spaces before, after, or between the words change nothing, and the search a page is handed back in `children`, `underSearch`, and `empty` is trimmed with each run of spaces made one.

## 10.6.0

A Blog With Pictures, Topics, and a Search, on the Page the FAQ Sits On.

### What Every Site Sees

1. A `PageHero`'s lead is no longer held to 56 characters. It runs the full width of the column, as its headline does, on every interior page, an FAQ page's opener included. There is no prop to keep the old measure; a site that wants one sets `max-width` on `.page-hero .lead` in its own sheet.
2. A `BlogIndex` post title in the `list` layout is a heading by role (a `div` with `role="heading"`) where it was an `h2` element. A screen reader hears the same heading at the same level, and the package's own look is unchanged; a site's bare `h2` rule no longer reaches it.
3. A `BlogPost` sits closer under the header: its top padding is `clamp(20px, 3vw, 36px)`, down from `clamp(32px, 6vw, 64px)`.
4. `FAQBrowser` now sits on `ResourceBrowser`, and its behavior is unchanged. Its search block and no match line keep every `faq-` class they had and also carry `resource-find`, `resource-search`, `resource-search-clear`, and `resource-empty`, the names the package's own rules now read; a site's rule on a `faq-` class still applies.

### New

1. `ResourceBrowser` is a page of things to look through with a search over them: the opener, a search field under it, and a body drawn from whatever matches. A page gives it the items, `searchText` (the words of an item a search reads), and a `children` function that draws the matches. `FAQBrowser` and the new `BlogBrowser` are both this page.
2. `BlogBrowser` is a blog's own page: the opener, a search over each post's title, subtitle, description, and topic, and the posts in one shape. With `topics` the posts are grouped under topic headings with a sticky row of the topics, a search hides the topics it leaves empty, and a post whose topic is not listed shows last under `otherLabel` ("Other").
3. `BlogIndex` takes `layout`: `list` (the default, as before), `rows` (one wide card a post), or `cards` (a grid of cards, each picture over its words). A post takes a `subtitle`, an `image`, a `topic`, and an `href`. With a `title` the section is a band of a few posts on another page. In `rows` and `cards`, `visibleRows` holds a long set behind a Show All button; the `list` layout always shows every post. `descriptions={false}` leaves the descriptions out, and `minutesLabel` sets the words after a reading time.
4. `relatedPosts(items, slug, count)` picks the posts to show under one post: the others on its topic first, then the rest, each in the order given.
5. `HighlightGrid` is a band of `HighlightCard`s under an optional heading, every card in one shape.
6. `HighlightCard` takes `layout="stacked"`: the picture across the top of the card at every width, the text under it.
7. `BlogPost` takes a `subtitle`, a lead `image`, and `readingMinutes` on its `doc`, `back={false}` to leave out the way back on a page with a breadcrumb trail, `showDescription`, and `updatedLabel` and `minutesLabel` for the two words that were fixed.
8. `ProseBlocks` takes a numbered list (`ol`) and a `table` (`head`, `rows`, `rowHeadings`, `caption`, and `highlightColumn` to lift one column out). A table's columns all take one width, and a table wider than its column scrolls sideways inside its own box, which takes a tab stop and a name only while it scrolls. A paragraph or a list takes `links`: each names a phrase in the words and where it leads, so a record carries no markup. `BlogPost` and `LegalPage` take `tableLabel`, the name of a table with no caption.
9. Left out, every new prop leaves a component rendering as it did.

## 10.5.0

A Page's Sticky Bar Can Lead Somewhere Other Than Its Header.

### New

1. `SiteShell` takes `pageStickyCTA`, the action of the phone's sticky bar alone, in the shape `site.cta` has. A page can now lead its bar with one action ("Book a Visit") while its header and its phone menu keep another, the page's `pageCTA` or the site's own.
2. The bar's link takes the base path as the header's does, opens in a new tab when the action is `external`, and reads its words and timing from the action's own `stickyLabel` and `stickyFromTop`. The call button beside it is unchanged.
3. Left out, the bar wears the header's action exactly as before.

## 10.4.0

A Gallery Can Lay a Row of Small Square Tiles, and a Section's Lead Runs Its Full Width.

### What Every Site Sees

1. A `SectionHeading`'s lead is no longer held to 60 characters. It runs the full width of the column the heading sits in, as its title already did, so a lead over a full width row of cards, a `CalloutPanel`, or a table no longer stops short of the block under it. On a 1280 pixel screen with the default width a line holds about 90 characters. There is no prop to keep the old measure; a site that wants one sets `max-width` on `.section-head-lead` in its own sheet.
2. A centered heading's lead now centers on its column. Held to 60 characters, its box sat at the start edge with its words centered inside it, about 50 pixels left of the title's middle at 1280.

### New

1. `Gallery` takes `size="sm"`, for photos that arrive small, such as a feed serving every photo at 200 pixels square. The tiles are square, two to a row on a phone, four from 620 pixels wide, and six from 960, and no tile is ever drawn wider than 200 pixels at any width: a row with room to spare leaves it at the end. The gap is tighter, the corners take `--radius-sm`, and the caption is a step smaller. `columns` is ignored at this size.
2. The heading, `surface`, placeholder tiles, and `footnote` work the same at either size.
3. Left out, `size` is `md`, and a gallery renders exactly as before.

## 10.3.0

A Review Card Can Show Every Quote Whole, and the README Points at the Code.

### New

1. `ReviewCarousel` takes `quoteLines={0}`, which sets no cap on a quote (a negative number reads as `0`): every quote shows whole and nothing in the card scrolls, so a page with one long review shows all of it at any text size, the card as tall as its longest quote. Any number still caps the quote as before, 6 when left out.

### For a Reader of the Package

1. The README's Component Index gives each export its names, its entry, one sentence on what it is for, and its docs page. Every prop, default, and behavior it used to restate is on the component's own doc comments and its page in the Storybook.
2. The release notes that sat in the README as Moving to sections are this file, which holds every release from 8.0.0 on and what the README dated before it.
3. Nothing else changes for a site.

## 10.2.0

A Nav Group's Label Can Link to Its Own Page.

### New

1. A nav group in `site.nav` takes `labelLinks: true`, which makes the group's label a link to its own page (`to`). The chevron beside the label becomes the panel's own button. Left out, a group works exactly as before: its label opens the panel, and its page is reached from inside the panel.
2. `site.header.groupToggleLabel` names that chevron for a screen reader, with `{label}` standing for the group's label. It defaults to "Show {label} menu". `SiteHeader` and `SiteMenu` take the same words as `groupToggleLabel` when used on their own.

### What a Visitor Sees

1. On a desktop, the label and its chevron read as one entry. A mouse over either still opens the panel. A click or a tap on the label goes to the group's page, and a click or a tap on the chevron opens the panel and keeps it open until a second click.
2. From the keyboard, Tab reaches the label and then the chevron. Neither opens the panel on focus. Enter on the label goes to the page; Enter, Space, or the down arrow on the chevron opens the panel, the down arrow stepping into it, and Escape closes it.
3. On the group's own page the label is marked as the current page. On a page inside the group it is marked as the group holding it, as before.
4. In the phone menu, the group's row is split the same way: the label goes to the group's page and closes the menu, and the chevron opens and closes the group's links.

### Room on the Bar

Each linked group is a few pixels wider than a group left alone, since the chevron is a full finger's width and height. A bar already close to full at 1280 pixels wide, such as five groups, a number, and a long call to action, can run past the page's edge; check the header at that width after turning the option on.

### Fixed in the Same Release

1. Escape closes an open panel and leaves focus on the control that had it, the label or the chevron; it moves focus back to the group's control only from inside the closing panel.
2. A site's `groupToggleLabel` with no `{label}` in it gives way to the default, so no two chevrons share a name.
3. On the light phone sheet, an open linked group's label takes the open color an unlinked one does.


## 10.1.0

Nothing breaks, and a site that changes nothing sees nothing change. A relay destination takes `retry` (true when left out): with `retry: false` the relay makes one try and reports a destination that was down on it, while the other destinations still get their second try. It is for a destination whose own client already retries ([The Form Relay](README.md#the-form-relay)). Its `send` must still be safe to call twice, since a visitor who presses the button again after a failure can send the same submission again, under the same id. A site on an older version ignores the setting and still retries, so a site that uses it needs `^10.1.0`.

## 10.0.0

Marquee Stands Still Under a Pointer and Focus, Always.

### What Changed for Sites

1. The `pauseOnHover` prop on `Marquee` is gone. Standing still under a resting pointer and under the keyboard's focus is the accessibility floor, so it is no longer a setting. Every marquee, with its toggle or as its own control (`pauseControl={false}`), now stands still while a pointer rests on it on a device that hovers, and while the keyboard's focus is on the row or on anything inside it. No site passes the prop today; a site that did gets a type error and removes it.
2. The `pause-on-hover` class is gone from the row. A site rule that selected it selects `.marquee` instead.
3. A `LogoMarquee` row now stands still under a resting pointer and under the keyboard's focus, like every other marquee, where it used to keep moving. Its toggle and its look are unchanged.
4. Focus a pointer leaves behind no longer holds a marquee that has its toggle: only the keyboard's focus does, as it already was for a row that is its own control.

### Fixes

1. `breadcrumbListJSONLD` now refuses an origin with no scheme, such as `example.com`, with an Error that names the function and says the origin must be the site's full URL with its scheme. It used to throw the URL parser's own message.
2. Below 480 pixels wide, a `ReviewCarousel` rating with a lead and no stars or caption now sets the score and the lead centered on each other, where their middles sat a few pixels apart.

### New

1. `SiteShell` takes `pageLogo`, in the shape of `site.logo`, which puts a page's own logo in the header and in the light phone menu's lockup, while the footer keeps the site's.
2. `SiteShell` takes `pageCTA`, in the shape of `site.cta`, which puts a page's own call to action in the header, the open phone menu, and the phone's sticky bar, while the contact dock keeps its own items.


## 9.13.0

Breadcrumbs, the Wide Card, a Heading Above the Points, Closing Links, and a Marquee With No Button.

No prop or export is removed or renamed. Each piece documents its own behavior in its doc comments and its Storybook page.

### What Every Site Sees

Three changes reach every site that uses these pieces, with nothing set.

1. The column heading in `LinkColumns` is no longer an `h3` element. It is a `div` with `role="heading"` and `aria-level="3"`, following Component Rules 21. A screen reader hears the same level 3 heading, and a test that finds it by role still finds it. A site's bare `h3` rule no longer reaches it, and a selector or a test that finds it by its tag finds nothing, so style or find it as `.lc-head` or by its role. It also sets a little larger, with a little more room under its words, and a heading with an `href` is now the link in the primary color, underlined under the pointer, where it read in the ink until hovered. A sweep of the template, atelic.me, the client site, and the artifact package found nothing that styles or finds it by its tag.
2. Below 940 pixels wide, `ReviewCarousel` sets the rating as one compact row over a full width card: the eyebrow across the top, the score on the left, the stars and the caption beside it over the lead, and the stats under them, with the card straight after. On a narrow phone the lead under a rating takes the whole width. At 940 and above nothing moves.
3. Each title in `CalloutPanel` sits on the bottom of its row, so a one line title beside a two line one touches the line beneath it too. The subtitles still start on one line.

One smaller markup note: the `FeatureDetail` title now carries the class `feature-detail-title`, with no change to its look.

### New

1. `Breadcrumbs` in `@atelic-action/ui/sections`: the trail under the header, each step before the last a link through the base path and the last the current page. Its props are `items`, `ariaLabel`, and `className`.
2. `breadcrumbListJSONLD(items, origin)` in the same entry, with the types `BreadcrumbItem`, `BreadcrumbListData`, and `BreadcrumbListElement`: the schema.org `BreadcrumbList` built from the same items, in the shape the marketing template already writes for its region page.
3. `HighlightCard` takes `layout` (`compact` or `wide`), `badge`, and `links`, with the new type `HighlightCardLink`. A wide card, or one holding links, is never one link; its title is the link instead.
4. `FeatureDetail` takes `heading` (`beside` or `above`).
5. `LinkColumns` takes `rules`, `minColumnWidth`, and `newTabLabel`; a column takes `more`, with the new type `LinkColumnMore`; and `strong` is now on the `LinkColumnLink` type.
6. `Marquee` takes `pauseControl`, `pressLabel`, `resumeLabel`, and `pausedLabel`. With `pauseControl` off, the row itself is the pause control.


## 9.12.0

Nothing breaks. What a site would notice:

1. **A heading's size stops at the width of its column** (`--heading-fit`, `calc(100cqi / 11)`), so an ordinary long word, up to sixteen letters in heavy capitals, fits a line whole and is never broken inside itself; before, a word wider than its column (a heading in the narrow side of a two three `SplitSection`) was broken across two lines by the long word rule. Every heading size the sheets set is now the smaller of its own clamp and this, measured against the nearest heading container: `SectionHeading` is an inline size container (and takes the width it is given), as are a hero's copy, the page hero's measure, and a feature row's copy. A heading in a wide column keeps its size; in the 430px heading column of a two three split at 1280 a section heading sets at about 39px where it set at 54px, and on a 320px phone at about 26px where it set at 32px. A truly unbreakable run (a long URL) still breaks rather than scrolling the page. A theme whose heading face is wider than the practice's sets a larger divisor, one that is narrower or never in capitals a smaller one; a site's own unlayered heading size rule still wins over the package's, so a site that sets one adds the `min()` itself.
2. **`ScrollFade`** in `primitives` holds text in a box of fixed greatest height (`lines`, default 6, or `maxHeight`) whose content scrolls inside it with no scrollbar, faded at each edge that has more beyond it; while it scrolls it is a named region and a tab stop (`ariaLabel`), and a new `resetKey` opens it at its top.
3. **`ReviewCarousel`'s card never moves.** A long quote scrolls inside a box `quoteLines` tall (`ScrollFade`) where it used to open behind Show more, so `moreLabel` and `lessLabel` are deprecated and ignored, and go in the next major; `quoteLabel` names the scrolling quote (default "Review text"). The quote is always at the top of the card, no longer centered, and the review's stars moved from above the quote to the bottom block with the name and the detail line, which sit in one place for every review, a review with no stars or no detail keeping their room. The card is as tall as its longest review's parts, so a carousel of short quotes holds no empty box. A review's `sourceURL` now makes the reviewer's name the link, with a trailing arrow, described by `sourceLabel`, in place of the separate link under the detail line; a site test that found that link by its old name finds it by the reviewer's name. Each quote now sits inside the scrolling box, one element below the sized `blockquote.rvc-quote`, and `.rvc-source` is gone (the name link is `a.rvc-name`).

4. **Every quote in `ReviewCarousel` sets at one type size.** The card used to set a longer quote smaller; a long quote scrolls now, so the steps are gone.
5. **`ReviewCarousel` shows ten reviews at most** (`limit`, 1 to 10, default 10): each review is one dot in a row that does not wrap, so a site that handed it more now sees the first ten.
6. **`ReviewCarousel` moves to the next review by itself**, every 5 seconds unless `autoAdvance` says another number, and never with `autoAdvance={false}`. It waits while a pointer, a finger, or the keyboard's focus is on the card and while the page is hidden, and never starts for a reader who asks for less motion. A site that wants the card still sets `autoAdvance={false}`.
7. **`StarRow` draws the rating as given.** It shows five stars, faint ones behind and filled ones cut off at the rating, so a 4.8 fills four stars and eight tenths of the fifth where it used to round to the nearest half and draw five. A whole rating fills whole stars, and now shows the stars it did not earn faintly beside them.

## 9.11.0

Nothing to do for a site. The footer with the hours in the brand column (`footer.hoursPlacement: "brand"`, the default) now sets its four link columns two by two beside the brand column at the widths where four across do not fit beside it, where the brand column used to take a row of its own and leave the right half of that row empty. Which widths depends on the brand block and the labels: for the stories' bakery with `--footer-brand-width: 2` it is every width from 760 to 1400, and at 1024 that footer is 656px tall where it was 718. The brand column stays at its own width on the left, 32px from the columns, and the columns sit 40px apart between the rows and 32px apart between the two. The brand still takes a row of its own when even two by two beside it does not fit, a footer with three link columns keeps the brand above them as before, and below 760 the phone footer is unchanged. Before the client measures (the prerender, a page with no script) the sheet chooses as it did in 9.10.0, so the switch to two by two beside the brand happens once the page's script runs, at the widths where it applies; a site whose four columns fit beside the brand sees nothing move. The choice is named on the footer grid as `data-footer-layout` (`beside`, `beside-two`, or `stacked`). The footer with the hours as a column of their own (`"column"`) keeps the brand on a row of its own below 1100, since the hours and four link columns are five cells, which two by two beside the brand would leave one alone; the footer with no hours already sets the brand and its columns on one row from 760, so neither changes.

## 9.10.0

Nothing breaks. What a site would notice:

1. **`ReviewCarousel` caps every quote** at `quoteLines` (6) behind Show more, through `ExpandableText`, which needed no change: a quote is prose, the piece's own content. One long review no longer makes the card tall, the card holds one height from review to review, an opened quote may grow it, and stepping to another review closes it again. `moreLabel` and `lessLabel` name the control. Every word stays in the page. A quote's words now sit inside the clamp, one element below the sized `blockquote.rvc-quote`.
2. **`FAQList`** in `sections` is a short list of questions with no numbers, each row folding open with a link button that copies the question's address beside the chevron. It is `FAQBrowser`'s own row, now in `FAQList.tsx` and drawn by both, so there is one question row; `ExpandList` keeps its numbered rows for steps. A link to `#<id>` opens that question and scrolls it into view, on arrival or when followed. The row's control names, which `FAQBrowser` hard coded, are props on `FAQList` with the same words as defaults. Set straight after a `SectionHeading`, it sits the block gap under it, as a `GridLayout` does.
3. **The footer's Social column draws `yelp`** (9.10.0) beside `facebook`, `instagram`, `youtube`, and `linkedin`, which it already drew: a social link's `icon` takes the new name. `lucide-react` ships no brand marks, so Yelp's own mark is carried in the package as the other marks are, a single color path in `currentColor` on the same 24 box and size.

## 9.9.0

Nothing to do for a site; four fits found composing the 9.8.0 pieces into a page with no styling of its own:

1. **A `GridLayout` or an `ExpandList` set straight after a `SectionHeading`** sits the block gap (`--block-gap`) under it, as `FeatureGrid` and the other sections set their grids. The rule is in `primitives.css` beside the heading's own and names those two pieces only, so a paragraph after a heading, and every section that sets its own gap, keep the space they had.
2. **`Hero` takes `placeholder`**, the shot brief its split layout's photo side shows edge to edge as a labeled block while there is no `image` (Component Rules 10). The overlay layout keeps its token gradient and draws no brief.
3. **`ReviewCarousel` with one review, or none,** draws no dots and no arrows, where it used to grey them out.
4. **The split hero's actions** were already a wrapping flex row; they sit side by side whenever the copy column holds them, and a story now proves it. The column's width is the copy's: at 1280 on the practice's theme the copy starts at the page wrap's edge, 176px in, so two large actions wider together than about 360px wrap. A design that wants the copy wider sets `--hero-split-pad`.

## 9.8.0

Nothing breaks, and a site that changes nothing sees one thing move: a `LogoMarquee` whose row is narrower than the band now repeats it until the loop shows no gap, where it used to leave one. New, from the pieces a region page is set in:

1. **`Marquee`** in `@atelic-action/ui/sections`: one row of anything, each child an item, scrolling at `speed` pixels a second (default 60) with `dividers`, `pauseOnHover`, `ariaLabel`, and `pauseLabel`. The length of a loop is measured from the row's width in an effect, so a long row moves at the same pace as a short one; the server draws the row and one copy standing still, and the first measure starts the loop. Under reduced motion it stands still and scrolls sideways inside its band.
2. **`LogoMarquee` is a use of `Marquee`**: the same export, props, and look, at a pace of 32 pixels a second whatever the row's length (it used to be one row's width every 32 seconds, so a row wider than 1024px is a little slower now and a narrower one faster). Its markup changed under the same classes: the band wears `.marquee-band` beside `.creds`, each copy of the row is a list (`ul.marquee-group`) of `li.marquee-item`, and the copies slide on their own (`@keyframes marquee-scroll`, each by its own width) instead of `.marquee-track` sliding by half (`@keyframes scroll-x`, gone). A site rule that set the old track's `animation` sets `.marquee-group`'s instead.
3. **`ProofFact`** in `sections`: `ProofStrip`'s item, exported, so a scrolling proof row is `<Marquee>{facts.map((fact) => <ProofFact {...fact} />)}</Marquee>`. A strip's `li` now wears `.proof-fact`, which carries the rule `.proof-strip-list li` used to; the value and label keep `.proof-strip-value` and `.proof-strip-label`.
4. **`GridLayout`** and **`HighlightCard`** in `primitives`: one aligned grid of anything, with Show All past `visibleRows` decided from the column counts, and the card of an eyebrow, a title, body, detail, and meta, with a 112 pixel square picture or none ([Primitives](README.md#primitives)).
5. **`FeatureDetail`'s `link`** sets a link last in the copy column, so it sits under the words whether the row is flipped or not.
6. **`LinkRow`** in `sections`: `LinkColumns`' row, exported, its label with a figure at the end, a link or plain words, bold in the primary's words with `strong`. A ruled grid of places is a `GridLayout` with `rules` and `visibleRows` holding `LinkRow`s. Its 7px above and below now come from the column (`.link-columns .lc-link`), so a row in a grid takes the grid's spacing; inside `LinkColumns` nothing moves.
7. **`SplitSection`'s `ratio="two-three"`** sets a heading beside the paragraphs it opens, two parts to three, stacking below 920px as `even` does.
8. **`--hero-split-photo-min`** (230px) is the split hero's photo height stacked on a phone, for a design that wants it taller there. The photo's `position` was already its focal point at every width.

Their styles are in `sections.css` and `primitives.css`, which every site already imports.

## 9.7.0

Nothing breaks, and nothing a site writes needs to change; each site's own follow ups are on ATE-847. What a site would notice:

1. **The forms send `submissionID`**, the browser's id for the fill, kept across a resubmit of the same words, and the endpoints use it as the submission's id when it is a well formed UUID ([The Form Relay](README.md#the-form-relay)). A resubmit after a timeout now sends one email. `submissionID` joins `RESERVED_KEYS`, so a site field under that key now stops the function at load. A destination's `submission.id` keeps its meaning (one id for one inquiry), now held across a resubmit. Resend's key is written `<host>/<id>`, and behind a guard `<host>/<id>/checked` or `/unchecked`; `ResendOptions` takes new optional `keyNamespace` and `keySuffix`, and the endpoints' copy `keyNamespace`. A guard's context keeps `id` as the submission's id and adds an optional `requestID`, an id of the request alone, which the endpoints always hand over and `turnstileGuard` sends Cloudflare as its idempotency key, falling back to `id` when a caller written before 9.7.0 leaves it out; a site's own guard that keyed a check on `id` should key it on `requestID`.
2. **A 502 waits on its report.** When no destination took a submission, the relay sends its reports before it resolves, two seconds at most, inside the endpoints' stated worst case.
3. **`ContactInfoCard`** labels its single phone row with `site.phone.menuLabel` when the card is given no `phoneLabel`, the same words the phone menu sets, so a site states them once. A site with a `menuLabel` set and no `phoneLabel` on the card sees the card's "Call" become its own words. `SiteConfig.phone` is typed `Phone & { menuLabel?: string }`.
4. **`StickyCTABar`'s `onSpaceChange`** is told a value only when it differs from the last one told, whichever listener is current: a swap tells nothing, so a listener made anew each render (storing a number or an object) keeps the height, where the swap cap left an object storing one at 0. A listener taken away, and the last one when the bar goes, still hears 0.
5. **The footer with the hours in the brand column** sets its link columns four across or two by two only, decided on the client against the box's and the widest column's real widths and named on the box (`data-link-columns`); on a site whose labels fit the floor nothing moves, and a label longer than the floor moves the columns to two by two (or to a row of their own, four across) where they used to leave a fourth column alone. With no link column the empty box is gone.
6. **`staticNotFoundRouting`** also returns `defaultPendingMs: Infinity`, so a slow navigation keeps the page on screen. That silences a route's own `pendingComponent` as well: a route that wants its own pending view sets `pendingMs` on itself, which wins for that route. No site has one today.
7. **A 502 may say `renew: true`**, when every destination definitely refused (a Resend 4xx), and both forms then make a new `submissionID` for the next try; on a 502 whose outcome is not certain (a timeout, a 5xx, a 429) they keep it, so a retry dedupes. Focus moves to a form's thanks, or the schedule form's done screen, in the same commit that draws it.
8. **The server reporter and its scrub**: a plain object thrown at the top is scrubbed, a throwing getter drops only its field, a slash written date survives the scrub, and a seven digit local number written with a hyphen or a space (`555-0142`, `555 0142`) is scrubbed, while seven digits run together (`5550142`) or with a dot, read as a decimal (`555.0142`, `250.1234 s`), and a space separated pair whose four digits are a year (`350 2026`, so `555 1999` too) are kept, while any other space separated pair, two ports (`443 8080`) included, is scrubbed ([Error Reporting](README.md#error-reporting)). A run of digit groups opening on a 0 is still scrubbed, a street number written that way included, since a leaked number is worse than a scrubbed address.

## 9.6.0

What changes on a site that changes nothing: a gated marketing site no longer shows the "Confidential preview" pill with the reader's email. `SiteShell` now draws the watermark only when the config sets `gate.watermark: true`, a new key beside the login copy in `gate`; set it to keep the pill as it was ([The Screen and the Watermark](README.md#the-screen-and-the-watermark)). Nothing changes for a document: `ArtifactShell` draws the watermark always, and `GATE_WATERMARK_MODE` still picks pill or tiled wherever it is drawn. On a phone, a page holding `ScheduleRequestForm` now keeps its contact dock and sticky call bar off on the request received screen as well, where 9.5.0 brought the dock's launcher back once the form's bar was gone ([Schedule Requests](README.md#schedule-requests)). Both changes are in the package's own source and `sections.css`, so a site needs no change beyond the update.

## 9.5.0

Nothing breaks. New: `StepForm` and `ScheduleRequestForm` in `@atelic-action/ui/sections`, `ChoiceCards` in `primitives`, `MonthCalendar` in `components`, `RequestEmail` in `email`, and two built entries, `@atelic-action/ui/forms/schedule` (the endpoint, `createScheduleRequest`) and `@atelic-action/ui/forms/calendar` ([Schedule Requests](README.md#schedule-requests)). A `Source` answer may now be written `{ label, detail }` to ask for a typed detail; a list of words reads exactly as before, and `ContactForm` draws no detail field, so a site that changes nothing sees nothing change. The contact endpoint's guard, canary, and receipt now share their code with the schedule endpoint, with the same answers and reports. Their styles are in `sections.css`, `primitives.css`, and `components.css`, already imported by every site. A page that mounts the schedule form needs no change to hide its contact dock and sticky call bar on a phone: the form's sheet does it.

## 9.4.1

Nothing to do for a site. Inside `SiteShell`, a link to the page being read no longer loads it again: the click is cancelled and the window scrolls to the top, so a visitor partway through a vendor's tool in an `EmbeddedScriptFrame`, or a form, loses nothing when they tap the header's call to action, a panel's card, the phone menu's action, a footer link, or a contact dock item that points at the page they are on. The link looks the same, and the menu, the panel, and the dock still close on the tap. A link with a hash, another query, a modifier key, or a new tab goes where it points, as before. The query is compared with an ad's tracking parameters set aside (any `utm_` parameter, `gclid`, `fbclid`, `msclkid`, and their kin) and in any order, so a visitor who landed from an ad stays on the page, while a link to `?page=2` still goes there. Followed from the keyboard, the link also moves focus to the page's `main`, so the next Tab starts at the top; a pointer click leaves focus where it was.

## 9.4.0

Nothing breaks. `EmbeddedScriptFrame` is new in `@atelic-action/ui/sections`, for a page whose whole purpose is a vendor's tool that arrives as a script mounting its own iframe (a roof estimator, a booking widget): pass the script's `src`, the `mountId` it looks for, the region's `title`, and a `fallback` line pointing to another way through, such as the phone. Use one frame per page for a `src`, since the vendor mounts into one id, and keep `src` and `mountId` fixed for the frame's life. Do not also put the vendor's tag in the site's own head: the vendor could then mount before hydration, and React would find children in a mount it drew empty. It loads the script when the page opens, deliberately, rather than behind a click as `MapEmbed` does, and covers the tool's space with one loader, the new `Spinner` primitive on an opaque cover in the band's color, until the tool is ready. A vendor whose iframe loads well before its tool is drawn, and says so by posting a message, takes `readyMessage: { origin, type }`, and the cover lifts only on that message from the mount's iframe. A vendor that also draws its own loader over the host page takes `hostChrome`, a selector for that loader, which the frame keeps hidden for the life of the page, so a frame that leaves mid load never uncovers it; aim it at a loader or an overlay, never at any part of the tool. The spinner, at its large size, and the fallback line sit centered in the held space, the first `minHeight` of the frame, and stay there when the vendor's iframe grows the frame under the cover. A visitor with no script sees the fallback line and no spinner, and while the cover is up the mount is `inert`, so focus cannot enter a tool nobody can see. The vendor's script runs once per page load, so link to that page with a full page load rather than a client side navigation, or a return visit in the same session shows the fallback. Its rules are in `sections.css` and the spinner's in `primitives.css`, both already imported by every site.

## 9.2.0

Nothing breaks. Three pieces a site turns on or off ([The Form Relay](README.md#the-form-relay)): a spam check (`guard: turnstileGuard()` in the function with `TURNSTILE_SECRET_KEY` set, and `guard={{ siteKey }}` on `ContactForm`, each named only when the site's key is set), a receipt to the visitor (`receipt`, which requires the guard, sends from a no-reply address with no reply address, and holds only the site's own words unless `copy` is set; the sending domain is the one `from` already uses, so no new domain is verified), and the Source Selector (one `Source`, handed to `ContactForm`'s `source` and to `sourceField`). A success now answers `{ ok: true, receipt }`; a relay or a test that compared the answer to `{ ok: true }` exactly reads `receipt` too. `Submission` says whether a check vouched for it (`checked`). `onError` is handed `{ blocked }` as a second argument. The field rules moved from `sections.css` to `fields.css`, which `sections.css` imports, so a site that loads `sections.css` sees no change. On the form, a 403 from the guard and any 429 show `blockedMessage`; set a Vercel firewall rate limit on the endpoint, and keep Cloudflare's test keys to a local run: no deployed environment carries them, a preview included ([The Form Relay](README.md#the-form-relay)).

## 9.1.0

Nothing breaks. `api/contact.ts` becomes a call to `createContact` from `@atelic-action/ui/forms/contact` ([The Form Relay](README.md#the-form-relay)): delete the function's body, its honeypot copy, and its tests of delivery, keep the sender's name as `from`, list the form's fields when it draws more than the plain four, and state the function's limit in `vercel.json`. The office's email takes the one layout (the name, a table of the fields, the message), and a field over its limit is refused by name. `ContactForm` gains `onError` and `inlineError`.

## 9.0.0

Hours print two ways and no others: "8:00 am to 5:00 pm", the default, or "08:00 to 17:00" with `clock: "24h"`. That is a change on every site that sets no clock: the footer's "8a to 5p" and the hours table's "8:00a to 5:00p" both read "8:00 am to 5:00 pm". `meridiem` (with its `Meridiem` type), `footer.hoursShort`, `HoursTable`'s `meridiem` prop, and the `short` and `meridiem` options of `formatClock` and `formatHoursRange` are gone, so a config or a call that sets one no longer compiles: delete the line, since what it asked for is now the default or no longer exists. A site on `clock: "24h"` changes nothing. The longer ranges make the footer's hours wider, so look at the footer at 1280 and 390 wide after the move, the hours column placement above all.

## 8.8.0

The footer's hours move into the brand column by default, under the address, the phone, and the email, where `footer.hoursPlacement: "brand"` put them since 8.3.0. A site that passed no placement now gets them there; a site that set `"brand"` can delete the line; a site that wants the old column sets `footer.hoursPlacement: "column"`. The hours stay optional: a site with none in its config, or with `footer.showHours: false`, draws none. A placement the footer does not know now takes the default, the brand column.

## 8.7.1

Nothing to do for a site; two fixes, no API change (ATE-843).

- **An artifact build carries the release and the environment into its error reports.** `artifactConfig` now defines `import.meta.env.VITE_RELEASE` from the commit and `import.meta.env.VITE_ENVIRONMENT` from `VERCEL_ENV` or the build's mode, and runs the optional Sentry source map upload, exactly as `marketingConfig` does, so a document's `startErrorReporting` files its errors under both. The two configurations share one module for it, and `@atelic-action/ui/vite` exports what it did.
- **The chrome's refs survive a React 18 host.** `Footer` and `ClosingBar` forward their `ref` rather than reading it as a prop, which React 18 strips, so `SiteShell`'s contact dock still finds the footer, or the closing bar standing in for it, on a host such as the Claude Design canvas. React 19 behaves as before.

## 8.7.0

No API breaks, and nothing moves on a site that does not import the new sheet. One addition: `@atelic-action/ui/styles/theme.css`, the practice's own palette, type, shape, and layout, the one theme the package ships (see [Theme](README.md#theme)). It is the block Storybook's theme held, moved into the package in its own layer, `atelic-ui-theme`, so a site's unlayered rule still wins over it.

A site that wears the practice's look (the practice's site, the artifact documents) adopts it by importing the sheet where its `theme.css` comes in the [CSS Import Order](README.md#css-import-order) and deleting every token its own `theme.css` restates at the practice's value, keeping only the ones it changes; the fonts and the page ground stay in the site. A client site with its own brand changes nothing.

## 8.6.0

No API breaks. Two additions: `ContactSection`, and `AddressSearch`'s `onPick` may return `false` to decline a pick, the field then going back to what was typed without searching again until the visitor types (`ContactForm` does so when the visitor has edited an address field by hand while a pick was on its way); a handler that returns nothing (`onPick={setAddress}`) fits as before. The rest fixes 8.5.0's new pieces.

- **`ContactSection`** draws a contact page's body: the form in a card, with an optional heading (`headingLevel`, 2 by default) and lead, beside a side column of whatever the site stacks there (`side`, an `aside` landmark when given `sideLabel`). The two stand side by side while both columns' bases and the gap fit, and stack, the card first, below that, about 900px on a site's default gutter. The ratio, the bases, the gaps, and the card's padding are tokens (below), and the card sets `--expandable-ground` to its own ground, so an inline consent's Show more fades over it. A site that built this layout by hand deletes its rules.

- **An inline `ExpandableText` never moves the page.** Its control is out of the flow from the first paint, over the end of the last line: unseen and unreachable until the text is measured (before paint, in a layout effect), shown with its ellipsis once the text is measured as cut, and not drawn when the text fits, where what `more` holds shows at once since nothing is hidden. In 8.5.0 it sat over a line that ended whole when the text fit.
- **A pick that moves focus first** (a touch screen, a screen reader) lands: a press on a suggestion holds from its `pointerdown` to its click, through the `pointerup`, `pointerleave`, and blur a touch sends first, so the blur keeps the suggestions and the provider's session. A press the browser cancels, one no click follows, or one whose suggestions are replaced ends, and leaving the field then cleans up as usual.
- **A configured phone with no digit** (`e164: ""`) draws no call: no `tel:` link, no call button in `LocationSection`, and none on `StickyCTABar`.

## 8.5.0

No API breaks, and nothing moves on a site that changes nothing: every addition is an optional prop, an export, or a token whose default is the look it had. `@radix-ui/react-popover` and `@radix-ui/react-checkbox` move from optional peers to dependencies, as `@radix-ui/react-tabs` is, so a marketing site installs nothing for `MultiSelect`; an app that already had them keeps one copy where the ranges meet.

**The contact form's opt in fields.** `ContactForm` takes `splitName`, `phone` (`"optional"` or `"required"`), `address` (`required`, a `provider` and its `attribution` for the search, `states` for a state select, `defaultState`), `services` (a `MultiSelect` in place of the topic select), `consent` (its wording, its `links`, its `lines`), `labels`, `placeholders`, `errorText`, `errorSummary` (a count of the fields to fix over the form), `thanks` (a heading, a lead, the read back, the next steps, and Send another message, replacing the form once sent), and `validatePhone`. `topics` is optional now; with none and no `services`, no select is drawn. The body keeps `name`, `email`, `topic`, `message`, and `company` whatever is drawn, so a relay that reads only those works unchanged: with the split name `name` is the two joined, with services `topic` is the chosen ones joined by commas. Each opt in field adds its own keys (`firstName`, `lastName`, `phone`, `address`, `services`, `consent`), which a relay has to read to pass them on.

**Phone and email links.** Every phone number and email address the package draws is a `PhoneLink` or an `EmailLink`, with the same markup and the same `href` as before, loose values included, so nothing moves on a site: the browser is never stricter than it was. Only a number with no digit, or an empty address, shows as words, with a warning in development. Strictness lives in the build: `atelic-check-base-path` checks the site config's contacts (`contactProblems`) against Google's numbering plan (`libphonenumber-js`, a new dependency that runs in the command only and never ships in a page), and a failure stops the build and names the field. It judges only what it is sure is a contact: a phone is an object holding `e164` and `display`, or a `Locations` entry's `phoneE164` and `phoneDisplay`, anywhere in the config, and its number must be valid in E.164 for its country with a display that reads as it; an address is a string at a known address path (`email`, `gate.contactEmail`, `analytics.identify.email`), never a string judged by its key's name, so a label reading "Email" is left alone; a `tel:` href must reduce to a valid number once RFC 3966's visual separators and parameters are set aside, and a `mailto:` href must write to an address. A site that passes numbers as props outside its config (a contact card's `phones`) checks them in its own test with `contactProblems` from `@atelic-action/ui/scripts/contacts`. The contact form's phone check is now the links' (`toE164`): a number typed with a + and its country code is accepted too.

**Google's address suggestions.** `googlePlacesProvider` is new in the primitives, and `ContactForm`'s `address` takes `googlePlacesKey` (and `googlePlacesOptions`): with a key, the address search offers Google's addresses under the "Google Maps" credit, a site's own `provider` and `attribution` still winning; with neither, the four fields stand alone. Nothing of Google's loads until the field is focused. It has not yet been run against Google's live API.

**The field label's tokens.** `.field label` reads `--field-label-font`, `--field-label-size`, `--field-label-weight`, `--field-label-case`, `--field-label-tracking`, and `--field-label-color`, as do the pickers' labels, and every field's border reads `--field-border`; a theme restyles every label in one place. A quiet note beside a label (`(optional)`) is `.field-hint`, in the body face. The errors read `--field-error`, `--field-error-border`, and `--field-error-bg`, each unset reading what it always did, so a theme sets its errors in the tone palette's bad (`--tone-bad`, `--tone-bad-bg`) without a rule of its own.

**Also new:** `InfoRows` in the sections, `ContactInfoCard`'s `layout="stacked"`, `PageHero`'s `surface="primary"` and `eyebrowRule`, a thanks with `lead: false` drawing no lead, `ExpandableText`'s `inline` (and the consent's `inline`), the error type, footnote, and hours tokens in the table below, and `.field.invalid` reaches a `select`. The pickers name their label's words and its hint apart (`aria-labelledby`), so their names keep the space between them where a page's HTML has lost it.

**One change on a site that changes nothing:** the contact form's footnote moved from an inline style to `.form-footnote` in the sheet, at the same size and spacing, so a site can restyle it; a site's own unlayered rule on bare `p` elements now reaches it, where the inline style used to win.

## 8.4.0

No API breaks. One optional config key is new, `phone.menuLabel`, which makes this a minor; everything else is a fix.

**The phone menu's words for a line that answers texts.** A site with no header numbers that wants "Call / Text" in its phone menu sets `phone.menuLabel` on the contact phone in its config; a site with header numbers sets `phones[].menuLabel` on each (`header.phones`), which still wins for those numbers; and `ContactInfoCard`'s row takes its own `phoneLabel`. Unset, each says "Call", as in 8.3.0.

**Changes on a site that changes nothing:**

1. **The footer with the hours in the brand column** (`footer.hoursPlacement: "brand"`). The brand column's floor is its content, the width its longest line takes whole (the lockup, the rating, an address line, the email, a row of the hours), where it was a fixed 17em, so a short brand block narrows and `--footer-brand-width` shares out the room; on a row that holds every column the brand column comes in by the difference and the link columns widen by their share (the stories' bakery: the brand column 295 to 281px on a 1200 wrap, each link column 4px wider). Each link column's floor is ten of its link text's size, so a site that sets `--footer-link-size` moves the floors with it; at the default nothing there moves. Where the brand column already took its own row, nothing moves.
2. **On a phone page whose sticky bar slides in after a scroll**, the closing bar is padded by the bar's height from the first measure rather than once the bar shows, so one jump straight to the end lands with the closing bar's last line above the bar; the page's end is that much longer from the start. A desktop reserves nothing, as before.
3. **`ContactInfoCard`'s email** breaks after the @ and before each dot on a narrow card, as the footer's does, where a long address broke inside a word. An address that fits reads as before.

The rest, in detail:

- **`StickyCTABar`'s `onSpaceChange`** hears the bar's height from the first measure wherever it can show, slid in or not, and 0 on a desktop; it no longer hears 0 and the height again as the bar slides out and in. Past the swap cap (three swaps in a row with nothing measured) the outgoing listener is still told 0 when it holds a height, and the arrival waits for the next measure; a listener that stores an object, made anew each render, now ends cut off at 0, where it ended holding the height by accident. Store a plain number, or memoize the listener.
- **Server reports follow an error's `cause`**, up to five deep, into Sentry's chained exceptions: innermost first, each cause under the `chained` mechanism linked to its parent, the thrown value `exception_id` 0 under the `generic` mechanism, handled. A cause's `code` (ENOTFOUND, ECONNRESET) leads its message when the message does not say it, a cause's words take the refusal's address and number scrub, every message is cut to 300 characters (the thrown value's too, which was not cut before), and a cycle ends the chain. An error with no cause is sent as before.
- **`refusalError`'s scrub** also takes a country code written with no plus sign (`1-555-555-0142`) and a trailing extension (`x12`, `ext. 12`), where an extension left the whole number in place, and no longer takes a dotted IPv4 address for a number. Dates, bare ids, a count beside a year, and status codes still stay.
- **`--hero-kicker-display`'s default** (`inline-block`) is declared in `defaults.css`, where it was written inline; nothing moves.
- `HoursRow` and `isMiss` have their doc comments back on them, and the routing tests check the 404 head and the pending view against an answer table written by hand.

## 8.3.0

No API breaks: every prop, config key, token, class, and export a site uses still works, and every addition is optional (a minor release for that reason). Three things change on screen all the same.

**Changes on a site that changes nothing:**

1. **The closing bar on a phone stacks.** Where its two sides do not share a line, the credit wraps under the copyright at the same left edge, where it sat at the right of its own line.
2. **The footer's hours on a phone, beside an even count of link columns** (the default four, or two), span the row with their rows two across and the link columns pair under them; beside an odd count nothing changes from 8.1.0.
3. **`ContactInfoCard`'s single phone row reads "Call"** where it read "Call / Text", which told a reader the business answers texts. `phoneLabel="Call / Text"` restores it. 8.2.0 made the same change in the phone menu, where `phones[].menuLabel` restores it, so **a site whose business does answer texts sets both.**

The rest of what an unchanged site sees, in detail:

- **The closing bar on a phone.** Where its two sides do not share a line, the credit (or a site's note) wraps under the copyright and both start at the same edge, where the credit sat at the right of its own line and the two lines zigzagged. On one line they stay as before. No breakpoint decides it, so a long attribution on a tablet stacks the same way, and a copyright longer than the line wraps inside itself.
- **The footer's hours on a phone, beside an even count of link columns** (the default footer's four, or two). Two across, the hours take the row's whole width under the brand column, their rows two across, and the link columns pair up under them, where the hours sat beside the first link column and left a hole under themselves when that column ran longer. **Beside an odd count** (three, say) nothing changes from 8.1.0: the hours stay a column of their own beside the first link column, so the cells pair and none hangs alone. From 760px nothing moves.
- **`ContactInfoCard`'s single phone row** reads "Call" where it read "Call / Text", which told a reader the business answers texts; `phoneLabel` gives it other words.
- **An `h4` under a theme that sets `--subheading-tracking: normal`** is flat, where it took its parent's tracking. At the default nothing moves.
- **The sticky bar's `onSpaceChange`.** A listener swapped in is told the current height at once and the one it replaced gets 0, without waiting for a resize, and no listener hears one value twice. A listener made anew on every render (an inline function, which looped in 8.2.0) hears the height once a function until the caller's state settles; one that stores an object is cut off after three such arrivals with nothing measured between, so it cannot loop. Store a plain number, or memoize the listener.
- **`isMiss`** also counts a match the router reports as not found, and the not found pending view (given `useMatches`) asks `isMiss` alone, so the root's 404 head and the pending view agree. A route with params that can claim a path with no page sets `staticData.missing` (see [The Not Found Page](README.md#the-not-found-page)).
- **`refusalError` and `reportRefusedResponse`** also replace a phone number, grouped as one is written, with `[number]`, catch an address on an internationalized domain or with an underscore in a label, and keep a sentence's closing period outside a scrubbed address; a date, a bare id, and a count beside a year stay.
- **`SiteMenu`** takes an empty `phones` list as none, so the contact block's one phone stands in on either sheet.
- **One visually hidden class**, `.visually-hidden`, in `defaults.css`, worn by `ReportCard`'s spoken words, `DataTable`'s empty label, `ReviewWall`'s control labels, and `FeatureGrid`'s new tab note, in place of four copies of the rule. The old class names stay on their elements beside it as aliases (`.rc-sr`, `.data-table-empty-label`, `.rw-select-label`), so a site rule written against one still reaches it; they go in the next major, and a site moves its rules to `.visually-hidden` before then.
- **The rule above the closing bar** is drawn in its top border's place rather than as the border; at the default it looks and measures as before.

New, each at today's look unless set (the table under [Tokens](README.md#tokens)):

- **The hero:** `--hero-gap-kicker`, `--hero-gap-lead`, and `--hero-gap-actions`, each one gap of the stack, falling back to `--hero-stack-gap` and then to the gap's own value; `--hero-lead-leading` (`1.55`); `--hero-split-pad-block` (`--section-space`); `--hero-kicker-display` and `--hero-kicker-leading` (`inline-block`, inherited), which as `block` and a leading lay the kicker out at its drawn height; `--hero-actions-gap` (`14px`).
- **The footer:** `footer.hoursPlacement` (`"column"`, or `"brand"` for the hours inside the brand column, the brand column taking its own row when the link columns' floors outrun the row; an unknown value is a column); `--footer-link-size` (`1em`); `--footer-brand-width` (unset, the brand column's 1.4 share, or 2 beside the hours); `--closing-rule-inset` (`0px`).
- **Hours:** `meridiem` (`"letter"`, or `"word"` for "8 am") and `footer.hoursShort` (`true`), so "8:00 am to 5:00 pm" in the footer is `meridiem: "word"` with `hoursShort: false`, no site code; `HoursTable` takes `meridiem`.
- **Sections:** `FeatureGrid`'s `external` on a linked card, opening it in a new tab and saying so (`newTabLabel`, "opens in a new tab"); `ContactInfoCard`'s `phoneLabel` (`"Call"`).
- `RouteErrorFallback` has its stories, and the story widths gain `smallPhone` 320, `smallTablet` 768, `laptop` 1024, and `wideTablet` 1099.

## 8.2.0

Nothing breaks: every addition is an optional prop, config key, token, or export. On a site that changes nothing, these change, all in or beside the phone menu: a header number with no label, or the contact block's one phone, reads "CALL" in the menu where it read "CALL / TEXT", which told a reader the business answers texts; the phone's round call button for a number with no label is named "Call" and the number where it was named by the number alone; the link to the page being read is underlined in the menu, as the bar marks its current entry; the contact dock's launcher is hidden while the menu is open, where the sheet already covered it; and a labeled burger, while the menu is open, folds only its lines to an X, where its words and its column of lines were caught by the X's rules too, a fault the open sheet covered. The group's own link in an open group now carries `aria-current` when it is the page being read, as the desktop panel's does. The light sheet, which no site has yet, shows no email and no address.

- **A light phone menu.** `menu: { surface: "light" }` in the site config (`SiteHeader`'s `menuSurface`, `SiteMenu`'s `surface` and `brand`) draws the menu on the page's ground: the lockup and a round close button across the top, the entries as rows, and the call to action and a card per number in a foot on the alternate ground (see [The Mega Menu](README.md#the-mega-menu)). `dark` stays the default and draws as before. One component and one behavior: focus is trapped, Escape closes it, focus returns to the burger, the page holds still. `BrandLockup` takes `surface`, to draw one ground's mark alone, and `onClick`.
- **The menu's own words.** `cta.menuLabel` gives the menu's call to action its words where the bar keeps `label`. A header number's new `menuLabel` names it in the menu, falling back to `label`, then to "Call"; `label` keeps its place in the desktop bar's pill.
- **The light sheet** shows no email and no address, which the dark sheet's contact block does; its top row sits exactly where the bar's lockup and burger sit, and `--menu-rule` sets its dividers.
- **The burger** takes `menu.burger: { labelAfter, outlined }` (both off): the lines before the words, in an outlined pill.
- **The sticky bar on a hero page under a solid bar.** `cta.stickyFromTop` says whether the phone's sticky bar shows from the first paint; unset it does on a page without `heroNav`, as before, and a page with a hero under a solid bar sets it false so the bar slides in once the hero scrolls away.
- **The not found page's pending view.** `staticNotFoundRouting(NotFoundPage, { useMatches })` draws the page on a miss alone, so a slow client navigation shows no bare 404 body; a site drops its own pending component (see [The Not Found Page](README.md#the-not-found-page)).
- **A refused send as a report.** `reportRefusedResponse(response, { service, request, tags })` from `@atelic-action/ui/monitoring/server` reports an upstream refusal with the status and the body's `name` and `message` alone, every address in them replaced by `[address]`; `refusalError` builds the error alone.
- **Every route's render crash reaches Sentry, whichever boundary catches it.** On TanStack Router 1.170 a route with no `errorComponent` already rises to `AppErrorBoundary` and is reported once; a route or a site that sets its own `errorComponent` with no `onCatch` caught the crash and reported it to nobody. A site adds the two lines under [Error Reporting](README.md#error-reporting), `createRouter({ routeTree, ...routerErrorOptions() })` from `@atelic-action/ui/routing`, and every route's crash is reported once by its own boundary. The package's error page's Try Again reloads the page, since a loader's error stays on the router's match. `ErrorCatcherScript` takes `enabled` (default true), so the root route renders it only with a DSN. `reportServerErrorLater` from `@atelic-action/ui/monitoring/server` sends without holding the answer, on the platform's `waitUntil`. `atelic-check-sentry` now fails a DSN with a space or a line break around it, which the build would ship as set.
- **New tokens, each at today's look** (the table under [Tokens](README.md#tokens)): `--hero-kicker-weight`, `--hero-kicker-tracking`, `--hero-kicker-size`, `--hero-lead-size`, `--hero-lead-measure`, `--hero-stack-gap`, `--menu-card-bg`, `--menu-card-ink`, `--menu-rule`, `--callout-sub-transform`, `--callout-sub-tracking`, `--subheading-tracking`, `--footer-link`, `--footer-link-hover`, `--footer-link-hover-decoration`, `--closing-link`, and `--closing-link-hover`. The 8.1.0 tokens whose default is a literal or a keyword default in `defaults.css` now; every default that names another token stays at its read, so a band that restates the named token still reaches it, exactly as in 8.1.0.
- **A dark ground says so with `data-ground`.** The sections the package draws on a dark or filled ground (the heroes, the credentials band, the callout panel, the price band, the process band, the contact card) wear `data-ground="dark"` or `"primary"`, and `--heading-color` steps aside on `[data-ground="dark"]`, `[data-ground="primary"]`, `.on-primary`, and `.on-dark`, beside the old list of those sections' classes, kept so markup carrying a class without the attribute behaves as before. A new dark section, the package's or a site's, needs only the attribute.
- **Fixes:** `atelic-check-sentry` fails a `VITE_SENTRY_DSN` of whitespace alone as malformed on every build, since a site's `Boolean(dsn)` treats it as set; `reportServerErrorLater` falls through to the platform's `waitUntil` when the context it is given has none it can call; the dark sheet's call to action is the `Button` primitive (the same markup, now with the base path and the number held whole); the contact dock measures again only on the header's own transition, never one inside it; a `tel:` link of an icon and its words holds its number whole, and the header's phone pill marks its number; `StickyCTABar` tells a swapped in `onSpaceChange` the height at once, where it waited for a resize; the contact dock measures its ceiling again when the header changes size or ends a transition; the header's call to action is the `Button` primitive (the same markup); `Footer` no longer sets `--footer-columns`, which nothing read.

## 8.1.0

Nothing breaks: every addition is an optional prop, config key, token, or entry. On a site that changes nothing, these change: the footer's hours, linked rating, and lockup; the fixes below; the current nav entry's underline on the solid bar; the credit link's underline; the footer's row wrapping a column before it squeezes a word; an email address breaking only at its @ or a dot; the contact dock never rising into the header; and the eyebrow's rule following its last line. Error reporting arrives for a site to wire.

- **The hours come back to the footer, on by default.** A site whose config holds `hours` (every site does, for the structured data) shows them in its footer as a column headed Hours, beside the link columns. To keep them out of the footer, and in the structured data and the sections that print them, set `footer: { showHours: false }` in the site config. Rendering `Footer` directly, a site passes `hours` (`HoursRow[]`, already formatted) and, if it wants other words, `hoursHeading`.
- **The rating links to the Google profile.** With `footer.rating` set, the whole rating line (the stars and the words) is one link, opening in a new tab, to `footer.ratingHref`, else `mapLinkURL`. A site with no `mapLinkURL` and no `ratingHref` keeps the plain line. `footer.ratingLabel` (and `Footer`'s `ratingLabel`) gives the link a fuller accessible name; `Footer` takes `ratingHref` directly.
- **The footer draws the header's lockup.** A brand with a mark image gets the mark with its wordmark beside it in the footer, as in the header, where 8.0.0 drew the image alone. `logo.wordmark: false` keeps the image alone, named by `logo.alt`. The header and the footer draw it from one composition (`LockupParts`, internal to `BrandLockup.tsx`), so the two never drift.
- **Fixed: a crowded mega panel no longer breaks words.** A panel's sections wrap to a second row before any is squeezed below its longest word or its floor; no label in a panel breaks inside a word. A panel that already fit lays out as before.
- **Fixed: the current entry over a hero.** On the transparent bar over a hero the current entry (a page, a group holding it, or a scroll spied stop) reads `--on-dark` with its siblings and is underlined, where it read `--primary` (a dark green primary read 1.64 to 1 over a dark hero). The solid bar's current entry keeps its `--primary-ink` and takes the same 2px underline, since a deep primary can sit within 2 to 1 of the bar's other words (1.67 on a real site), and color alone told the current page.
- **Error reporting, optional but expected** (see [Error Reporting](README.md#error-reporting)): the early catcher, `startErrorReporting` from `@atelic-action/ui/monitoring`, the server reporter from `@atelic-action/ui/monitoring/server`, the middleware reporting its throws, the `atelic-check-sentry` command, and the source map upload in `marketingConfig`. Nothing changes for a site until it wires them, with two exceptions: `marketingConfig` now defines `import.meta.env.VITE_RELEASE` whenever the build knows its commit, and with `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT` all set it uploads hidden source maps and deletes them from `dist/`. The package now depends on `@sentry/browser` and `@sentry/vite-plugin`, so a site drops its own `@sentry/react`. `AppErrorBoundary` hands a caught render crash to error reporting, which holds it in a buffer on the window until the SDK loads; with no DSN it goes nowhere.
- **Fixed on a crowded page:** the header's lockup never shrinks (a wide mark in a bar with five groups, a number, and the call to action drew at 100 by 39 where it is 141 by 55 at its height); a phone number's no wrap holds the number alone, not a whole call row (a tel link of words alone, or the `.tel-number` the dock, the menu, the panel, `Button`, and `Locations` now put around the number), so a dock row's line wraps inside the panel; links sharing an href are keyed by place everywhere (the bar, the menu, the panels, the footer, the not found page, the dock, the app's nav), so a one page site renders every link and React warns of nothing; a theme whose phone menu sheet's ground equals its primary sets `--menu-badge-bg`, `--menu-badge-ink`, `--menu-cta-bg`, and `--menu-cta-ink` to `--on-primary` and `--primary-ink`, so the badge and the call to action show there rather than vanish; left unset they draw as in 8.0.0. The number's wrapper sits inside one plain span, so a button reading "Call (555) 555-0142" measures exactly what the bare words measure. The contact dock's title is a heading by role, so the brand's heading tokens and a site's heading rules never reach it, and a `BlogIndex` card's title pins its own look against the tokens.
- **Fixed in the footer:** from 760px its columns are one row that wraps, each at its share as the grid gave it but never narrower than its longest word, so a crowded footer (the hours beside four link columns, or another machine's wider font) wraps a column to a second row rather than break "Instagram" inside itself; an icon stays on its label's line; an email address offers breaks after its @ and before each dot (`<wbr>`), so it never breaks inside a word.
- **Fixed in the dock:** the launcher never rises into the fixed header. Over a footer taller than the room left it holds 16px under the header (`ContactDock`'s new `header` selector, default `header.nav`), where it once rose over the phone's burger.
- **Fixed in the eyebrow:** the kicker is inline, so its trailing rule follows the last line of a kicker that wraps rather than standing apart beside the block; `Eyebrow rule={false}` and `Hero eyebrowRule={false}` set the kicker without it. The credit link in the closing bar is underlined, a link in a sentence never marked by color alone.
- **New options, each off or at today's look by default:** a `LinkColumns` row without `href` is words alone, and `--link-columns-min` (170px) sets a column's least width; a panel link takes `quiet` (the softer words, the regular weight); `site.cta.arrow` puts the hero's arrow on the header's button, `site.cta.stickyLabel` gives the phone's sticky bar its own words, and `site.menuLabel` sets words beside the burger on a phone, which then name it; and the tokens in the table under [Tokens](README.md#tokens) marked 8.1.0.
- **Error reporting, as wired since:** `startErrorReporting` defaults its environment to `import.meta.env.VITE_ENVIRONMENT`, which `marketingConfig` now defines from `VERCEL_ENV` (else the mode); `window.__atelicErrors.test()` is the launch check; `isMiss` in `@atelic-action/ui/routing` is the miss check a site's root route asks; `atelic-check-sentry` fails a malformed DSN.
- **Smaller fixes:** `FullBleedVideo` given a `placeholder` and no `poster` never requests its `src`; `LinkColumns` holds two links to one page in a column; on a page wearing the contact dock the hero's scroll cue moves to the middle of the hero's foot, out from under the launcher; `StickyCTABar` hands the space back to the listener it told when a caller swaps `onSpaceChange`; and the app's dark theme sets destructive words in their own `--destructive-ink` (red 400, `0 90.6% 70.8%`, 6.48 to 1 on the dark card), where they read the fill's deep red at 1.79.

## 8.0.0

- **The spacing default tightened.** Every section pads by the table above, so a site's pages run shorter. A site that wants its old look sets `density: "comfortable"` in its config. Check any section a site padded by hand in its own sheet against the new rhythm.
- **`.nav-links a` became `.nav-links > a`** so a panel's links keep their own styling. A site rule written against the old selector should be checked against the bar.
- **Surfaces:** `BlogIndex`, `BlogPost`, `LegalPage`, `LocationSection`, `Locations`, `ProfileCards`, and `ReviewCarousel` take `surface` like the sections that had it, and `PageHero` takes it defaulting to `alt`. Nothing alternates on its own except the `FAQBrowser`'s subject bands, every second one now on the alternate surface.
- **Eleven components are gone**, none of them used by any site, app, or runner: the sections `DeviceShowcase`, `MediaBand`, `CTABanner`, `PressQuotes` (with `sortPress` and the `PressItem` type), `SocialStrip`, and `MenuList`; the app shell's `CardErrorBoundary`; and the email pieces `MonoTable`, `StatStrip`, `WhatMoved`, and `RecordTimelineLegend`. Their props types and their styles (`.cta-banner`, `.device-*`, `.media-band`, `.menu-list`, `.press-quotes`, `.social-strip`) went with them. A page that still imports one fails to build: a banner moves to `CTASection` or a site's own `SplitSection`, a press row to `ReviewCarousel` or `LogoMarquee`, a photo strip to `Gallery`. The template's example pages that use `CTABanner`, `PressQuotes`, and `SocialStrip` are repointed in the template.
- **The mega menu takes more than link columns.** `columns` is now the panel's sections (`NavPanelSection`): a link column as before, or a `picture`, `rows`, or `cards` section; a link takes `badge` and `children`, and the feature card takes `points`. The panel is the wrap's width and 440px tall whatever it holds, the feature card is 340px on `--primary-deep`, and its action is the `Button` primitive. `allLabel` stays off unless given and now reads as a plain link at a column link's weight, where it was a bold primary line with an arrow. Existing groups render with the new spacing (a link at 17px, the panel's padding 36 by 40) and nothing to change in the config.
- **The brand mark.** `logo.onLight` and `logo.onDark` take the brand's own artwork per surface, never recolored, and `logo.wordmark: false` drops the live name. A site passing `logo.src` alone changes in one way: its mark is as tall as `--brand-mark-height` (30px) and as wide as its own ratio, where the header squeezed every mark into a 30 by 30 box, so a square mark looks exactly as it did and a wider one stops being squashed. The light bar still tints it to ink. The footer draws `logo.onDark` when it is given.
- **Every raw color and weight in the sheets is a token**, each defaulting to the value it replaced (see [Tokens](README.md#tokens)), so a site that sets none looks the same, with one rounding exception: the reveal slider's before label and line read `--scrim` (`#140f0b`) where they had `rgb(20 16 12)`, one step lighter in green and blue. A theme sets `--on-primary` for a primary light enough to want dark words, and the weight tokens for a font kit that lacks 500, 600, or 800. A site that styled against `#fff` in its own sheet is unaffected.
- **`ContactDockItem` is a union:** an item has an `href` or an `onSelect`, and a config with neither no longer compiles. `ContactDock`'s `avoid` takes a ref as well as a selector, `lift` names the bar it rides over (default `[data-dock-lift]`, which `StickyCTABar` now wears), and with `track={false}` it sets no inset of its own. `SiteShell` hands the dock a ref to its footer, so a page's own `footer` element can no longer be mistaken for it. `Footer` and `ClosingBar` take a `ref`.
- **Smaller changes:** the sections' `surface` props share one exported type, `Surface`; `ProcessSteps` takes `id`; `FeatureGrid` takes `lead`; `Button` calls `onClick` on a link as well as a button; `SiteMenu` numbers plain entries alone, so a group no longer leaves a gap in the count; a `StatRow` figure given as words wraps instead of pushing the page sideways; `FullBleedVideo` mounts its video, and fetches the clip, only once the band is within a screen of the viewport; the split hero's copy starts where a `.wrap`'s content does at any width; and the FAQ's icon buttons hover with a wash of the text color, which shows on an alternate band.
- **Fixes the package now owns:** a primary button or an eyebrow inside `.on-primary` (the split hero, the callout panel, the menu's feature card, or a site band wearing the class) turns light, and the footer's stars read `--star-fill`.
- **The primary's three jobs are three tokens.** `--primary-fill` and `--primary-ink` (see [Tokens](README.md#tokens)) each fall back to `--primary`, so a site that sets neither paints its rest states as before. Two things move at the defaults: a primary fill's hover and press darken the fill (`color-mix` toward `--shade`) where the hover read `--primary-deep`, and the words on a primary field read `--on-primary` whole where the subtitles, the dock's line, the feature card's line, and the price band's lead and figures read a softened mix of it, since no mix of white stays over 4.5 to 1 on a fill cut close to that line. The split hero's headline and its serif accent read `--on-primary` (the accent read `--primary-bright`, 1.38 to 1 on the practice's palette), the feature card's eyebrow and ticks read `--on-primary` (they read `--primary-bright`), and the price card sets itself off by a shade rather than a wash of white.
- **The current page and the foot of the page.** A flat nav link on the current page is now marked like a current group. While the phone's sticky bar shows, `SiteShell` pads the closing bar by the bar's measured height (`--sticky-cta-space`, from `StickyCTABar`'s new `onSpaceChange`), so the copyright and the credit are never under it; a site rendering `StickyCTABar` itself wires the same.
- **The footer's headings** are level 2 headings by role (`div` with `role="heading"`) wearing `.footer-heading`, where they were `h4`; a site rule against `.footer h4` moves to the class, a site's bare `h2` rule no longer reaches them, and `headingLevel` sets another level.
- **The lockup.** A logo with one cut no longer draws it untinted everywhere (the table under [Rendering From Props](README.md#rendering-from-props)), the header and the footer resolve the same way, `wordmark: false` with no mark keeps the name, and a glyph tile's letter is drawn by the stylesheet from `data-glyph` (a site styling `.logo-tile`'s text keeps working; one reading its text content finds none).
- **The contact dock** names its panel's close button `panelCloseLabel` ("Close panel"), and still lifts over a site's own bar that wears only `.sticky-cta.show`.
- **A document's mark height** is the token: `ArtifactShell` wears `data-shell="artifact"`, where `artifact.css` sets `--brand-mark-height: 20px` in place of pinning the image's height, so a theme's own token now reaches a document's header and a site importing the sheet keeps its own header's size.
- **The email palette's `faint`** is the brand kit's Faint, `#6e6757`, darkened from the jq's `#8a8272` (3.38 to 1 on the ground at 11px) to 4.99 to 1 on the ground and 5.43 on paper. Every piece that sets it (the masthead's title and meta, the eyebrows, the folds' counts, the record meta, the scoreboard's quiet rows, the failure page's labels, the footer) reads it on the ground or on paper, never on a rule color.
- **Small orange words in email take the accent's ink.** The palette gains `accentInk` (`#B8300B`, the brand kit's Orange Ink, 5.86 to 1 on paper and 5.38 on the ground), and every piece that set small words in `accent` (`#FC4A1A`, 3.31 and 3.04) sets them in it: a title line's value and so an `Item`'s, a short `TargetRow` count, `GroupRow`, `ReadBlock`'s eyebrow, an accented `Note`'s eyebrow, `RecordStack`'s New pill (its border too) and callout eyebrow and a cold aside, a hot `Records` cell, the structured `FailurePage`'s fix label, and `Badge` (its box too). The accent stays for the marks with no words: the masthead's rule, a link's underline, a callout's edge, the timeline's open dots. A client palette that names only an accent gets an ink derived from it (see [Tokens](README.md#tokens)). `warm` darkens from `#B7791F` (3.52 on paper) to `#966319` (4.96 on paper, 4.55 on the ground). A runner that renders its mail from this palette takes all three values with 8.0.0; the goldens record each departure.
- **Email holds a phone's width.** `Row`, `Item`, `Note`, `ListRow`, `ReadBlock`, a `DayStrip` day, a left aligned `Records` cell, and the plain `FailurePage`'s log break a long token (an address, a path) instead of widening the email (`wrapLong`, inline `overflow-wrap: anywhere` and `word-break: break-word`). A `Records` column's `width` is still given in pixels and is now drawn as its share of the 630 pixels a records table has on a desktop, so a desktop renders the same and a phone narrows the grid. `Records` is a data table: no `role="presentation"`, header cells `th scope="col"`, set in the same weight. `Badge` takes `label` (what its letter stands for), `DayStrip`'s entries `badgeLabel`, `Bar` and `RecordTimelineStrip` are images named by `label`, defaulting to "2 of 5" and to `recordTimelineSummary` ("Last 30 days: 2 sends, the latest 3 days ago; 1 open, today"); a `TargetRow`'s bar stays silent beside its count.
- **The app shell's light theme passes text contrast.** `--destructive` is red 600 (`#dc2626`, 4.83 to 1 as words on a card, 4.63 under its foreground) where shadcn's `#ef4444` read 3.6 to 3.76, and `--muted-foreground` is `#6b6b73` (4.81 on the grey highlight) where `#71717a` read 4.39 there. A destructive fill's hover and press read the new `--color-destructive-hover` (the fill mixed 85% with black), never a lighter tint of it, and the provider's rich toasts set each tone's words to pass on its own tint. An app that sets its own `--destructive` or `--muted-foreground` keeps them.
- **Country flags are gone.** `CountryDropdown` shows and lists each country by its name alone: no flag image, no emoji, no code in a circle, and nothing fetched. `getCountryFlag` and the `react-circle-flags` dependency are removed, and so are `AppConfig.flagsBaseURL` and the dropdown's `flagsBaseURL` prop. A consumer that called `getCountryFlag` drops the call and shows the country's name; one that set `flagsBaseURL` drops the key. The package exports no other helper from a country's code to its name, or back.
- **The app kit's names, values, and focus** (see [The Kit](README.md#the-kit)). Visible changes: `Pagination`'s first button reads Previous where it read Prev; the dropdown's search sits above its list; an `AlertTitle` is a paragraph where it was an `h5` (give it `level` to keep a heading). Behavior that changed with a default: `Alert` is no longer `role="alert"` unless given `announce="assertive"` (or `"polite"` for a status), while `PageError` now is one, announced as it appears; a toolbar action and the rail's user menu are named by the words they show; a collapsed rail link is named by its label; clearing a search by keyboard keeps focus in the box; `CommandDialog` is named (`title`, "Commands" by default) and hands focus back to what opened it.
- **The token defaults moved to `styles/defaults.css`,** which every layered sheet imports first, so a consumer loading one sheet alone (`primitives.css` for the prose lightbox, say) has every default it reads. Nothing changes for a site importing them all.
- **A long word breaks instead of scrolling a phone sideways.** The root wears `overflow-wrap: anywhere`, which every text element under it inherits, declared once in `defaults.css` on `:where(.atelic-ui)`, so it weighs nothing and reaches a consumer loading any one sheet alone, and a table keeps `break-word`, so an auto table's columns never collapse below their longest ordinary word. Ordinary words still wrap at spaces; only a word longer than its line breaks. What must stay whole in a crowded row holds: the brand's name, a button's label (`break-word`, so a row of buttons wraps a button rather than squeezing it), a `PricingBand` price, and every `tel:` link, which never breaks (`stories/foundations/CrowdedRows.stories.tsx` checks the rows at 390, 900, and 1180). A `Chip` no longer sets `white-space: nowrap`: it still moves whole to the next line, and only a label longer than its column wraps inside the pill. The sign off's address wraps the same way.
- **`DataTable` scrolls inside its own box** (`.data-table-scroll`, the table's parent) when it is wider than the page, and the box is a focusable region named by the new `ariaLabel` (default "Table") only while it scrolls. `ComparisonTable`'s box, which scrolls on a phone, does the same, with its own `ariaLabel` (default "Comparison").
- **Said to a screen reader, and where focus goes.** `ContactForm` marks a refused field `aria-invalid`, describes it by its message, and focuses the first; its thanks and its failure sit in an `<output>` that is always drawn, so they are announced; its ids come from `useId`, so a label's target is no longer `contact-name` (a site's own CSS or test against those ids moves to the label). `FAQBrowser` returns focus to the search field when the search is cleared, and `JumpRail` marks its current stop `aria-current="location"` and draws nothing with no stops. `LogoMarquee` hides the loop's copy from assistive tech, draws it not at all under reduced motion, and has a quiet pause toggle (`pauseLabel`, default "Pause"). `RevealSlider` answers Home, End, Page Up and Page Down, and the up and down arrows, and says its value through `valueText` (default each side's share by its label). `MapEmbed`'s facade is named by its own words, and a screenshot with no `mapLinkURL` is a plain picture, not a link to `#`. `NotFound`'s closing arrow is hidden from the name. `ColumnChart` names a bar marked apart from its group by the legend's words, and with no bars says `emptyLabel` (default "No data to show"); `ThresholdScale`'s track names the zone with the figure ("Home page: 4.1 s, Poor"). An editable `StarRating` is one slider holding plain hit areas (`data-rating`), never buttons. `StarRow` says and draws a half rating ("4.5 out of 5 stars", four and a half stars) where it rounded up. `ProcessSteps` and `LocationSection` take `headingLevel` (default 2) and set the steps' titles and the hours heading one level below, at level 3 where they were `h4` elements, and as headings by role (a `div` with `role="heading"` and `aria-level`), as the footer's column labels already were, so a site's bare `h3` rule no longer restyles them; a site styling `.steps h3` or `.loc-block h3` moves to `.step-title` or `.loc-heading`. `NavMegaPanel` marks one link current, the first in reading order. The gate's fine print link is underlined.
- **Contrast at the defaults.** `--tone-good` is `#197538` (was `#1b7f3b`, 4.50 to 1 on the practice's surface and 4.16 on its alternate band; now 5.12 and 4.73) and `--grade-b` is `#8a5f00` (was `#9a6b00`, 4.30 on its own ground; now 5.18). The contact form's error words read `--primary-ink` where they read `--primary-deep`, the review carousel's denominator `--neutral-500` where it read `--neutral-300`, soft words on the inset well (a placeholder's brief, the map facade's hint, a profile placeholder, the reveal slider's before brief) the new `--ink-inset`, the reveal slider's after brief `--primary-ink`, and a dark `SectionHeading`'s lead `--on-dark-quiet` and its title `--on-dark`.
- **Tokens that were read but never defined** now resolve: `--shadow-md` and `--shadow-lg` default to plain neutral shadows and `--font-script` to a generic chain of system scripts, each a token a theme is expected to set, as the templates do (see [Tokens](README.md#tokens)), and `--neutral-700`, which no theme sets, falls back to `--ink`, which prose already inherited. A theme that sets them is unaffected.
- **Column widths come from `.wrap`:** `PricingBand`'s lead, `Locations`' lead, and `Gallery`'s lead no longer cap themselves. `PricingCard` keeps its 520px: it is a card, not a column, and at the wrap's width its button ran across a nearly empty card.

## Before 8.0.0

These came from the README's rows and paragraphs, which named the release beside the piece before this file held them.

### 7.0.0

`footerBlurb` and `footer.contactHeading` are gone from the config, and `Footer` no longer takes `blurb`, `socialLinks`, `links`, `extraLinks`, `contactHeading`, `hours`, or `legalLinks`. Delete `footerBlurb` from the site config; the rest carries over through `SiteShell`'s mapping from the config. The hours stay in the config for the structured data and the page sections that print them, and since 8.1.0 the footer draws them again (see [8.1.0](#810)).

### 6.0.0

The closing bar is two sides, `left` and `right`, that each take anything: left out, they are `Copyright` with the business's name and `Credit`, the practice's made with line; `null` empties a side.

### 5.0.0

`CreditBar` is renamed `ClosingBar` with no alias, `.credit-bar` and `.footer-bottom` give way to `.closing-bar`, and `footer.note` prints at the far right of the closing bar.

### 3.14.0

`StatRow` sets a share's denominator small after the figure (`outOf`) and a change small beside it with a triangle (`change`), and a `ComparisonTable` row's label can link to what explains it (`stageHref`).

### 3.13.0

`PrimaryButton` and `SecondaryButton`, the two buttons a marketing page uses by name.

### 3.11.0

`Bubble`, the round tile beside a heading or a numbered step.

### 0.19.0

The marketing template's sections and primitives move into this package, and `Button` puts the base path from `BasePathProvider` on a root path `href`.

### 0.18.0

`Collapsible`, the fold's old name, is folded into `Disclosure`: uncontrolled, `Disclosure` is the document's native fold.
