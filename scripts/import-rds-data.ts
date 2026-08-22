import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const exportDir = path.join(__dirname, '..', 'data', 'rds-export');
const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, '..', 'data', 'portfolio.db');

function loadJson(filename: string) {
  const filepath = path.join(exportDir, filename);
  if (!fs.existsSync(filepath)) return null;
  return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
}

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

// Create tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    name TEXT, email TEXT, profile_picture_url TEXT,
    created_at INTEGER NOT NULL, last_login INTEGER
  );
  CREATE TABLE IF NOT EXISTS publications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, abstract TEXT NOT NULL, journal TEXT NOT NULL,
    volume TEXT NOT NULL, pages TEXT NOT NULL, year INTEGER NOT NULL,
    authors TEXT NOT NULL, tags TEXT NOT NULL DEFAULT '[]',
    pdf_url TEXT, citation_url TEXT, doi_url TEXT
  );
  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, description TEXT NOT NULL, year INTEGER NOT NULL,
    image_url TEXT NOT NULL, highlight TEXT NOT NULL, icon_class TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, content TEXT NOT NULL, excerpt TEXT NOT NULL,
    image_url TEXT NOT NULL, date INTEGER NOT NULL,
    categories TEXT NOT NULL DEFAULT '[]'
  );
  CREATE TABLE IF NOT EXISTS contact_form (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL,
    message TEXT NOT NULL, date INTEGER NOT NULL,
    has_been_read INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE, subscribed_at INTEGER NOT NULL,
    confirmed INTEGER NOT NULL DEFAULT 0, unsubscribed_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    username TEXT NOT NULL DEFAULT 'Unknown',
    message TEXT NOT NULL, timestamp INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    setting_key TEXT NOT NULL UNIQUE,
    setting_value TEXT, updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS page_content (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL, subtitle TEXT DEFAULT '',
    content TEXT NOT NULL, meta_description TEXT DEFAULT '',
    custom_fields TEXT DEFAULT '{}', updated_at INTEGER NOT NULL
  );
`);

// Import publications
const publications = loadJson('publications.json');
if (publications?.length) {
  const stmt = sqlite.prepare(`
    INSERT OR REPLACE INTO publications (id, title, abstract, journal, volume, pages, year, authors, tags, pdf_url, citation_url, doi_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of publications) {
    stmt.run(p.id, p.title, p.abstract, p.journal, p.volume, p.pages, p.year, p.authors,
      JSON.stringify(p.tags), p.pdfUrl || p.pdf_url, p.citationUrl || p.citation_url, p.doiUrl || p.doi_url);
  }
  console.log(`Imported ${publications.length} publications`);
}

// Import achievements
const achievements = loadJson('achievements.json');
if (achievements?.length) {
  const stmt = sqlite.prepare(`
    INSERT OR REPLACE INTO achievements (id, title, description, year, image_url, highlight, icon_class)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of achievements) {
    stmt.run(a.id, a.title, a.description, a.year, a.imageUrl || a.image_url, a.highlight, a.iconClass || a.icon_class);
  }
  console.log(`Imported ${achievements.length} achievements`);
}

// Import blog posts
const blogPosts = loadJson('blog-posts.json');
if (blogPosts?.length) {
  const stmt = sqlite.prepare(`
    INSERT OR REPLACE INTO blog_posts (id, title, content, excerpt, image_url, date, categories)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of blogPosts) {
    const dateMs = new Date(b.date).getTime();
    const dateUnix = Math.floor(dateMs / 1000);
    stmt.run(b.id, b.title, b.content, b.excerpt, b.imageUrl || b.image_url, dateUnix,
      JSON.stringify(b.categories));
  }
  console.log(`Imported ${blogPosts.length} blog posts`);
}

// Import page content
for (const page of ['home', 'about', 'blog', 'resources', 'contact']) {
  const content = loadJson(`page-${page}.json`);
  if (content && content.title) {
    const stmt = sqlite.prepare(`
      INSERT OR REPLACE INTO page_content (id, title, subtitle, content, meta_description, custom_fields, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const updatedAt = content.updatedAt ? Math.floor(new Date(content.updatedAt).getTime() / 1000) : Math.floor(Date.now() / 1000);
    stmt.run(page, content.title, content.subtitle || '', content.content, content.metaDescription || '',
      JSON.stringify(content.customFields || {}), updatedAt);
    console.log(`Imported page content: ${page}`);
  }
}

// Import site settings
for (const key of ['profile_picture_url', 'banner_image_url', 'social_media_links', 'site_name', 'site_tagline']) {
  const setting = loadJson(`setting-${key}.json`);
  if (setting?.value) {
    const stmt = sqlite.prepare(`
      INSERT OR REPLACE INTO site_settings (setting_key, setting_value, updated_at)
      VALUES (?, ?, ?)
    `);
    stmt.run(key, setting.value, Math.floor(Date.now() / 1000));
    console.log(`Imported setting: ${key} = ${String(setting.value).substring(0, 50)}`);
  }
}

sqlite.close();
console.log('\nImport complete!');
