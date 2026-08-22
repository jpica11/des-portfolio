variable "aws_region" {
  description = "AWS region to deploy resources into"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Short name used to prefix all resource names"
  type        = string
  default     = "portfolio"
}

variable "environment" {
  description = "Deployment environment (e.g. production, staging)"
  type        = string
  default     = "production"
}

# ── Networking ────────────────────────────────────────────────────────────────

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "List of AZs to spread resources across (must be >= 2)"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets (one per AZ)"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets (one per AZ)"
  type        = list(string)
  default     = ["10.0.10.0/24", "10.0.11.0/24"]
}

# ── DNS / TLS ─────────────────────────────────────────────────────────────────

variable "enable_custom_domain" {
  description = "Set to true to enable custom domain, ACM certificate, Route 53, and SES"
  type        = bool
  default     = false
}

variable "domain_name" {
  description = "Root domain name managed in Route 53 (e.g. example.com). Required if enable_custom_domain is true."
  type        = string
  default     = ""
}

variable "subdomain" {
  description = "Subdomain for the app (leave empty to use the root domain)"
  type        = string
  default     = "www"
}

# ── Lambda Backend ───────────────────────────────────────────────────────────

variable "lambda_memory_size" {
  description = "Memory allocated to the Lambda function in MB"
  type        = number
  default     = 256
}

variable "lambda_timeout" {
  description = "Lambda function timeout in seconds"
  type        = number
  default     = 30
}

# ── Session ───────────────────────────────────────────────────────────────────

variable "session_secret" {
  description = "Secret used to sign Express sessions"
  type        = string
  sensitive   = true
}

# ── Email ────────────────────────────────────────────────────────────────────

variable "notification_email" {
  description = "Email address to receive contact form notifications and DMARC reports. Required if enable_custom_domain is true."
  type        = string
  default     = ""
}

variable "sender_email_prefix" {
  description = "Prefix for the sender email address (e.g. 'noreply' creates noreply@domain.com)"
  type        = string
  default     = "noreply"
}

# ── Admin ────────────────────────────────────────────────────────────────────

variable "admin_username" {
  description = "Initial admin username"
  type        = string
  default     = "admin"
}

variable "admin_password" {
  description = "Initial admin password — if not set, a random password will be generated and logged"
  type        = string
  sensitive   = true
  default     = ""
}

variable "admin_email" {
  description = "Admin email address"
  type        = string
  default     = ""
}
