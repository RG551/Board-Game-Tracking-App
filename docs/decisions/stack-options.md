# Stack options (checked 28 December 2026)

Status: decided by R on 28 December 2026. App: Expo with TypeScript. Backend: Supabase.
Recommendation: **Expo with TypeScript** for the app, and **Supabase** for the backend.
Updated the same day for the new scope: a web version, offline drafts, per-category scores and test releases only. The recommendation did not change, and the case for Expo got stronger.
Lines marked *(guess)* are judgment, not something a source states.

## Decision 1: app framework

| | Expo + React Native + TypeScript (recommended) | Flutter + Dart |
|---|---|---|
| What it is | TypeScript code that drives native iOS and Android UI. Expo adds the build tools and device libraries. | Google's UI toolkit. It draws its own UI from Dart code. |
| Cost | Free tools. The free cloud build plan includes up to 15 iOS builds [1]. | Free tools. |
| Web version | The same components render as normal web page elements, and most device libraries cover web too [20]. | Works, and Flutter's docs call it suited to app-like sites but not text-heavy ones [21]. |
| Offline drafts | A local SQLite database, with web listed as supported after extra setup [22]. | The docs describe saving locally first, then syncing [23]. |
| Sharing test releases | Cloud builds go to TestFlight without a Mac [1]. | The same, but the official build setup assumes a Mac [3]. |
| Testing on Android | Scan a QR code with the Expo Go app. | Install over USB. |
| Testing on iPhone | Expo Go needs no Mac, but see "Unsure" below. A custom build needs a Mac, or the paid Apple program with cloud builds [2]. | The official setup assumes a Mac with Xcode. A free Apple account is enough for testing [3]. |
| Security learning | Token storage, untrusted clients and npm supply chain risk. TypeScript also carries over to web security. *(guess)* | The same mobile topics, with less carryover to web work. *(guess)* |
| How much you would understand | The language is quick to pick up. React's state and re-render model is the new part. *(guess)* | Dart's classes and static types will feel close to Java. The widget model is the new part. *(guess)* |

## Decision 2: backend for accounts and shared data

| | Supabase (recommended) | Your own Java API |
|---|---|---|
| What it is | A hosted Postgres database with login and an API included. | Spring Boot and Postgres on a Linux server you run. |
| Cost | $0. 500 MB database, 50,000 monthly users, and a pause after 1 week of inactivity. Pro starts at $25 a month [4]. | $6 a month for 1 GB of memory or $12 for 2 GB at DigitalOcean [5]. I would expect to need 2 GB *(guess)*. A domain is extra. |
| Security learning | Write access rules in SQL and prove them with tests that act as different users [6]. | Write the login, access checks, rate limits, TLS setup, patching, backups and logging. |
| What you would not write | Password storage, login tokens and server patching. | Very little, so mistakes there are yours too. |
| Uses what you know | SQL is probably new. Little Java or Linux. | Java and Linux directly. |
| Web version | The same access rules serve web and phones. Hiding the web login from page scripts needs a small server piece of your own (see below). | You also configure which websites may call the API (CORS). |
| Offline drafts | Drafts stay on the device and upload later. You write that part. | The same. |
| Time to a working app | Shorter. *(guess)* | Longer, because it is a second codebase. *(guess)* |

Both use Postgres, so moving from Supabase to a Java API later keeps the tables and most SQL. Login would need more rework. *(guess)*

### What the new scope adds, whichever you pick

- **Offline drafts:** give each draft a unique ID on the device, so a retried upload cannot create the same result twice. The server must check an uploaded draft like any other input.
- **Web login:** Expo's encrypted storage, SecureStore, does not list web as supported [24]. A login token kept in browser storage can be stolen by a script injected into the page (cross-site scripting, or XSS). Player-added game titles are one place an attacker would try this.
- **What that costs with each backend:** the stronger pattern is an HttpOnly cookie, which page scripts cannot read. OWASP advises against keeping session IDs in browser storage [26].
  - **Supabase** keeps tokens in browser storage by default, and its guide calls HttpOnly "not necessary" because its browser code needs the refresh token [27]. I found no built-in way around that. You would write a few server endpoints that hold the login and pass requests to Supabase as that user, so the database rules still apply. Expo API routes can hold them in the same TypeScript project [28], and Expo Hosting's free plan includes 100,000 requests a month [29]. That this design fits together is my reading of the docs, not something I built.
  - **Java API** can set that cookie itself, with no extra piece.
  - Either way, cookies need protection against cross-site request forgery (CSRF), where another site makes the browser send a request as you.
  - **Fallback on Supabase:** browser storage with short access tokens. Refresh tokens never expire, and limits on session length need the $25 a month Pro plan [30]. On the free plan a stolen session could therefore stay usable until it is revoked.
- **Category scores:** Postgres can store each game's categories as rows, so this does not favor either backend. *(guess)*

### Who can read or change data, and how it could be abused

Each player chooses who sees their results, and friends only is the default.

| | Supabase | Java API |
|---|---|---|
| Where access is decided | Rules inside the database | Your Java code |
| Who can read a result | Its players, plus whoever their visibility setting allows | The same |
| Who can change a result | The person who recorded it | The same |
| Likeliest mistake | A table without rules, which anyone holding the public app key may be able to read or write [7] | An endpoint that skips the ownership check, so changing an ID shows a stranger's data |
| Worst leaked secret | The secret key, which bypasses every rule [8] | The server's login or database password |

