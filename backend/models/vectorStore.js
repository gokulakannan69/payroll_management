const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'rag.db');
const db = new sqlite3.Database(DB_PATH);

// Initialize embeddings table if not exists
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS embeddings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chunk TEXT NOT NULL,
    vector BLOB NOT NULL,
    access_level TEXT DEFAULT 'public'
  )`);
});

function upsertChunk(chunk, vector, accessLevel = 'public') {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT INTO embeddings (chunk, vector, access_level) VALUES (?, ?, ?)');
    stmt.run(chunk, vector, accessLevel, function (err) {
      if (err) return reject(err);
      resolve(this.lastID);
    });
    stmt.finalize();
  });
}

function search(queryVector, topK = 3, allowedAccessLevels = ['public']) {
  return new Promise((resolve, reject) => {
    // Generate placeholders for the IN clause
    const placeholders = allowedAccessLevels.map(() => '?').join(',');
    db.all(`SELECT id, chunk, vector, access_level FROM embeddings WHERE access_level IN (${placeholders})`, allowedAccessLevels, (err, rows) => {
      if (err) return reject(err);
      const similarities = rows.map(row => {
        const vec = JSON.parse(row.vector);
        const dot = vec.reduce((sum, v, i) => sum + v * queryVector[i], 0);
        const normA = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
        const normB = Math.sqrt(queryVector.reduce((s, v) => s + v * v, 0));
        const sim = dot / (normA * normB);
        return { id: row.id, chunk: row.chunk, access_level: row.access_level, sim };
      });
      similarities.sort((a, b) => b.sim - a.sim);
      resolve(similarities.slice(0, topK));
    });
  });
}

module.exports = { upsertChunk, search, db };
