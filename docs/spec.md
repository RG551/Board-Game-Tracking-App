# Board Game Tracker: spec for release 1

Status: scope approved by R on 2026-12-28. A change to the scope needs R's approval.
The app framework is Expo with TypeScript, chosen by R on 2026-12-28. The backend is Supabase, also chosen by R. Only the web sign-in rules in F10 depend on that choice.

## 1. What release 1 is

An app for iOS, Android and the web where a group of friends records who played a board game, who won and, if they want, how each player scored. Each person has a history and stats, and chooses who can see them.

It is finished when 4 to 8 real friends have used it for two weeks across iPhone, Android and the web, every check in section 5 passes, and R can explain each part without notes.

Words used throughout:

- **Title**: a game, such as Wingspan.
- **Ruleset**: one way to play and score a title. A title can have many, in the way a disc golf course in UDisc has many layouts.
- **Score category**: one line of a ruleset's score sheet, such as eggs.
- **Publish**: make a title or ruleset available to everyone signed in to the app.
- **Result**: one play of a title, with its ruleset, date, players and outcome.
- **Draft**: a result that is saved on one device and not sent yet.
- **Recorder**: the person who entered the result.

## 2. Decisions made by R

| # | Decision | R's choice | What it costs |
|---|---|---|---|
| D1 | Who can see a person's results and stats? | Each user chooses **Friends only** or **Everyone**. Friends only is the default. Everyone means anyone signed in to the app, never the open web. | Two access rules to build and test instead of one |
| D2 | When does a result count for a tagged player? | After that player confirms it | One tap per player, and someone can dodge a loss by never confirming |
| D3 | What about players with no account? | They are recorded as a guest, by name | Guests get no history or stats |
| D4 | Where do titles come from? | A built-in list set by R, plus titles that players add and can publish | Text written by one player reaches everyone, so R must be able to remove it |
| D5 | How does the project show AI skill? | A log of how AI was used to build and review it. No AI feature in the app. | No AI to demo inside the app |
| D6 | How do friends install it? | Test releases: TestFlight on iOS, internal testing on Google Play, and a test website | No public store link for a resume |
| D7 | Who can sign up? | Only invited people during testing. Later, anyone who finds it. | An invite check to build, and employers need an invite until sign-up opens |
| D8 | How are different ways to play handled? | Titles and rulesets are separate. Choosing a title shows its rulesets: possibly a standard one from R, plus those made by players. Makers' names are hidden. They appear only when someone filters a title's rulesets to those their friends made. | One more thing to pick when recording |
| D9 | How are scores recorded? | One choice for the whole result: **Overall scores** or **Category scores**. The recorder enters them for everyone. | A half-remembered score sheet has to be saved as overall scores |

## 3. Scope

**In**

1. Account: sign up with an invite, sign in, sign out, reset password, delete account
2. Visibility: Friends only or Everyone
3. Friends: add by code, accept, decline, remove
4. Titles and rulesets: the built-in list, plus adding and publishing your own
5. Record a result with overall or category scores, then edit or delete it
6. Drafts: record a result while offline and send it later
7. Confirm or decline a result someone else recorded
8. History and stats: your own, and those of people who let you see them
9. A web version with the same features
10. AI use log in the repository (section 9)

**Out of release 1**

- An AI feature inside the app
- Team games, campaigns and leagues
- Photos, comments, chat and push notifications
- Searching for people, or finding them from phone contacts
- Sending drafts automatically, sharing drafts between devices, and editing sent results while offline
- Opening the website for the first time with no connection
- Rating, commenting on or reporting rulesets
- Stats about score categories, such as your average egg score
- Public store release, and sign-up without an invite

New ideas go in [backlog.md](backlog.md). An idea moves into this file only when R approves it and something else is cut or the date moves.

## 4. Screens

The web version has the same screens, laid out for a wider window.