## Neon test (28 December 2026)

Neon is a third backend option: hosted Postgres with login and SQL access rules, like Supabase. Its free projects do not pause for inactivity.

Setup: a temporary Neon project, an Expo SDK 58 app, and `@neon/neon-js` 0.10.4. The web test ran in Chromium. The phone test ran the real login library with phone-style requests from a computer. **No real phone, simulator or Safari was used.**

| Check | Result |
|---|---|
| Builds for web, Android and iOS | Pass |
| Web: sign up, stay signed in after a reload, save a result, sign out | Pass, with no workaround |
| Web: long-lived login hidden from page scripts | Pass (HttpOnly cookie). A script can still get a short-lived access token. |
| Phone: email login with the standard Better Auth setup for Expo | **Fail.** Neon answered "Origin header is required". |
| Phone: the same, sending Neon's own address as the origin | Pass, including staying signed in after an app restart |
| Phone: Google login returning straight to the app | **Fail.** Neon rejected the app's own link address. |
| Phone: Neon's own library | Inconclusive. The test lacked a phone's built-in cookie storage. |
| Access rules: a second user reading, changing or forging the first user's result | All blocked |

- The phone workaround is not in Neon's documentation for Expo, so it could stop working after an update.
- Neon's Capacitor guide (another way to build phone apps) sends a trusted origin in the same way, and uses a web page to bounce Google login back to the app: https://neon.com/guides/capgo-capacitor-neon
- Safari is a risk because Neon's login cookie comes from a different site than your web app.
- Access tokens last 15 minutes and still worked after sign-out in this test.

## Where older advice is wrong

- **Expo version:** use SDK 58, the documented latest [9]. SDK 59 was announced as a beta on 16 December [10].
- **Expo Go:** many tutorials say to scan the code and go. On iPhone it now needs an Expo login on both the phone and the computer [11]. The store version supports only one SDK [12]. Expo recommends moving to a development build, which is your own copy of the test app, for a real project [13].
- **Supabase keys:** tutorials use `anon` and `service_role` keys. Supabase is deprecating them in early 2027. Use the publishable key in the app, and never ship a secret key [8].
- **Flutter:** version 3.50 deprecated the built-in Material and Cupertino imports that most tutorials use [14].
- **Spring Boot:** free support for 4.0 ends on 31 December 2026. Start on 4.2 [15].

## Unsure

Expo's sources disagree about Expo Go on a physical iPhone. Its beginner tutorial says to install it and sign in with a free account [16]. An Expo article from 7 October says iPhones need a paid Apple membership and TestFlight [1]. SDK 58 came out after that article, and a third-party guide updated on 9 December says the store version now supports it [17]. Installing Expo Go on an iPhone and opening a blank SDK 58 project would settle it. This matters less now, because sharing test releases on iPhone needs the paid membership anyway.

## Costs that apply either way

- Apple Developer Program: $99 a year, needed for TestFlight, so test releases to friends on iPhone require it [2]. A free Apple account only covers your own devices.
- Google Play: $25 once [18]. An internal test allows up to 100 testers [25]. A new personal account also needs 12 testers for 14 days in a row before public release [19].

## Terms

- **Row Level Security (RLS):** rules attached to a database table that decide which rows each user can read or change.
- **Publishable key:** a key that identifies the app, not a user. It is safe to expose only when RLS is on.
- **TestFlight:** Apple's way to give test versions to other people.

## Sources

1. https://expo.dev/articles/testing-and-previewing/test-ios-app-without-mac
2. https://expo.dev/blog/apple-developer-program-explained-free-vs-paid
3. https://docs.flutter.dev/platform-integration/ios/setup
4. https://supabase.com/pricing
5. https://www.digitalocean.com/pricing/droplets
6. https://supabase.com/docs/guides/database/postgres/testing-row-level-security
7. https://supabase.com/docs/guides/database/postgres/row-level-security
8. https://supabase.com/docs/guides/getting-started/api-keys
9. https://docs.expo.dev/versions/latest/
10. https://expo.dev/sdk/59
11. https://expo.dev/changelog/expo-go-57-login
12. https://expo.dev/changelog/sdk-58
13. https://expo.dev/blog/expo-go-vs-development-builds
14. https://flutter.dev/blog/whats-new-in-flutter-3-50
15. https://endoflife.date/spring-boot
16. https://docs.expo.dev/tutorial/create-your-first-app/
17. https://www.muhammadhuzaifa.com/blog/fix-project-incompatible-with-this-version-of-expo-go
18. https://support.google.com/googleplay/android-developer/answer/6112435?hl=en
19. https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
20. https://docs.expo.dev/workflow/web/
21. https://docs.flutter.dev/platform-integration/web/faq
22. https://docs.expo.dev/versions/latest/sdk/sqlite/
23. https://docs.flutter.dev/app-architecture/design-patterns/offline-first
24. https://docs.expo.dev/versions/latest/sdk/securestore.md
25. https://support.google.com/googleplay/android-developer/answer/9845334?hl=en
26. https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html (cited from the access map work, not reread here)
27. https://supabase.com/docs/guides/auth/server-side/advanced-guide
28. https://docs.expo.dev/develop/authentication/
29. https://expo.dev/pricing
30. https://supabase.com/docs/guides/auth/sessions
