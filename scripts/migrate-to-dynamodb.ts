import Database from "better-sqlite3";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, "..", "data", "portfolio.db");
const tableName = process.env.DYNAMODB_TABLE || "portfolio-production";
const region = process.env.AWS_REGION || "us-east-1";

const client = new DynamoDBClient({ region });
const ddb = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

const sqlite = new Database(dbPath);

async function put(item: Record<string, any>) {
  await ddb.send(new PutCommand({ TableName: tableName, Item: item }));
}

async function setCounter(entityType: string, value: number) {
  await ddb.send(
    new PutCommand({
      TableName: tableName,
      Item: { pk: "COUNTER", sk: entityType, currentId: value },
    })
  );
}

async function migrate() {
  console.log(`Migrating from SQLite (${dbPath}) to DynamoDB (${tableName})...`);

  // Publications
  const pubs = sqlite.prepare("SELECT * FROM publications").all() as any[];
  let maxPubId = 0;
  for (const p of pubs) {
    maxPubId = Math.max(maxPubId, p.id);
    await put({
      pk: "PUB",
      sk: String(p.id),
      id: p.id,
      title: p.title,
      abstract: p.abstract,
      journal: p.journal,
      volume: p.volume,
      pages: p.pages,
      year: p.year,
      authors: p.authors,
      tags: JSON.parse(p.tags || "[]"),
      pdfUrl: p.pdf_url || null,
      citationUrl: p.citation_url || null,
      doiUrl: p.doi_url || null,
    });
  }
  if (maxPubId > 0) await setCounter("PUB", maxPubId);
  console.log(`  ${pubs.length} publications migrated`);

  // Achievements
  const achievements = sqlite.prepare("SELECT * FROM achievements").all() as any[];
  let maxAchId = 0;
  for (const a of achievements) {
    maxAchId = Math.max(maxAchId, a.id);
    await put({
      pk: "ACHIEVEMENT",
      sk: String(a.id),
      id: a.id,
      title: a.title,
      description: a.description,
      year: a.year,
      imageUrl: a.image_url,
      highlight: a.highlight,
      iconClass: a.icon_class,
    });
  }
  if (maxAchId > 0) await setCounter("ACHIEVEMENT", maxAchId);
  console.log(`  ${achievements.length} achievements migrated`);

  // Blog posts
  const blogs = sqlite.prepare("SELECT * FROM blog_posts").all() as any[];
  let maxBlogId = 0;
  for (const b of blogs) {
    maxBlogId = Math.max(maxBlogId, b.id);
    const dateIso = typeof b.date === "number"
      ? new Date(b.date * 1000).toISOString()
      : new Date(b.date).toISOString();
    await put({
      pk: "BLOG",
      sk: String(b.id),
      id: b.id,
      title: b.title,
      content: b.content,
      excerpt: b.excerpt,
      imageUrl: b.image_url,
      date: dateIso,
      categories: JSON.parse(b.categories || "[]"),
    });
  }
  if (maxBlogId > 0) await setCounter("BLOG", maxBlogId);
  console.log(`  ${blogs.length} blog posts migrated`);

  // Page content
  const pages = sqlite.prepare("SELECT * FROM page_content").all() as any[];
  for (const p of pages) {
    const updatedAt = typeof p.updated_at === "number"
      ? new Date(p.updated_at * 1000).toISOString()
      : new Date(p.updated_at).toISOString();
    await put({
      pk: "PAGE",
      sk: p.id,
      id: p.id,
      title: p.title,
      subtitle: p.subtitle || "",
      content: p.content,
      metaDescription: p.meta_description || "",
      customFields: JSON.parse(p.custom_fields || "{}"),
      updatedAt,
    });
  }
  console.log(`  ${pages.length} page content entries migrated`);

  // Site settings
  const settings = sqlite.prepare("SELECT * FROM site_settings").all() as any[];
  for (const s of settings) {
    await put({
      pk: "SETTING",
      sk: s.setting_key,
      setting_value: s.setting_value,
      updated_at: new Date().toISOString(),
    });
  }
  console.log(`  ${settings.length} site settings migrated`);

  // Contact form entries
  const contacts = sqlite.prepare("SELECT * FROM contact_form").all() as any[];
  let maxContactId = 0;
  for (const c of contacts) {
    maxContactId = Math.max(maxContactId, c.id);
    const dateIso = typeof c.date === "number"
      ? new Date(c.date * 1000).toISOString()
      : new Date(c.date).toISOString();
    await put({
      pk: "CONTACT",
      sk: String(c.id),
      id: c.id,
      name: c.name,
      email: c.email,
      subject: c.subject,
      message: c.message,
      date: dateIso,
      hasBeenRead: !!c.has_been_read,
    });
  }
  if (maxContactId > 0) await setCounter("CONTACT", maxContactId);
  console.log(`  ${contacts.length} contact form entries migrated`);

  // Subscribers
  const subs = sqlite.prepare("SELECT * FROM subscribers").all() as any[];
  let maxSubId = 0;
  for (const s of subs) {
    maxSubId = Math.max(maxSubId, s.id);
    const subscribedAt = typeof s.subscribed_at === "number"
      ? new Date(s.subscribed_at * 1000).toISOString()
      : new Date(s.subscribed_at).toISOString();
    await put({
      pk: "SUBSCRIBER",
      sk: String(s.id),
      gsi1pk: "SUB_BY_EMAIL",
      gsi1sk: s.email.toLowerCase(),
      id: s.id,
      email: s.email,
      subscribedAt,
      confirmed: !!s.confirmed,
      unsubscribedAt: s.unsubscribed_at
        ? (typeof s.unsubscribed_at === "number"
          ? new Date(s.unsubscribed_at * 1000).toISOString()
          : new Date(s.unsubscribed_at).toISOString())
        : undefined,
    });
  }
  if (maxSubId > 0) await setCounter("SUBSCRIBER", maxSubId);
  console.log(`  ${subs.length} subscribers migrated`);

  // Users
  const users = sqlite.prepare("SELECT * FROM users").all() as any[];
  let maxUserId = 0;
  for (const u of users) {
    maxUserId = Math.max(maxUserId, u.id);
    const createdAt = typeof u.created_at === "number"
      ? new Date(u.created_at * 1000).toISOString()
      : new Date(u.created_at).toISOString();
    await put({
      pk: "USER",
      sk: String(u.id),
      gsi1pk: "USER_BY_USERNAME",
      gsi1sk: u.username,
      id: u.id,
      username: u.username,
      password: u.password,
      role: u.role || "user",
      name: u.name || null,
      email: u.email || null,
      profile_picture_url: u.profile_picture_url || null,
      created_at: createdAt,
      last_login: u.last_login
        ? (typeof u.last_login === "number"
          ? new Date(u.last_login * 1000).toISOString()
          : new Date(u.last_login).toISOString())
        : undefined,
    });
  }
  if (maxUserId > 0) await setCounter("USER", maxUserId);
  console.log(`  ${users.length} users migrated`);

  sqlite.close();
  console.log("\nMigration complete!");
}

migrate().catch(console.error);