| Screen | What you do there |
|---|---|
| Sign in | Sign up with an invite, sign in, reset password |
| Home | See drafts to send, results waiting for your confirmation, and your recent history. Start a new result. |
| Record result | Pick a title, ruleset, date and players. Choose overall or category scores, then enter the outcome. Save a draft or send. |
| Result | See one result and its score sheet. Confirm or decline it, or edit it if you recorded it. |
| Games | Search titles and open one to see its rulesets. Add, change or publish your own. |
| Friends | See friends and requests. Share your code or enter someone else's. |
| Profile | See stats and history for you, or for someone who lets you see them |
| Settings | Change display name or visibility, get a new friend code, sign out, delete account |

## 5. Features and how to tell each one works

Each check should become an automated test where possible. Checks marked **S** are security checks and must be tested against the server directly, because an attacker will not use our app.

**F1. Account**
- A new user can sign up, sign out and sign back in on iOS, Android and the web.
- R creates each invite with a script, not inside the app. An invite works once and expires.
- **S** The server refuses a sign-up with a missing, used or expired invite, even when the request skips the app. Wrong invites are rate limited.
- **S** Repeated wrong passwords are slowed down or blocked.
- **S** Sign in and password reset do not reveal whether an email has an account.
- **S** Changing the email or deleting the account asks for a fresh sign-in, and a password reset ends other sessions.
- **S** After account deletion, the old sign-in no longer works, and the profile, friend links and anything unpublished are gone. Published titles and rulesets stay (F4). In other people's results that person shows as "[deleted account]", so friends' stats stay correct.

**F2. Visibility**
- A new account starts as Friends only. The setting explains in one sentence who will see what.
- Someone set to Everyone can be opened from their name in a result you can see, or from a profile link they share. There is no list or search of players.
- **S** Every profile, history and result request checks the setting as it is now. Going back to Friends only works on the next request.
- **S** A missing or unknown setting is treated as Friends only.
- **S** One player's setting never exposes another player (F8).
- **S** Someone who is not signed in sees no player data, even with a profile link.

**F3. Friends**
- Each user has a random friend code that they share outside the app. Entering a code sends a request. It does not show the person's profile.
- Only friends can be added to a result, even if someone's visibility is Everyone.
- **S** Wrong codes are rate limited, so codes cannot be guessed in bulk.
- **S** Getting a new code makes the old one stop working.
- **S** After either person removes the other, they lose friend access at once. If one of them is set to Everyone, the other can still see that profile like any other user. Results they both played stay with both.

**F4. Titles and rulesets**
- R sets the built-in titles in a file in the repository, and can give each one a standard ruleset. The file changes through a reviewed commit, not from inside the app.
- Any player can add a title, or add a ruleset to a title that is built in, published or their own. Adding a title includes making its first ruleset, and a built-in title with none asks you to add one. While you type a new title, the app shows existing ones with similar names, to cut down on duplicates.
- A ruleset has a name, competitive or cooperative, how scores decide the winner (highest, lowest or no scores), and up to 15 score categories. Categories hold whole-number points, which can be negative.
- Example: a standard Wingspan ruleset could have birds, bonus cards, end-of-round goals, eggs, cached food and tucked cards. R checks each standard ruleset against the game's own score sheet.
- What you add is private to you until you publish it. After that, everyone signed in can use it. Publishing a ruleset on your own title also publishes the title.
- The form for adding one says that its name can also be seen inside results that use it, even before you publish it.
- When you browse a title's rulesets, you can filter them to **Friends' rulesets**. This shows only published rulesets made by your current friends, each with its maker's name. No name appears anywhere else, not even to friends with the filter off.
- The list under a title shows the standard ruleset first, then yours, then other published ones.
- A published title or ruleset cannot be edited, so nobody can swap in different rules or offensive text later. The maker can unpublish it, or copy it and publish a new version. Unpublishing a title that other people's rulesets use only removes the maker from it.
- Editing, unpublishing or deleting affects future results only. Saved results keep the title, ruleset and categories they were recorded with.
- When an account is deleted, its published titles and rulesets stay and can still be used. Wherever a maker's name would show, it reads "[deleted account]". They no longer appear under Friends' rulesets, because the friend links are gone. Unpublished ones are deleted.
- The delete account screen says that published titles and rulesets stay, and lets the person unpublish them first. *(Approved by R on 2026-12-28.)*
- **S** Account deletion erases the stored maker, not just the name on screen.
- R can remove any title or ruleset with a script.
- **S** The server sends a maker's name or id only in reply to the Friends' rulesets filter, and only for current friends. The filter request takes no player id, because the server works out the friend list from the session. Every other reply leaves them out, along with clues such as creation time and how often a ruleset was used. Removing a friend takes effect on the next request.
- **S** Nobody but the maker can load or use an unpublished title or ruleset, even with its id.
- **S** A player cannot change built-in titles, standard rulesets or anything another player made, and cannot mark their own ruleset as standard.
- **S** A title or ruleset stays unpublished unless its maker clearly asks to publish it. A missing setting counts as unpublished.
- **S** Names have length limits, code typed into a name shows as plain text on every platform, and there is a limit on how many titles and rulesets one person can publish in a day.

