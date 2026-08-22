# Dr. Denny Eddie — Content Creator Portfolio

[![CI/CD Pipeline](https://github.com/jpica11/des-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/jpica11/des-portfolio/actions/workflows/ci.yml)
[![Pull Request Checks](https://github.com/jpica11/des-portfolio/actions/workflows/pr.yml/badge.svg)](https://github.com/jpica11/des-portfolio/actions/workflows/pr.yml)

A full-stack content platform and CMS for Dr. Denny Eddie — a PhD materials scientist, published children's author, and positivity content creator. The site showcases his blog, short-form content, and published works, with a focus on themes like overcoming a stutter and living with a positive mindset.

---

## Project Layout

```
.
├── client/                  # React frontend (Vite)
│   ├── index.html
│   └── src/
│       ├── App.tsx          # Root component and router
│       ├── components/      # Shared UI components
│       │   ├── admin/       # Admin-only layout and route guard
│       │   └── ui/          # shadcn/ui component library
│       ├── hooks/           # Custom React hooks
│       ├── lib/             # Utilities, query client, fonts
│       └── pages/           # Route-level page components
│           └── admin/       # Admin dashboard pages
│
├── server/                  # Express backend
│   ├── index.ts             # Entry point — starts HTTP server
│   ├── routes.ts            # All REST API routes
│   ├── auth.ts              # Passport.js session auth
│   ├── chat.ts              # WebSocket server (admin chat)
│   ├── db.ts                # PostgreSQL connection
│   ├── storage.ts           # Storage interface + MemStorage fallback
│   ├── dbStorage.ts         # DatabaseStorage implementation
│   └── vite.ts              # Vite dev middleware (development only)
│
├── shared/
│   └── schema.ts            # Drizzle ORM schema + Zod validators
│
├── terraform/               # AWS infrastructure as code
│   ├── main.tf              # Provider and backend config
│   ├── variables.tf         # Input variable declarations
│   ├── vpc.tf               # VPC, subnets, security groups
│   ├── rds.tf               # RDS PostgreSQL instance
│   ├── ecr.tf               # ECR container registry
│   ├── ecs.tf               # ECS Fargate cluster and service
│   ├── alb.tf               # Application Load Balancer
│   ├── dns.tf               # Route 53 records and ACM certificate
│   ├── s3.tf                # S3 uploads bucket + CloudFront CDN
│   ├── iam.tf               # IAM roles and policies
│   ├── secrets.tf           # Secrets Manager entries
│   ├── outputs.tf           # Terraform outputs
│   └── terraform.tfvars.example  # Variable template (copy to .tfvars)
│
├── uploads/                 # Local file uploads (dev only; S3 in prod)
├── Dockerfile               # Multi-stage production container build
├── .dockerignore
├── drizzle.config.ts        # Drizzle Kit config
├── vite.config.ts           # Vite build config
├── tailwind.config.ts
└── tsconfig.json
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Backend | Node.js, Express, Passport.js (local strategy) |
| Database | PostgreSQL via Drizzle ORM |
| Real-time | WebSocket (`ws`) for admin chat |
| File uploads | Local disk (dev) / S3 + CloudFront (prod) |
| Auth | Session-based with `express-session` |

---

## Running Locally

### Prerequisites

- Node.js 20+
- PostgreSQL 14+

### 1. Install and start PostgreSQL (macOS)

The easiest way is via [Homebrew](https://brew.sh):

```bash
brew install postgresql@16
brew services start postgresql@16
```

Once running, create the database:

```bash
createdb portfolio
```

Verify it's working:

```bash
psql -d portfolio -c '\conninfo'
```

By default on macOS, Homebrew Postgres allows passwordless connections for your local user via Unix socket. Your connection string will be:

```
postgresql://localhost/portfolio
```

If you've set a password for your Postgres user, use:

```
postgresql://your_username:your_password@localhost:5432/portfolio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://localhost/portfolio
SESSION_SECRET=any-random-string-for-local-dev
NODE_ENV=development
```

### 4. Push the database schema

```bash
npm run db:push
```

This uses Drizzle Kit to create all tables in your database.

### 5. Start the development server

```bash
npm run dev
```

The app runs at **http://localhost:5000**. The Express server serves both the API and the Vite dev server (with HMR) from the same port.

### Default admin credentials

The app seeds two admin accounts on first startup:

| Username | Password |
|---|---|
| `admin` | `Admin123!` |
| `manager` | `Manager456!` |

Change these immediately after first login via **Admin → Settings → Change Password**.

---

## Building for Production

```bash
npm run build
```

This produces:
- `dist/public/` — compiled React app (served as static files)
- `dist/index.js` — bundled Express server

Run the production build locally:

```bash
NODE_ENV=production DATABASE_URL=... SESSION_SECRET=... node dist/index.js
```

---

## Deploying to AWS

### Architecture Overview

```
Internet
   │
   ▼
Route 53 (DNS)
   │
   ▼
ACM Certificate (TLS)
   │
   ▼
Application Load Balancer  ──── S3 (ALB access logs)
   │
   ▼
ECS Fargate (private subnet)
   │         │
   ▼         ▼
RDS       S3 Uploads ──── CloudFront CDN
PostgreSQL
```

**Resources provisioned by Terraform:**

| Resource | Purpose |
|---|---|
| VPC + subnets | Isolated network with public/private tiers |
| NAT Gateway | Outbound internet for private subnets |
| ECR | Docker image registry |
| ECS Fargate | Runs the containerised app |
| RDS PostgreSQL | Persistent database |
| ALB | HTTPS load balancer with HTTP→HTTPS redirect |
| ACM | TLS certificate (DNS-validated) |
| Route 53 | A/AAAA alias records pointing to the ALB |
| S3 (uploads) | Replaces local `/uploads` directory |
| CloudFront | CDN in front of the uploads bucket |
| Secrets Manager | `DATABASE_URL` and `SESSION_SECRET` |
| IAM | Least-privilege roles for ECS tasks |
| CloudWatch Logs | Container log retention (30 days) |

---

### Prerequisites

- [Terraform](https://developer.hashicorp.com/terraform/install) >= 1.5
- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) configured with credentials that have sufficient permissions
- [Docker](https://docs.docker.com/get-docker/) for building and pushing images
- A **Route 53 hosted zone** already created for your domain

---

### Step 1 — Configure Terraform variables

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` and fill in all values. At minimum you need:

- `domain_name` — your domain (must have a Route 53 hosted zone)
- `db_password` — strong password for RDS
- `session_secret` — random secret (`openssl rand -hex 32`)

> **Never commit `terraform.tfvars` to version control.** It contains secrets.

---

### Step 2 — Provision infrastructure

```bash
cd terraform
terraform init
terraform plan   # review what will be created
terraform apply
```

The first `apply` takes ~10–15 minutes (RDS and ACM certificate validation are the slow parts).

After it completes, note the outputs:

```bash
terraform output ecr_repository_url   # needed for Step 3
terraform output app_url              # your live URL
```

---

### Step 3 — Build and push the Docker image

```bash
# Authenticate Docker with ECR
aws ecr get-login-password --region us-east-1 \
  | docker login --username AWS --password-stdin <ecr_repository_url>

# Build the image
docker build -t portfolio-app .

# Tag and push
docker tag portfolio-app:latest <ecr_repository_url>:latest
docker push <ecr_repository_url>:latest
```

Replace `<ecr_repository_url>` with the value from `terraform output ecr_repository_url`.

---

### Step 4 — Run database migrations

Force a new ECS task deployment so the container starts with the latest image:

```bash
aws ecs update-service \
  --cluster portfolio-production \
  --service portfolio-service \
  --force-new-deployment \
  --region us-east-1
```

To run `db:push` against the production database, connect via an EC2 bastion or AWS Systems Manager Session Manager to a host in the private subnet, then run:

```bash
DATABASE_URL="<your-rds-connection-string>" npm run db:push
```

---

### Step 5 — Update the app (subsequent deploys)

```bash
# Rebuild and push a new image
docker build -t portfolio-app .
docker tag portfolio-app:latest <ecr_repository_url>:latest
docker push <ecr_repository_url>:latest

# Force ECS to pull the new image
aws ecs update-service \
  --cluster portfolio-production \
  --service portfolio-service \
  --force-new-deployment \
  --region us-east-1
```

---

### Updating the S3 upload integration

The app stores uploaded files in S3 in production and falls back to local disk in development. No code changes are needed — the behaviour is controlled entirely by environment variables:

| Variable | Effect |
|---|---|
| `S3_BUCKET_NAME` not set | Files written to local `./uploads/` directory (dev mode) |
| `S3_BUCKET_NAME` set | Files uploaded to S3, served via CloudFront |

The ECS task role already has `s3:PutObject` / `s3:GetObject` / `s3:DeleteObject` permissions on the uploads bucket, and the `S3_BUCKET_NAME` and `CLOUDFRONT_DOMAIN` environment variables are injected automatically by the ECS task definition.

---

### Tearing down

```bash
cd terraform
terraform destroy
```

> This will delete all provisioned resources including the RDS database. Make sure you have a backup first.

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret for signing Express sessions |
| `NODE_ENV` | Yes | `development` or `production` |
| `PORT` | No | Server port (default: `5000`) |
| `S3_BUCKET_NAME` | Prod only | S3 bucket for file uploads. When absent, files are written to local `./uploads/` |
| `CLOUDFRONT_DOMAIN` | Prod only | CloudFront domain for serving uploads (e.g. `d1234abcd.cloudfront.net`) |
| `AWS_REGION` | Prod only | AWS region (e.g. `us-east-1`). Defaults to `us-east-1` |
| `SENDER_EMAIL` | Prod only | Email address for sending notifications (e.g. `noreply@example.com`) |
| `NOTIFICATION_EMAIL` | Prod only | Email address to receive contact form and subscriber notifications |
