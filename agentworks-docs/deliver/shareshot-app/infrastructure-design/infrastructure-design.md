# Infrastructure Design: shareshot-app

**Live: https://d1bdd8r8jfqkoe.cloudfront.net** (created 2026-12-05, instance `i-0c96576d83538cdc6`). Checked after creation: home, `/leaderboard`, `/api/meta` and a photo return 200; HTTP redirects to HTTPS; admin sign-in works with the SSM password and fails with `admin123`; the instance's port 8000 is not reachable from the internet.

Template: `infra/shareshot.yaml` (CloudFormation). Stack: `shareshot-demo`, region `ap-southeast-1`. Lifetime: about 2 days, then `aws cloudformation delete-stack --stack-name shareshot-demo --region ap-southeast-1`.

Answers: all recommended answers (A) in `deliver/plans/shareshot-app-infrastructure-design-plan.md`, taken from the user's "rồi bạn deploy chưa đưa tôi tên miền" (see audit.md).

## Service mapping

| Component | Service | Settings |
|---|---|---|
| App (FastAPI and the built React site) | EC2 | One `t3.small`, Amazon Linux 2023 (latest AMI from SSM), systemd service `shareshot` on port 8000, user `shareshot` |
| Database | SQLite on EBS | `backend/data/shareshot.db` on a 20 GB encrypted gp3 root volume, deleted with the instance |
| Uploads | EBS | `backend/data/uploads/` on the same volume |
| HTTPS, public address | CloudFront | Default `*.cloudfront.net` certificate, HTTP redirects to HTTPS, `/assets/*` cached (CachingOptimized), everything else not cached (CachingDisabled) with all viewer headers, cookies and query strings forwarded (AllViewer) |
| Network | Default VPC, security group | Port 8000 open only to the CloudFront origin-facing prefix list `pl-31a34658`; no SSH |
| Admin password | SSM Parameter Store | SecureString `/shareshot/admin-password`, random 20 characters, created by the agent without printing it; the instance role can read only this parameter; the seed reads it into `SS_ADMIN_PASSWORD` |
| Remote access | SSM Session Manager | `AmazonSSMManagedInstanceCore` on the instance role |
| Health | CloudFormation creation signal | The instance signals success only after `/api/meta` and `/` answer locally; timeout 25 minutes |

## Code changes for the server

- `backend/app/main.py` serves `frontend/dist` (built site) when it exists, with a fallback to `index.html` for site routes and 404 JSON for unknown `/api` paths. Development is unchanged because `dist/` is not built there.
- `backend/serve.py` reads `SS_HOST` (default `127.0.0.1`; `0.0.0.0` on the server).
- `backend/app/db.py` takes the admin password from `SS_ADMIN_PASSWORD` when set. Test: `test_admin_password_can_come_from_the_environment`.
- Root `package.json` gains `npm run build`. The four required commands are unchanged.

## Decisions

- **EC2 instead of Vercel and Supabase**: keeps SQLite and the disk as `docs/TECH_STACK.md` requires, almost no code change, one stack to delete.
- **CloudFront in front**: HTTPS without a domain or certificate of our own, and the instance is not reachable directly.
- **No backup**: the data is demo data and the stack lives 2 days.
- **Category N/A**: messaging (no queues), shared infrastructure (nothing shared).

## Cost

Estimated 1 to 2 USD for 2 days (instance, 20 GB volume, CloudFront at demo traffic). Not checked against the price list; check the AWS Billing console.