**F5. Record a result**
- A result has one title, one of its rulesets, a date that is not in the future, and 1 to 12 players, so solo plays count.
- Competitive: every player has a finishing place, ties are allowed, and place 1 is a win. Cooperative: the whole table wins or loses together.
- The recorder chooses one way to score the whole result:
  - **Overall scores:** one total per player. A total can be left blank.
  - **Category scores:** every category for every player, guests included. Zero must be entered as 0, and the server adds up the totals. This choice appears only if the ruleset has categories.
- Changing from category to overall scores keeps the totals and drops the categories, after a warning.
- When every player has a total, the app suggests places from the scores. The recorder can change them, because tiebreakers differ between games.
- The recorder enters category scores for the whole table.
- You can add only yourself, accepted friends and guests.
- **S** The server rejects a result that breaks any rule above, even when the request skips the app.
- **S** Only the recorder can delete, and only if no other player has ever confirmed. Editing first must not get around this.
- **S** Only the recorder can edit, and that includes category scores. An edit sends every other confirmed player back to "waiting". Players who declined are not asked again.

**F6. Drafts and offline recording**
- With no connection, you can start a result, use the friends, titles and rulesets last loaded on that device, and save a draft. The draft survives closing the app.
- On the web this works while the page is already open. The draft stays in that browser.
- A draft is private to you and tags nobody. When you are back online, Home shows it and you tap Send.
- If the server refuses a draft, for example because a friend removed you or a ruleset was unpublished, the draft stays and the app says what to fix.
- Signing out warns you, then deletes the drafts and saved lists on that device.
- **S** A sent draft passes the same server checks as any other result.
- **S** Sending the same draft twice, for example after the connection drops, creates one result.
- **S** A draft cannot be sent from a different account than the one that wrote it.

**F7. Confirm or decline**
- The recorder is confirmed automatically. Everyone else starts as "waiting".
- A result enters your history when you confirm it. It counts in your stats once at least one other player with an account has confirmed too.
- A result with no other account players (solo, or guests only) counts on the recorder's word. Someone could pad their stats this way. That is accepted for release 1, since there is no prize or public ranking.
- You can leave a result you confirmed earlier. It is then treated as declined.
- If you decline, your name is removed from what others see. The recorder still sees that you declined.
- **S** Nobody can confirm or decline for someone else.

**F8. History**
- Newest first, and it can be filtered by title.
- Someone else's history shows only results that person confirmed.
- Players in a result see all of it. Anyone else sees a player's name and scores only if that player confirmed the result and lets them see their profile. Otherwise the player shows as "Another player" with no scores, and guests show as "Guest" with no scores.
- **S** The hidden names, ids and scores are missing from the server's reply, not just from the screen.
- **S** Asking for a history or result you may not see gives the same answer as an id that does not exist.

**F9. Stats**
- Shows games played, wins, win rate, current win streak and a breakdown by title, which combines all of its rulesets.
- Only results that count under F7 are included. With none, it shows "No results yet", not 0% or an error.
- Worked example, oldest first: 1st place, 2nd place, tied 1st, cooperative win, then a 1st place that does not count yet. Expected: 4 played, 3 wins, 75% win rate, streak of 2.

