#!/bin/bash
set -euo pipefail

# Install Docker
dnf install -y docker
systemctl enable docker
systemctl start docker

# Log in to ECR
aws ecr get-login-password --region ${aws_region} | docker login --username AWS --password-stdin ${ecr_repo_url}

# Create persistent data directory
mkdir -p /opt/portfolio/data
chown 1001:1001 /opt/portfolio/data

# ── Restore SQLite database from S3 backup (if one exists) ───────────────────
if aws s3 cp s3://${backup_bucket}/db/portfolio.db /opt/portfolio/data/portfolio.db --region ${aws_region} 2>/dev/null; then
  chown 1001:1001 /opt/portfolio/data/portfolio.db
  echo "Restored database from S3 backup"
else
  echo "No backup found in S3 — starting fresh (app will seed default data)"
fi

# Pull and run the backend container
docker pull ${ecr_repo_url}:latest

docker run -d \
  --name portfolio-backend \
  --restart unless-stopped \
  -p 5000:5000 \
  -v /opt/portfolio/data:/app/data \
  -e NODE_ENV=production \
  -e PORT=5000 \
  -e SESSION_SECRET='${session_secret}' \
  -e ADMIN_USERNAME='${admin_username}' \
  -e ADMIN_PASSWORD='${admin_password}' \
  -e ADMIN_EMAIL='${admin_email}' \
  -e S3_BUCKET_NAME='${s3_bucket_name}' \
  -e CLOUDFRONT_DOMAIN='${cloudfront_domain}' \
  -e AWS_REGION='${aws_region}' \
  -e SQLITE_DB_PATH=/app/data/portfolio.db \
  -e SENDER_EMAIL='${sender_email}' \
  -e NOTIFICATION_EMAIL='${notification_email}' \
  ${ecr_repo_url}:latest

# ── Database backup script ───────────────────────────────────────────────────
cat > /usr/local/bin/backup-db.sh << 'BACKUP'
#!/bin/bash
set -euo pipefail
DB_PATH="/opt/portfolio/data/portfolio.db"
if [ -f "$DB_PATH" ]; then
  # Use sqlite3 .backup for a consistent snapshot (WAL-safe)
  BACKUP_PATH="/tmp/portfolio-backup.db"
  sqlite3 "$DB_PATH" ".backup '$BACKUP_PATH'"
  aws s3 cp "$BACKUP_PATH" s3://${backup_bucket}/db/portfolio.db --region ${aws_region}
  rm -f "$BACKUP_PATH"
  echo "$(date): Database backed up to S3"
fi
BACKUP
chmod +x /usr/local/bin/backup-db.sh

# Install sqlite3 for backup command
dnf install -y sqlite

# Schedule backup every 6 hours
echo "0 */6 * * * root /usr/local/bin/backup-db.sh >> /var/log/db-backup.log 2>&1" > /etc/cron.d/db-backup

# ── Deploy script ────────────────────────────────────────────────────────────
cat > /usr/local/bin/deploy.sh << 'DEPLOY'
#!/bin/bash
set -euo pipefail

# Backup before deploy
/usr/local/bin/backup-db.sh || echo "Backup failed, continuing deploy"

aws ecr get-login-password --region ${aws_region} | docker login --username AWS --password-stdin ${ecr_repo_url}
docker pull ${ecr_repo_url}:latest
docker stop portfolio-backend || true
docker rm portfolio-backend || true
docker run -d \
  --name portfolio-backend \
  --restart unless-stopped \
  -p 5000:5000 \
  -v /opt/portfolio/data:/app/data \
  -e NODE_ENV=production \
  -e PORT=5000 \
  -e SESSION_SECRET='${session_secret}' \
  -e ADMIN_USERNAME='${admin_username}' \
  -e ADMIN_PASSWORD='${admin_password}' \
  -e ADMIN_EMAIL='${admin_email}' \
  -e S3_BUCKET_NAME='${s3_bucket_name}' \
  -e CLOUDFRONT_DOMAIN='${cloudfront_domain}' \
  -e AWS_REGION='${aws_region}' \
  -e SQLITE_DB_PATH=/app/data/portfolio.db \
  -e SENDER_EMAIL='${sender_email}' \
  -e NOTIFICATION_EMAIL='${notification_email}' \
  ${ecr_repo_url}:latest
docker image prune -f
DEPLOY
chmod +x /usr/local/bin/deploy.sh
