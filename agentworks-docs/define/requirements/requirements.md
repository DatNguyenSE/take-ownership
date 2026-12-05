# Requirements: ShareShot, share photos and vote with ShareCoin

Detail level: Lean. Version 2, after the change on 2026-12-05 (`change-share-vote-questions.md`, all answers A). Version 1 (photo shop, Vietnamese labels) is in git at commit `91c2acb`.

Sources: the user's messages in `agentworks-docs/audit.md` and the answers in `requirement-verification-questions.md`, `requirement-clarification-questions.md`, `requirement-clarification-questions-2.md` and `change-share-vote-questions.md`.

## Intent check

- **User request**: a site where people share photos and vote for them, with a leaderboard of the most voted photos. Voting costs ShareCoin, the site's own coin, not real money. Every new account gets 100 ShareCoin. The interface is in English. It still follows the challenge rubric: store, cart and checkout, admin, data, tests, interface, the four npm commands, docs and commits.
- **Request type**: Enhancement of the existing ShareShot code.
- **Scope estimate**: Multiple components: wording across backend and frontend, sample data, a new leaderboard.
- **Complexity estimate**: Simple to moderate. The purchase logic stays; a vote is a purchase renamed.

## Decisions

| Topic | Decision | Source |
|---|---|---|
| Names | **ShareShot**, coin **ShareCoin**, tagline "Share your shots. Vote with ShareCoin." | Change Q6 A |
| Language | English everywhere: interface, server messages, sample photo titles and descriptions, steering. `docs/` and `seed/` untouched | Change Q5 A |
| Recipe idea | Dropped | Change Q1 A |
| Vote | Costs 1 ShareCoin, once per account per photo, not on your own photo. The coin goes to the photo's owner. A voter can download the photo. Votes on a photo = ShareCoin it earned | Change Q2 A |
| Basket | The cart becomes the **vote basket**; checkout becomes **Cast votes**, with a confirmation code `SS-000001` | Change Q3 A |
| Leaderboard | Top photos by votes with ranks and gold, silver, bronze for the first three; top creators by votes received; a "Top voted" block on the home page. Ties: the photo shared first ranks higher | Change Q4 A |
| Categories | Objects, Nature, Office, Food | Q3 A, translated |
| Everything else | As in version 1: email and password sign-up, 100 ShareCoin to start, no fee, sharing in "My shots", one admin account, uploads JPG or PNG up to 5 MB, 8 licensed sample photos, masked emails on public pages, addons off | Earlier answers |

## Functional requirements

### Accounts
- **FR-1 Sign up**: email and password required; email like `name@domain.com` and unused (ignoring case). Empty or invalid fields show an error under the field and nothing is saved. New accounts get 100 ShareCoin and are signed in.
- **FR-2 Sign in and out** with email and password. Wrong details show "Wrong email or password." Signing in survives a refresh.
- **FR-3 Header**: site name, links (Explore, Leaderboard, and when signed in: My shots, My votes, Admin for the admin), number of photos in the vote basket, ShareCoin balance and email, or Sign in and Sign up.

### Explore (store)
- **FR-4 Home**: hero that says what the site is (share photos, vote with ShareCoin, leaderboard), search by title ignoring case, filter by category, popular searches, category tiles, a "Top voted" block with the top 3 and a link to the leaderboard, and the gallery. Each photo shows the image, title, category, price "1 ShareCoin", owner (masked email) and votes. Your own photos say "Your shot", photos you voted for say "Voted".
- **FR-5 Photo page**: large photo, title, description, category, cost of a vote, owner, ShareCoin earned, votes, rank on the leaderboard, voters (masked), and "Add to vote basket", "Download", "Your shot" or "Sign in to vote".

