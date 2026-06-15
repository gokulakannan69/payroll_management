const pool = require('../models/db');

exports.getKeys = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, key_value, is_active, usage_count, created_at FROM api_keys');
    
    let allKeys = [];
    
    // Add the .env key as a read-only entry if it exists
    if (process.env.GEMINI_API_KEY) {
      allKeys.push({
        id: 'env',
        name: 'Default Environment Key (.env)',
        key_value: process.env.GEMINI_API_KEY,
        is_active: 1,
        usage_count: 'N/A',
        created_at: new Date().toISOString(),
        is_env: true
      });
    }

    // Add database keys
    allKeys = [...allKeys, ...rows];

    // Mask the key value for security
    const maskedRows = allKeys.map(r => ({
      ...r,
      key_value: r.key_value.length > 8 ? r.key_value.substring(0, 4) + '...' + r.key_value.substring(r.key_value.length - 4) : '***'
    }));
    
    res.json(maskedRows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch API keys' });
  }
};

exports.addKey = async (req, res) => {
  const { name, key_value } = req.body;
  if (!name || !key_value) return res.status(400).json({ error: 'Name and key value are required' });
  try {
    const [result] = await pool.execute('INSERT INTO api_keys (name, key_value, is_active) VALUES (?, ?, TRUE)', [name, key_value]);
    res.status(201).json({ id: result.insertId, message: 'API key added successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add API key' });
  }
};

exports.toggleActive = async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;
  try {
    await pool.execute('UPDATE api_keys SET is_active = ? WHERE id = ?', [is_active, id]);
    res.json({ message: 'API key updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update API key status' });
  }
};

exports.deleteKey = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.execute('DELETE FROM api_keys WHERE id = ?', [id]);
    res.json({ message: 'API key deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete API key' });
  }
};
