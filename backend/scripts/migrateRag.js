const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '../models/rag.db');
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  // Add access_level column if it doesn't exist
  // SQLite doesn't have "ADD COLUMN IF NOT EXISTS" so we catch the error gracefully
  db.run("ALTER TABLE embeddings ADD COLUMN access_level TEXT DEFAULT 'public'", (err) => {
    if (err) {
      if (err.message.includes('duplicate column name')) {
        console.log('access_level column already exists.');
      } else {
        console.error('Error adding column:', err.message);
      }
    } else {
      console.log('Successfully added access_level column to embeddings table.');
    }
    db.close();
  });
});
