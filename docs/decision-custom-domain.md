# Decision: Connect GoDaddy Domain via Route 53

**Status:** Pending  
**Created:** 2026-08-22

## Option A: Move DNS to Route 53 (Recommended)

Route 53 becomes the authoritative DNS. GoDaddy remains the registrar (owns the domain) but delegates all DNS to AWS.

### Why this option

- Terraform manages everything (DNS records, ACM cert, SES email) automatically
- ACM certificate validation is instant (Route 53 creates the validation records itself)
- SES email records (DKIM, SPF, DMARC) are also managed by terraform
- No manual record management in GoDaddy's UI
- Cost: ~$0.50/mo for the hosted zone + $0.40/million queries

### Steps

1. Set these values in `terraform/terraform.tfvars`:
   ```hcl
   enable_custom_domain = true
   domain_name          = "yourdomain.com"
   subdomain            = ""    # "" for root domain, "www" for www.yourdomain.com
   notification_email   = "jamespica11@gmail.com"
   ```

2. Run `terraform apply` from the `terraform/` directory.
   - This creates: Route 53 hosted zone, ACM certificate, DNS validation records, SES domain identity + DKIM/SPF/DMARC records, A/AAAA alias records pointing to CloudFront.
   - The output `route53_nameservers` will show 4 nameservers.

3. In GoDaddy:
   - Go to **My Products** → your domain → **DNS** → **Nameservers**
   - Click **Change Nameservers** → select **I'll use my own nameservers**
   - Enter the 4 Route 53 nameservers from the terraform output
   - Save

4. Wait 15-60 minutes for DNS propagation (can take up to 48 hours in rare cases).

5. Verify: `dig yourdomain.com` should return the CloudFront IP, and `https://yourdomain.com` should load the site with a valid certificate.

### What terraform does automatically

| Resource | Purpose |
|---|---|
| `aws_route53_zone.main` | Hosted zone for the domain |
| `aws_acm_certificate.main` | TLS certificate for CloudFront |
| `aws_route53_record.cert_validation` | ACM DNS validation records |
| `aws_route53_record.app` | A record aliased to CloudFront |
| `aws_route53_record.app_ipv6` | AAAA record aliased to CloudFront |
| `aws_ses_domain_identity.main` | SES email sending identity |
| `aws_route53_record.ses_dkim` | 3 DKIM CNAME records |
| `aws_route53_record.ses_spf` | SPF TXT record |
| `aws_route53_record.ses_mx` | MX record for bounce handling |
| `aws_route53_record.ses_dmarc` | DMARC policy record |

### Rollback

Set `enable_custom_domain = false` in tfvars and `terraform apply`. Then revert GoDaddy nameservers to their defaults. The site continues to work at the CloudFront URL.

## Option B: Keep DNS at GoDaddy (Not recommended)

GoDaddy stays as both registrar and DNS provider. You manually add records.

- Requires manually creating a CNAME in GoDaddy pointing to `dn6sa1gs44cv0.cloudfront.net`
- ACM certificate validation requires manually adding DNS records in GoDaddy
- SES email requires manually adding DKIM/SPF/DMARC records in GoDaddy
- Cannot use root/apex domain (only `www.yourdomain.com`) because GoDaddy doesn't support ALIAS records
- Not managed by terraform — records drift over time
