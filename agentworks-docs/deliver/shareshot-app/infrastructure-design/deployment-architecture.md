# Deployment Architecture: shareshot-app

```
+-----------+   HTTPS    +--------------------+
|  Browser  | ---------> |     CloudFront     |
+-----------+            | *.cloudfront.net   |
                         +--------------------+
                                   |
                                   | HTTP, port 8000
                                   | (CloudFront prefix list only)
                                   v
+-------------------------------------------------+
| EC2 t3.small, Amazon Linux 2023, default VPC    |
|                                                 |
|  systemd: shareshot                             |
|  uvicorn + FastAPI  ->  /api/*                  |
|                     ->  frontend/dist (site)    |
|                                                 |
|  EBS 20 GB gp3: shareshot.db, uploads           |
+-------------------------------------------------+
        |                              ^
        | at setup: read admin         | Session Manager
        | password                     | (no SSH)
        v                              |
+---------------------------+   +--------------+
| SSM Parameter Store       |   |  You (CLI)   |
| /shareshot/admin-password |   +--------------+
+---------------------------+
```

Text alternative: the browser connects over HTTPS to CloudFront. CloudFront forwards to the EC2 instance on port 8000; the security group accepts only CloudFront's origin-facing addresses. On the instance, systemd runs uvicorn with FastAPI, which answers `/api/*` and serves the built site from `frontend/dist`. The SQLite database and uploads sit on the instance's 20 GB EBS volume. During setup the instance reads the admin password from SSM Parameter Store. You can open a shell through Session Manager; there is no SSH.

## Setup on the instance (user data)

1. Install git, tar, xz, aws-cfn-bootstrap; Node.js 22.20.0 from nodejs.org; uv from astral.sh.
2. Clone `https://github.com/DatNguyenSE/take-ownership.git` (branch `main`) into `/home/shareshot/app`.
3. `npm ci` (its postinstall runs `uv sync`) and `npm run build`.
4. Seed with `SS_ADMIN_PASSWORD` from SSM.
5. Start the `shareshot` systemd service on `0.0.0.0:8000`.
6. Signal CloudFormation once `/api/meta` and `/` answer. Log: `/var/log/shareshot-setup.log`.

## Operate for 2 days

- Admin password: `aws ssm get-parameter --name /shareshot/admin-password --with-decryption --query Parameter.Value --output text --region ap-southeast-1`
- Shell on the instance: `aws ssm start-session --target <InstanceId> --region ap-southeast-1`
- Delete everything: `aws cloudformation delete-stack --stack-name shareshot-demo --region ap-southeast-1`, then `aws ssm delete-parameter --name /shareshot/admin-password --region ap-southeast-1`
