import sqlite3 from 'sqlite3';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const sqlite = sqlite3.verbose();
const dbFile = process.env.DB_FILE || path.resolve(process.cwd(), 'data', 'campusevents.db');

fs.mkdirSync(path.dirname(dbFile), { recursive: true });

const db = new sqlite.Database(dbFile);

db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON;');
});

const normalizeQuery = (sql) => sql.replace(/\$\d+/g, '?');

const query = (sql, params = []) => new Promise((resolve, reject) => {
  const normalized = normalizeQuery(sql);
  const isSelect = /^\s*select/i.test(normalized);

  if (isSelect) {
    db.all(normalized, params, (err, rows) => {
      if (err) return reject(err);
      resolve({ rows });
    });
    return;
  }

  db.run(normalized, params, function runCallback(err) {
    if (err) return reject(err);
    resolve({ rows: [], rowCount: this.changes, lastID: this.lastID });
  });
});

const connect = async () => ({
  query,
  release: () => {}
});

const end = async () => new Promise((resolve, reject) => {
  db.close((err) => {
    if (err) return reject(err);
    resolve();
  });
});

export default { query, connect, end };
