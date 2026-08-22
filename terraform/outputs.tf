# ── Outputs ───────────────────────────────────────────────────────────────────

output "app_url" {
  description = "Public URL of the deployed application"
  value       = var.enable_custom_domain ? "https://${local.app_hostname}" : "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "cloudfront_site_domain" {
  description = "CloudFront domain for the main site"
  value       = aws_cloudfront_distribution.site.domain_name
}

output "api_gateway_url" {
  description = "API Gateway endpoint URL"
  value       = aws_apigatewayv2_api.backend.api_endpoint
}

output "lambda_function_name" {
  description = "Name of the Lambda function"
  value       = aws_lambda_function.backend.function_name
}

output "dynamodb_table_name" {
  description = "Name of the DynamoDB table"
  value       = aws_dynamodb_table.main.name
}

output "ecr_backend_url" {
  description = "ECR repository URL for backend"
  value       = aws_ecr_repository.backend.repository_url
}

output "s3_frontend_bucket" {
  description = "Name of the S3 bucket for frontend static files"
  value       = aws_s3_bucket.frontend.bucket
}

output "s3_uploads_bucket" {
  description = "Name of the S3 bucket for uploaded files"
  value       = aws_s3_bucket.uploads.bucket
}

output "cloudfront_uploads_domain" {
  description = "CloudFront domain for serving uploaded files"
  value       = "https://${aws_cloudfront_distribution.uploads.domain_name}"
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID (for cache invalidation during deploys)"
  value       = aws_cloudfront_distribution.site.id
}

output "route53_nameservers" {
  description = "Nameservers to set in GoDaddy (only when custom domain is enabled)"
  value       = var.enable_custom_domain ? aws_route53_zone.main[0].name_servers : []
}

output "ses_domain_identity" {
  description = "SES verified domain for sending emails"
  value       = var.enable_custom_domain ? aws_ses_domain_identity.main[0].domain : "Not configured (enable_custom_domain is false)"
}

output "sender_email" {
  description = "Email address used for sending notifications"
  value       = var.enable_custom_domain ? "${var.sender_email_prefix}@${var.domain_name}" : "Not configured (enable_custom_domain is false)"
}
