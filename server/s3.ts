/**
 * S3 upload helper
 *
 * In production (S3_BUCKET_NAME set) files are stored in S3 and served via
 * CloudFront (CLOUDFRONT_DOMAIN).  In development the module falls back to
 * local disk storage under /uploads so the dev workflow is unchanged.
 */

import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import path from "path";
import fs from "fs";

// ── Config ────────────────────────────────────────────────────────────────────

const BUCKET = process.env.S3_BUCKET_NAME;
const CF_DOMAIN = process.env.CLOUDFRONT_DOMAIN; // e.g. "d1234abcd.cloudfront.net"
const REGION = process.env.AWS_REGION ?? "us-east-1";

export const isS3Enabled = Boolean(BUCKET);

// Lazily initialised so the module can be imported in dev without AWS creds
let _s3Client: S3Client | null = null;
function getS3Client(): S3Client {
  if (!_s3Client) {
    _s3Client = new S3Client({ region: REGION });
  }
  return _s3Client;
}

// ── Public helpers ────────────────────────────────────────────────────────────

/**
 * Upload a file buffer to S3 (production) or write it to local disk (dev).
 *
 * @param buffer   File contents
 * @param filename Desired filename including extension (e.g. "profile-1234.jpg")
 * @param mimeType MIME type of the file
 * @returns        Public URL that can be stored in the database
 */
export async function uploadFile(
  buffer: Buffer,
  filename: string,
  mimeType: string,
): Promise<string> {
  if (isS3Enabled) {
    const key = `uploads/${filename}`;
    await getS3Client().send(
      new PutObjectCommand({
        Bucket: BUCKET!,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        // Objects are private; CloudFront OAC handles public read
      }),
    );
    const domain = CF_DOMAIN ?? `${BUCKET}.s3.${REGION}.amazonaws.com`;
    return `https://${domain}/${key}`;
  }

  // ── Local fallback (development) ──────────────────────────────────────────
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadsDir, filename), buffer);
  return `/uploads/${filename}`;
}

/**
 * Delete a file from S3 (production) or from local disk (dev).
 *
 * @param fileUrl The URL previously returned by uploadFile
 */
export async function deleteFile(fileUrl: string): Promise<void> {
  if (!fileUrl) return;

  if (isS3Enabled) {
    // Extract the S3 key from the URL — everything after the domain
    const url = new URL(fileUrl);
    const key = url.pathname.replace(/^\//, ""); // strip leading slash
    await getS3Client().send(
      new DeleteObjectCommand({ Bucket: BUCKET!, Key: key }),
    );
    return;
  }

  // ── Local fallback (development) ──────────────────────────────────────────
  if (fileUrl.startsWith("/uploads/")) {
    const filePath = path.join(process.cwd(), fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

/**
 * Returns true if the given URL points to a file managed by this app
 * (either an S3/CloudFront URL or a local /uploads path).
 */
export function isManagedFile(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/uploads/")) return true;
  if (CF_DOMAIN && url.includes(CF_DOMAIN)) return true;
  if (BUCKET && url.includes(BUCKET)) return true;
  return false;
}
