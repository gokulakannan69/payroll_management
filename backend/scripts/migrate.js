const pool = require('../models/db');

async function migrate() {
  try {
    console.log('Running migrations...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS api_keys (
        id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(100) NOT NULL,
        key_value   VARCHAR(255) NOT NULL,
        is_active   BOOLEAN DEFAULT FALSE,
        usage_count INT UNSIGNED DEFAULT 0,
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log('Successfully created api_keys table.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
