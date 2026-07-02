// Sets up the SQLite database and makes sure the "tasks" table exists.
// SQLite stores everything in a single file, so there's no database server to run.

const Database = require("better-sqlite3");
const path = require("path");

// The database lives in one file next to this script.
const db = new Database(path.join(__dirname, "tasks.db"));

// Create the table on first run. "IF NOT EXISTS" makes this safe to run every start.
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL
  )
`);

module.exports = db;
