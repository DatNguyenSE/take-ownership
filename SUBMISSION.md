# Submission: ShareShot

ShareShot is a site where people share photos and vote for them with ShareCoin, the site's own coin. Every new account gets 100 ShareCoin, a vote costs 1 ShareCoin and goes to the photo's owner, and the most voted photos lead the leaderboard.

## Team

- <Team member 1>
- <Team member 2>

## Live demo

https://d1bdd8r8jfqkoe.cloudfront.net (AWS, CloudFormation stack `shareshot-demo` in `ap-southeast-1`, online for about 2 days). The sample accounts minh and lan work there with the passwords below; the admin password online is different and stored in AWS SSM. Template: `infra/shareshot.yaml`.

## Open the app

```
npm install
npm run seed
npm run dev
```

Then open http://localhost:5173. The API runs on http://127.0.0.1:8000. Run `npm run seed` once if the database was created by an earlier version; it loads the English sample photos.

| Page | URL |
|---|---|
| Explore | `/` |
| Photo page | `/photo/:id` |
| Leaderboard | `/leaderboard` |
| Vote basket, Cast votes | `/basket`, `/vote` |
| Confirmation | `/votes/:code` |
| Sign in, Sign up | `/sign-in`, `/sign-up` |
| My shots (share photos), My votes | `/my-shots`, `/my-votes` |
| Admin: photos, vote orders, accounts | `/admin`, `/admin/votes`, `/admin/accounts` |

### How it maps to the challenge

| Challenge part | In ShareShot |
|---|---|
| Store | Explore, photo page, search, category filter, leaderboard |
| Cart and checkout | Vote basket, Cast votes with balance checks, confirmation code |
| Admin | Photos (add, edit, hide), vote orders, accounts |
| Rule tests | Balances, double votes, own photos, hidden photos, uploads, leaderboard order |

### Sample accounts

| Email | Password | Role |
|---|---|---|
| `admin@shareshot.vn` | `admin123` | Admin |
| `minh@shareshot.vn` | `minh123` | Creator of 4 sample photos |
| `lan@shareshot.vn` | `lan123` | Creator of 4 sample photos |

`npm run seed` resets to these accounts and the 8 sample photos, and deletes every vote, new account and uploaded file. `npm test` runs Vitest, pytest and the Playwright test on their own database and upload folder, also while `npm run dev` is running.

## Extras built

- Leaderboard with gold, silver and bronze, plus a top creators table and a "Top voted" block on the home page.
- Anyone can share photos in "My shots" and see who voted for each one.
- The vote basket survives a browser refresh (kept per account in `localStorage`).
- Email format check in the browser and on the server.
- Admin can hide a photo; it leaves Explore and the leaderboard, and voters can still download it.
- Admin accounts table with balances, shots shared and votes cast.

## Not finished

- No taking back a vote, refunds, price changes, photo deletion, password reset or email verification (out of scope).
- No sorting other than the leaderboard.
- No watermark: everyone sees the same image; voting adds the download button.

## Extra setup

None beyond `docs/TECH_STACK.md`: Node.js 22.12 or later, uv, and Google Chrome for the Playwright test. Sample photos are from Wikimedia Commons; authors and licences are in `backend/sample_images/CREDITS.md`.
