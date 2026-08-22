# ── Route 53 ──────────────────────────────────────────────────────────────────
# These resources are only created when enable_custom_domain is true.

resource "aws_route53_zone" "main" {
  count = var.enable_custom_domain ? 1 : 0
  name  = var.domain_name

  tags = { Name = "${var.project_name}-dns" }
}

locals {
  app_hostname = var.enable_custom_domain ? (
    var.subdomain != "" ? "${var.subdomain}.${var.domain_name}" : var.domain_name
  ) : ""
}

# A record — alias to the site CloudFront distribution
resource "aws_route53_record" "app" {
  count   = var.enable_custom_domain ? 1 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = local.app_hostname
  type    = "A"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

# AAAA record (IPv6) — alias to the site CloudFront distribution
resource "aws_route53_record" "app_ipv6" {
  count   = var.enable_custom_domain ? 1 : 0
  zone_id = aws_route53_zone.main[0].zone_id
  name    = local.app_hostname
  type    = "AAAA"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

# ── ACM Certificate ───────────────────────────────────────────────────────────
# CloudFront requires ACM certificates in us-east-1.

resource "aws_acm_certificate" "main" {
  count                     = var.enable_custom_domain ? 1 : 0
  domain_name               = local.app_hostname
  subject_alternative_names = [var.domain_name]
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = { Name = "${var.project_name}-cert" }
}

resource "aws_route53_record" "cert_validation" {
  for_each = var.enable_custom_domain ? {
    for dvo in aws_acm_certificate.main[0].domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      record = dvo.resource_record_value
      type   = dvo.resource_record_type
    }
  } : {}

  zone_id         = aws_route53_zone.main[0].zone_id
  name            = each.value.name
  type            = each.value.type
  records         = [each.value.record]
  ttl             = 60
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "main" {
  count                   = var.enable_custom_domain ? 1 : 0
  certificate_arn         = aws_acm_certificate.main[0].arn
  validation_record_fqdns = [for record in aws_route53_record.cert_validation : record.fqdn]
}
