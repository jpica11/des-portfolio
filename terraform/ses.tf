# ── SES Domain Identity ───────────────────────────────────────────────────────
# These resources are only created when enable_custom_domain is true.
# SES requires a verified domain to send emails.

resource "aws_ses_domain_identity" "main" {
  count  = var.enable_custom_domain ? 1 : 0
  domain = var.domain_name
}

# DKIM — SES generates 3 CNAME records for email authentication
resource "aws_ses_domain_dkim" "main" {
  count  = var.enable_custom_domain ? 1 : 0
  domain = aws_ses_domain_identity.main[0].domain
}

# Create the DKIM CNAME records in Route 53
resource "aws_route53_record" "ses_dkim" {
  count   = var.enable_custom_domain ? 3 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = "${aws_ses_domain_dkim.main[0].dkim_tokens[count.index]}._domainkey.${var.domain_name}"
  type    = "CNAME"
  ttl     = 600
  records = ["${aws_ses_domain_dkim.main[0].dkim_tokens[count.index]}.dkim.amazonses.com"]
}

# SPF record — allows SES to send on behalf of the domain
resource "aws_route53_record" "ses_spf" {
  count   = var.enable_custom_domain ? 1 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = var.domain_name
  type    = "TXT"
  ttl     = 600
  records = ["v=spf1 include:amazonses.com ~all"]

  # Prevent conflict if there's already a TXT record
  allow_overwrite = true
}

# MX record for receiving bounce/complaint notifications (optional but recommended)
resource "aws_route53_record" "ses_mx" {
  count   = var.enable_custom_domain ? 1 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = var.domain_name
  type    = "MX"
  ttl     = 600
  records = ["10 inbound-smtp.${var.aws_region}.amazonaws.com"]

  # Only create if there's no existing MX record
  allow_overwrite = true
}

# DMARC record — policy for handling authentication failures
resource "aws_route53_record" "ses_dmarc" {
  count   = var.enable_custom_domain ? 1 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = "_dmarc.${var.domain_name}"
  type    = "TXT"
  ttl     = 600
  records = ["v=DMARC1; p=quarantine; rua=mailto:${var.notification_email}"]
}

# ── SES Domain Verification ───────────────────────────────────────────────────
# TXT record to prove domain ownership

resource "aws_route53_record" "ses_verification" {
  count   = var.enable_custom_domain ? 1 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = "_amazonses.${var.domain_name}"
  type    = "TXT"
  ttl     = 600
  records = [aws_ses_domain_identity.main[0].verification_token]
}

# Wait for domain verification to complete
resource "aws_ses_domain_identity_verification" "main" {
  count  = var.enable_custom_domain ? 1 : 0
  domain = aws_ses_domain_identity.main[0].id

  depends_on = [aws_route53_record.ses_verification]
}
