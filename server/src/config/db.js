import Database from 'better-sqlite3';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const schemaPath = fileURLToPath(new URL('../db/schema.sql', import.meta.url));
const defaultPath = './data/gst-invoice.db';

export function createDatabase(path = process.env.DB_PATH || defaultPath) {
  const databasePath = path === ':memory:' ? path : resolve(path);
  if (databasePath !== ':memory:') {
    mkdirSync(dirname(databasePath), { recursive: true });
  }

  const database = new Database(databasePath);
  database.pragma('foreign_keys = ON');
  database.pragma('journal_mode = WAL');
  database.exec(readFileSync(schemaPath, 'utf8'));
  return database;
}