**F10. Web version**
- Every feature above works in current Chrome, Safari, Firefox and Edge.
- R chose to keep the web sign-in in a cookie that scripts on the page cannot read (an **HttpOnly cookie**). This needs a small server piece of our own between the web page and Supabase. The phone apps do not use it.
- **S** A script on the page finds no sign-in token in cookies, browser storage or any server reply.
- **S** The server piece calls Supabase as the signed-in player, never with the secret key that skips the access rules.
- **S** Another website cannot send a request as a signed-in user.
- **S** Signing out on a shared computer leaves no results, friends or drafts behind in the browser.
- **S** The web page contains no key that skips the access rules. Neither do the phone apps.

## 6. Who can read and change what

The [access and abuse map](https://claude.ai/artifact/KJKtWHSTgi8geFoRzTiyx6) covers this in depth. This is the summary the features depend on. "Allowed viewers" means accepted friends, plus every signed-in user if the owner chose Everyone.

| Data | Can read | Can change | Main abuse | Control |
|---|---|---|---|---|
| Email, sign-in details | Owner | Owner | Account takeover | Maintained sign-in service, rate limits |
| Visibility setting | Owner | Owner | A bug or update makes someone visible | Friends only is the default and the fallback |
| Display name, stats | Owner, allowed viewers. Players in the same result see the name. | Owner sets the name. Stats are calculated. | Stranger reads a profile by guessing an id | Server checks friendship and visibility on every request |
| Friend code | Owner | Owner can replace it | Guessing codes, request spam | Long random code, rate limit, replace code |
| Invite | R, and whoever R sends it to | R | Guessing or reusing an invite | Long random code, works once, expires |
| Friend link | The two people | Either can remove it | Forcing a friendship | The other person must accept |
| Built-in titles, standard rulesets | Every signed-in user | R, through a reviewed commit | Changing the list for everyone | No way to write to it from the app |
| Unpublished title or ruleset | Maker. Others see its name and categories only inside a result they can see. | Maker | Someone loads it by guessing an id | Server checks the maker on every request |
| Published title or ruleset | Every signed-in user | Nobody. The maker can unpublish it and R can remove it. | Offensive text, spam, swapping the rules later | Length and daily limits, plain text, locked once published, results keep their own copy |
| Who made it | Maker. Friends, only through the Friends' rulesets filter. | Nobody | Unmasking the maker through the server's reply | Name and id are left out of every other reply |
| Result and category scores | Its players, plus allowed viewers of a confirmed player, with other players hidden (F8) | Recorder, with limits on deleting (F5) | False result, tagging without consent, leaking a private player | Confirmation, edits reset it, each player checked separately |
| Confirmation | The result's players | That player only | Confirming for someone else | Server takes identity from the session, not the request |
| Draft | Its author, on that device | Its author | Read on a shared computer, sent twice, sent as someone else | Deleted at sign-out, one send id per draft, normal server checks |

The main risk is **broken object level authorization**: the server returns a record because you know its id, without checking that you may see it. It is number 1 in the [OWASP API Security Top 10 (2023)](https://owasp.org/www-project-api-security/), and good interview material because you will have built and tested the defence.

The web version adds **cross-site scripting**: text one player typed, such as a ruleset name, runs as code in another player's browser. Showing all typed text as plain text (F4) is the first defence. Publishing makes this matter more, because one bad name reaches everyone.

## 7. Data stored

| Record | Fields |
|---|---|
| User | id, email, display name, visibility, friend code, created date |
| Invite | code, expiry date, whether it was used |
| Friend link | two user ids, who asked, state (requested, accepted), date |
| Title | id, name, built in or made by which user, published or not |
| Ruleset | id, title, name, standard or made by which user (empty once that account is deleted), type (competitive, cooperative), how scores decide the winner, published or not |
| Score category | id, ruleset, name, order |
| Result | id, send id, title, ruleset, copy of both names, type and winner rule, overall or category scores, date played, recorder, created and edited times, whether another player ever confirmed |
| Result player | id, result id, user id or guest name, place, total score, won or lost, state (waiting, confirmed, declined) |
| Category score | result player id, copy of the category name and order, points |
| Draft (on the device only) | send id, author, the unsent result |

- Stats are calculated from results, not stored, so they cannot disagree with the history.
- Results keep a copy of the title, ruleset and category names, so a later change cannot rewrite the past.
- The send id is a random id made with the draft. The server accepts each one once, which is how a repeated send creates one result. This is called an **idempotency key**.
- Our own code never stores or logs passwords.
- We do not collect location, contacts, birthday or photos.
- Results recorded by a deleted account stay, locked, while another player has confirmed them. Otherwise they are deleted.

## 8. Functions R writes

You write these, and Claude reviews them. Each is small, has no screen code, and is worth explaining in an interview. Names are placeholders.

| Function | What it does | What you learn |
|---|---|---|
| `calculateStats(results)` | Produces the numbers in F9 | Edge cases and unit tests |
| `scoreResult(ruleset, mode, players)` | Adds up category scores and suggests places, with ties and lowest-score-wins | Sorting with a custom rule, like a `Comparator` in Java, and rejecting a blank instead of reading it as zero |
| `validateResult(input, context)` | Rejects bad dates, places, categories, player lists and lengths | Never trusting input from the client |
| `viewResult(viewer, result, friendLinks, visibility)` | Returns only the parts this viewer may see, or nothing | Authorization, refusing by default, and hiding single fields |
| `nextPlayerState(state, actor, action)` | Moves a player between waiting, confirmed and declined, and rejects illegal moves | A state machine. It is the same idea as an `enum` and `switch` in C or Java. |
| `makeFriendCode()` | Creates a random code | Why C's `rand()` is unsafe here, and how to calculate how long guessing takes |

One Linux task also fits: with two test accounts, use `curl` to request one person's data while signed in as the other. Do this for every **S** check about reading or changing data, and keep the script in the repository.

Suggested first one: `calculateStats`, because the worked example already gives you a test.

## 9. What an employer should be able to see

- **Software:** a README with a short demo video, automated tests that run on every change, and this spec.
- **Security:** the access map, the **S** checks as tests, and a short write-up of one flaw you found and fixed.
- **AI use:** `ai-log.md`, with one short entry each time AI helped build or review something that matters: what you asked, what you kept, what was wrong, and how you checked it.

## 10. Limits to know about

Checked against the official pages on 2026-12-28. Recheck before release, because store rules change.

- **TestFlight:** a build works for up to 90 days, and the first build for outside testers [goes through App Review](https://developer.apple.com/help/app-store-connect/test-a-beta-version/overview-of-testflight/).
- **Google Play public release:** a personal developer account created after 13 November 2023 needs [12 testers opted in for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en). Internal testing does not have that requirement.
- **Apple public release:** the app must let people [start deleting their account inside the app](https://developer.apple.com/support/offering-account-deletion-in-your-app). Apps with user content also need [filtering, reporting, blocking and contact details](https://developer.apple.com/app-store/review/guidelines/).
- **Test website:** TestFlight and internal testing limit who gets the phone apps. A website has no such limit, so the server must check invites (F1). Before sign-up opens to anyone, finish the matching list in the backlog.
- **Cost:** TestFlight needs the Apple Developer Program, $99 a year (from the stack comparison).
- **Not checked:** whether the TestFlight review for outside testers would ask for blocking and reporting (both are in the backlog), and whether Apple would accept keeping "[deleted account]" rows and published rulesets after someone deletes their account. Check these before inviting outside testers or going public.

## 11. Build order

Release 1 is now much larger than the first draft, so each step below ends with something that works. If time runs short, stop after a step instead of leaving several half done.

1. `calculateStats`, `scoreResult` and `validateResult`, with tests and no app
2. Accounts with invites, then friends, then the access checks for Friends only
3. Built-in titles, each with a standard ruleset, then record, confirm and view results. **Friends can start testing here.**
4. Stats screen and category scores
5. Adding your own titles and rulesets, then publishing, then the Friends' rulesets filter
6. Drafts and offline recording
7. The Everyone setting, with its access checks
8. Web version, with its own security checks. Start with a small prototype of the cookie sign-in, because nobody has tested it with Expo yet.

Expo builds the phone apps and the web version from one codebase. Open the web version in a browser from step 2 to catch problems early.
