# Backlog

Ideas that are not in release 1. Nothing here is promised. To move one into [spec.md](spec.md), R approves it and decides what it replaces.

For each new idea, write one line on what it does, and one on who could read, change or abuse its data.

## Likely for release 2

| Idea | Why it is worth doing | Watch out for |
|---|---|---|
| Head-to-head stats between two friends | Probably the most fun stat | Must use only results both people confirmed |
| Push notification when a result needs confirming | Fewer results left waiting | Names on a lock screen |
| Send drafts automatically, and edit sent results offline | No tap needed after a game with poor signal | Two edits to the same result can conflict, and a result could be sent before you check it |
| Show the most used rulesets first, or let players rate them | Good rulesets are easier to find | Fake accounts could push one up |
| Stats by score category, such as average eggs | Makes the category scores pay off | Only results with category scores count, and different rulesets must not be mixed. Must not count hidden players. |

## Later

| Idea | Watch out for |
|---|---|
| Search for players set to Everyone | Makes it easy to collect a list of all users |
| Merge duplicate titles | R would do it with a script. It must not change saved results. |
| Drafts shared between your devices | Drafts would be stored on the server, so they need access rules |
| Team games | Changes how wins are stored |
| BoardGameGeek lookup for titles | Its data service appears to need registration and a token now. Not confirmed, because its page would not load. Read its terms first. A token must stay on the server, not in the app. |
| Skill rating, such as Elo | People can agree false results to raise a rating |
| Groups or leagues | Needs roles, so many more access rules |
| Photos of the table | Location hidden in photo files, storage cost, moderation |
| Export my data | Must export only your own data |
| Two-step sign-in or passkeys | Account recovery becomes the weak point |
| Merge a guest's old results into a new account | Someone could claim another person's history |

## Needed before sign-up opens to anyone

R plans to open sign-up after testing. Do these first:

- Report a user, title or ruleset, block a user, and filter offensive names
- Limits on how fast someone can sign up, load profiles or publish
- Tell testers who chose Everyone that strangers will be able to see their profile, before it happens
- A privacy policy and published contact details

## Also needed before a public store release

- A web link where people can request account deletion, which Google Play requires
- 12 Google Play testers for 14 days, if the developer account is a new personal one
- Recheck the store rules in section 10 of the spec
