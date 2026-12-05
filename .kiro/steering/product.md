
# Product

We build our own app on the challenge's rules: Kiro with AgentWorks, the stack and the four commands, the tests, the commits, `SUBMISSION.md`. Ignore the Take Ownership shop in `docs/requirements.md` and the files in `seed/`, and don't edit or delete them. The full requirements are in `agentworks-docs/define/requirements/requirements.md` (version 2).

## What we build

**ShareShot**: people share photos and vote for them with **ShareCoin**, the site's own coin, not real money. The most voted photos lead a leaderboard. Tagline: "Share your shots. Vote with ShareCoin." It runs on one computer. The interface is in English.

- Accounts sign up with an email and a password and get 100 ShareCoin.
- A vote costs 1 ShareCoin. Each account votes for a photo once and can't vote for its own photos. The coin goes to the photo's owner. Voters can download the photo.
- A photo's votes equal the ShareCoin it earned. Its page shows the votes, the voters (emails masked like `an***@gmail.com`) and its rank.
- Anyone signed in shares photos in "My shots".
- One admin account manages photos, vote orders and accounts.

Categories: Objects, Nature, Office, Food (ids `vo-tri`, `thien-nhien`, `van-phong`, `do-an`).

### Pages

| Page | Path | Rubric part |
|---|---|---|
| Explore: hero with search, how it works, top voted, category tiles, gallery | `/` | Store |
| Photo page | `/photo/:id` | Store |
| Leaderboard: podium, all photos ranked, top creators | `/leaderboard` | Store |
| Vote basket, Cast votes, confirmation `SS-000001` | `/basket`, `/vote`, `/votes/:code` | Cart and checkout |
| Sign in, Sign up | `/sign-in`, `/sign-up` | |
| My shots (share and see voters), My votes (download) | `/my-shots`, `/my-votes` | |
| Admin: photos (add, edit, hide), vote orders, accounts | `/admin`, `/admin/votes`, `/admin/accounts` | Admin |

### Rules

- New accounts get exactly 100 ShareCoin. A vote costs 1 ShareCoin; an order's total is its number of photos.
- No voting for your own photo, a photo already voted for, a hidden photo, the same photo twice in one order, or an empty basket.
- The balance must cover the total and never goes below zero.
- ShareCoin is never created or lost by voting. A photo's `coins_earned` always equals its number of voters.
- Checking, moving the ShareCoin and saving the order happen in one transaction.
- The leaderboard ranks visible photos by votes, then by who shared first; creators by votes received.
- Emails are unique, ignoring case. Uploads are JPG or PNG by content, 5 MB at most.

### Sample data

3 accounts (`admin@shareshot.vn`, `minh@shareshot.vn`, `lan@shareshot.vn`) and 8 photos with English titles, 2 per category, from Wikimedia Commons with credits in `backend/sample_images/CREDITS.md`. No votes.

## Look and tone

Use the colors, fonts, surfaces and tone of `docs/BRAND.md`, with the name ShareShot. The layout follows stock photo sites such as iStock: a full-width photo hero with a large search bar, category tiles, a gallery that keeps each photo's proportions. ShareCoin is always shown with its unit, for example "1 ShareCoin". Plain English labels, no exclamation marks.