### Vote basket and casting votes (cart and checkout)
- **FR-6 Vote basket**: photos in the basket, remove each, total ShareCoin, current balance. A photo is in the basket at most once. The basket survives a refresh.
- **FR-7 Cast votes**: photos, total, balance now and after, "Cast votes" button, no input fields. An empty basket, your own photo, a photo already voted for, a hidden photo or too few ShareCoin gives a clear error and records nothing.
- **FR-8 Confirmation**: code `SS-000001`, ShareCoin spent, new balance, the photos with download buttons, link to the leaderboard. The basket empties.
- **FR-9 My votes**: photos you voted for, newest first, with download.

### My shots (sharing)
- **FR-10 Share a photo**: upload JPG or PNG up to 5 MB, title (required), category (required), description (optional). It appears in Explore at once.
- **FR-11 My shots**: your photos with votes, ShareCoin earned and full voter emails; your total.

### Leaderboard
- **FR-12 Leaderboard page**: photos ranked by votes, then by who shared first; gold, silver, bronze for ranks 1 to 3; each row shows rank, image, title, owner, category and votes. A second table ranks creators by total votes received, with their number of shots. Hidden photos are left out.

### Admin
Only the admin account. Others see "You don't have access to this page", and admin API calls return 403.
- **FR-13 Photos**: table with thumbnail, title, category, owner, votes, ShareCoin, shown or hidden; add (upload, owner is admin) and edit title, category, description, hidden. Hidden photos leave Explore and the leaderboard and can't get votes; voters can still download them.
- **FR-14 Vote orders**: table, newest first, with code, voter, number of photos, total ShareCoin, date.
- **FR-15 Accounts**: table with email, balance, shots shared, votes cast, admin or not.

## Rules (with pytest tests)

- **R-1**: a new account has exactly 100 ShareCoin.
- **R-2**: a vote costs 1 ShareCoin; an order's total is its number of photos, computed by the server.
- **R-3**: no voting for your own photo, a photo already voted for, a hidden photo, the same photo twice in one order, or an empty basket.
- **R-4**: the balance must cover the total and never goes negative.
- **R-5**: ShareCoin is neither created nor lost by voting. A photo's votes always equal its ShareCoin earned.
- **R-6**: checking, moving ShareCoin and saving the order happen in one transaction.
- **R-7**: emails are unique ignoring case.
- **R-8**: uploads are JPG or PNG by content, 5 MB at most.
- **R-9**: the leaderboard orders photos by votes, then by earlier share; creators by total votes received; hidden photos are left out.

## Sample data

`backend/sample_data.json`: the admin and two creators (100 ShareCoin each), 8 photos (2 per category, 4 per creator) with English titles and descriptions. Files and credits in `backend/sample_images/`. No votes. Sample sign-in details in `SUBMISSION.md`. `npm run seed` restores this and deletes every vote, new account and upload.

## Non-functional requirements

Unchanged from version 1: stack and the four commands of `docs/TECH_STACK.md`, SQLite through SQLAlchemy Core, data survives a restart, runs offline except Google Fonts, tests on their own database and upload folder, no console errors, `docs/BRAND.md` look with the name ShareShot and English labels, ShareCoin always shown with its unit, masked emails on public pages, hashed passwords.

## Out of scope

Real money, buying ShareCoin, email verification, password reset, watermarks, refunds or taking back a vote, deleting photos, changing the price, dark mode, phone layout, deployment, the recipe idea.

## Success criteria

1. `npm install` then `npm run dev` starts the app, and the home page shows the 8 sample photos with the right image, title, category, price and owner, and says the site is for sharing and voting.
2. Search by title and filter by category give the right results.
3. A new account gets 100 ShareCoin, adds photos to the vote basket, casts votes and sees the code. The voter's balance goes down, the owner's goes up, the photo's votes go up, the order shows in admin, and the leaderboard order changes.
4. No voting with too few ShareCoin, for your own photo or twice for the same photo.
5. People share photos in "My shots"; the admin adds and edits photos. Explore and the leaderboard show the change at once.
6. Every change survives a restart; `npm run seed` brings back the sample data.
7. `npm test` passes, with tests for balances, double votes, own photos and the leaderboard order. No console errors.
8. The interface follows `docs/BRAND.md` with the name ShareShot.
