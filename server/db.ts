import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const dbPath = path.join(process.cwd(), "data");
if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true });
}

export const db = new Database(path.join(dbPath, "ersv.db"));

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cameras (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      area TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      stream_url TEXT,
      status TEXT NOT NULL CHECK(status IN ('working', 'offline')),
      offline_reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin'
    );
  `);

  // Create default admin if not exists
  const adminExists = db.prepare("SELECT * FROM admins WHERE email = ?").get("admin@ersv.dz");
  if (!adminExists) {
    import("bcryptjs").then((bcrypt) => {
      const hash = bcrypt.hashSync("admin123", 10);
      db.prepare(
        "INSERT INTO admins (id, email, password_hash, role) VALUES (?, ?, ?, ?)"
      ).run(crypto.randomUUID(), "admin@ersv.dz", hash, "admin");
    });
  }
}
