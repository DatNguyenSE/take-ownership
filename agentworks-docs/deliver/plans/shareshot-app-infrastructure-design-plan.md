# Infrastructure Design Plan: shareshot-app

Stage added mid-flow at the user's request ("DEPLOY ...", then "CloudFormation đi"). Goal: put ShareShot online for about 2 days with AWS CloudFormation, then delete it. Functional Design and NFR Design were skipped; the inputs are `define/requirements/requirements.md` (version 2), `define/codebase-analysis/architecture.md` and `deploy-questions-2.md` (Q1 answered: CloudFormation).

Facts checked on 2026-12-05 (read-only AWS calls): account `631245465018`, region `ap-southeast-1`, default VPC `vpc-0a9d4f80b37779638`, CloudFront origin-facing prefix list `pl-31a34658`, latest Amazon Linux 2023 AMI `ami-099461df1174192cf` (the template resolves it at deploy time).

## Plan
- [x] Step 1: read requirements, architecture and the deploy answers
- [x] Step 2: map components to AWS services (below)
- [x] Step 3: questions for each category (below)
- [x] Step 4: collect answers
- [x] Step 5: write `infrastructure-design.md` and `deployment-architecture.md`
- [ ] Step 6: approval

## Proposed mapping

| Component | Local today | Online for 2 days |
|---|---|---|
| Frontend (React, Vite) | Vite dev server, port 5173 | Built once (`vite build`) and served by the backend from `frontend/dist` |
| Backend (FastAPI, uvicorn) | Port 8000 on 127.0.0.1 | One EC2 `t3.small`, Amazon Linux 2023, systemd service on port 8000 |
| Database (SQLite) | `backend/data/shareshot.db` | Same file on the instance's 20 GB gp3 EBS disk |
| Uploads | `backend/data/uploads/` | Same folder on the EBS disk |
| HTTPS and public address | none | CloudFront distribution in front of the instance, default `*.cloudfront.net` certificate |
| Admin password | `admin123` from `sample_data.json` | Read at seed time from an SSM SecureString `/shareshot/admin-password` that you create; never in the template, repo or chat |
| Remote access | none | No SSH port; SSM Session Manager through the instance role |

## Questions

Answer A is my recommendation for each. "A hết" accepts all of them.

## Question 1: Deployment Environment
One environment only?

A) Yes: one stack `shareshot-demo` in `ap-southeast-1`, deleted after about 2 days with `aws cloudformation delete-stack --stack-name shareshot-demo`

B) Also a second test stack

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")

## Question 2: Compute Infrastructure
Instance size and scaling?

A) One `t3.small` (2 vCPU, 2 GB), no auto scaling. SQLite allows one writer, so one instance is the right size for a demo.

B) `t3.micro` to save cost (1 GB memory may be too small to build the frontend)

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")

## Question 3: Storage Infrastructure
Where do data and uploads live, and what happens to them at the end?

A) SQLite file and uploads on the instance's EBS disk. Deleting the stack deletes them; no backup.

B) Same, plus an EBS snapshot before deleting

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")

## Question 4: Messaging Infrastructure
N/A: the app has no queues or background jobs. Nothing to answer.

## Question 5: Networking Infrastructure
How is the app reached?

A) Only through CloudFront (HTTPS, HTTP redirects to HTTPS). The security group opens port 8000 only to CloudFront's origin-facing prefix list `pl-31a34658`, so the instance can't be reached directly. `/assets/*` is cached; everything else, including `/api`, is not cached and forwards cookies.

B) Open port 80 on the instance directly, no CloudFront (plain HTTP)

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")

## Question 6: Monitoring Infrastructure
How much monitoring for 2 days?

A) Basic: the stack only reports success once `/api/meta` answers on the instance (CloudFormation creation signal); app logs in journald, read through Session Manager; default EC2 metrics. No alarms.

B) Also a CloudWatch alarm that emails you if the instance check fails

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")

## Question 7: Shared Infrastructure
N/A: nothing is shared with other apps; the stack creates its own security group, role and distribution in the default VPC.

## Question 8: Source code
Where does the instance get the code?

A) It clones the public repo `https://github.com/DatNguyenSE/take-ownership.git`, branch `main`, at creation. You push every commit first.

B) Another repo or branch (write it after [Response]:)

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")

## Question 9: Consent to create billable resources
Create the stack in account `631245465018`, region `ap-southeast-1` (estimated 1 to 2 USD for 2 days; check the AWS price list)?

A) Yes. After the template is written and validated, I push, create the SSM parameter myself, then the agent runs `aws cloudformation deploy`.

B) No. Write the template and the guide only; I run everything myself.

X) Other (please describe after [Response]: tag below)

[Response]: A (interpreted from chat: "ròi bạn deploy chưa đưa tôi tên miền")
