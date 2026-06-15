const { upsertChunk, search } = require('../models/vectorStore');
const db = require('../models/db');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Helper: get all active API keys from DB (ordered by usage ASC so least-used is first)
async function getAllApiKeys() {
  try {
    const [rows] = await db.query(
      'SELECT id, key_value FROM api_keys WHERE is_active = TRUE ORDER BY usage_count ASC'
    );
    const keys = rows.map(r => ({ id: r.id, key: r.key_value }));
    // Always append .env key as the ultimate fallback
    if (process.env.GEMINI_API_KEY) {
      keys.push({ id: null, key: process.env.GEMINI_API_KEY });
    }
    return keys;
  } catch (err) {
    console.warn('Could not fetch API keys from DB, using .env fallback:', err.message);
    return [{ id: null, key: process.env.GEMINI_API_KEY }];
  }
}

// Helper: try calling fn(genAI) with each key in rotation until one succeeds
async function withKeyRotation(fn) {
  const keys = await getAllApiKeys();
  let lastError;
  for (const keyEntry of keys) {
    try {
      const genAI = new GoogleGenerativeAI(keyEntry.key);
      const result = await fn(genAI);
      // On success, increment usage count for tracked keys
      if (keyEntry.id) {
        db.query('UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?', [keyEntry.id])
          .catch(e => console.error('Usage count update failed:', e.message));
      }
      return result;
    } catch (err) {
      const isRateLimit = err?.status === 429 || err?.message?.includes('429') || err?.message?.toLowerCase().includes('quota') || err?.message?.toLowerCase().includes('rate');
      console.warn(`API key ${keyEntry.id || '.env'} failed (${err?.status || err?.message?.slice(0, 60)}). ${isRateLimit ? 'Rate limited — switching to next key.' : 'Error — switching to next key.'}`);
      lastError = err;
    }
  }
  throw lastError || new Error('All API keys exhausted');
}

// Helper: get embedding for a text using Gemini embedding model
async function getEmbedding(text, genAI) {
  const model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
  const result = await model.embedContent({ content: { role: 'user', parts: [{ text }] } });
  return result.embedding?.values || result.embedding;
}

// Helper: fetch all live database context as a structured string
async function getLiveDatabaseContext(user) {
  const sections = [];
  const isAdminOrHR = user.role === 'admin' || user.role === 'hr';

  try {
    // ── Employees ──
    let empQuery = `
      SELECT e.id, CONCAT(e.first_name, ' ', e.last_name) AS full_name, 
             e.email, e.phone, e.hire_date, e.salary, e.role
      FROM employees e
    `;
    const empParams = [];
    if (!isAdminOrHR && user.role === 'employee') {
      empQuery += ` WHERE e.email = ?`;
      empParams.push(user.email);
    }
    empQuery += ` ORDER BY e.id`;

    const [emps] = await db.query(empQuery, empParams);
    if (emps.length > 0) {
      let table = `### Employees (${emps.length} total)\n`;
      if (isAdminOrHR || user.role === 'manager') {
        table += `| ID | Name | Email | Phone | Salary | Role | Hire Date |\n|---|---|---|---|---|---|---|\n`;
        emps.forEach(e => {
          table += `| ${e.id} | ${e.full_name} | ${e.email} | ${e.phone || '-'} | ${isAdminOrHR ? e.salary : '***'} | ${e.role} | ${e.hire_date ? new Date(e.hire_date).toLocaleDateString() : '-'} |\n`;
        });
      } else {
        // Employee seeing their own info
        table += `| ID | Name | Email | Phone | Salary | Role | Hire Date |\n|---|---|---|---|---|---|---|\n`;
        emps.forEach(e => {
          table += `| ${e.id} | ${e.full_name} | ${e.email} | ${e.phone || '-'} | ${e.salary} | ${e.role} | ${e.hire_date ? new Date(e.hire_date).toLocaleDateString() : '-'} |\n`;
        });
      }
      sections.push(table);
    } else {
      sections.push('### Employees\nNo employees found.');
    }

    // ── Leaves ──
    let leaveQuery = `
      SELECT l.id, l.employee_id, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
             l.type, l.start_date, l.end_date, l.status, l.reason
      FROM leaves l
      LEFT JOIN employees e ON l.employee_id = e.id
    `;
    const leaveParams = [];
    if (!isAdminOrHR && user.role === 'employee') {
      leaveQuery += ` WHERE e.email = ?`;
      leaveParams.push(user.email);
    }
    leaveQuery += ` ORDER BY l.id`;

    const [leaves] = await db.query(leaveQuery, leaveParams);
    if (leaves.length > 0) {
      let table = `### Leaves (${leaves.length} total)\n| ID | Employee | Type | Start | End | Status | Reason |\n|---|---|---|---|---|---|---|\n`;
      leaves.forEach(l => {
        table += `| ${l.id} | ${l.employee_name || 'Employee #' + l.employee_id} | ${l.type || '-'} | ${l.start_date ? new Date(l.start_date).toLocaleDateString() : '-'} | ${l.end_date ? new Date(l.end_date).toLocaleDateString() : '-'} | ${l.status} | ${l.reason || '-'} |\n`;
      });
      sections.push(table);
    }

    // ── Payroll ──
    let payrollQuery = `
      SELECT p.id, p.employee_id, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
             MONTH(p.month_year) AS month, YEAR(p.month_year) AS year,
             p.basic_salary, p.allowances, p.deductions, p.tax, p.net_pay
      FROM payroll p
      LEFT JOIN employees e ON p.employee_id = e.id
    `;
    const payrollParams = [];
    if (!isAdminOrHR && user.role === 'employee') {
      payrollQuery += ` WHERE e.email = ?`;
      payrollParams.push(user.email);
    }
    payrollQuery += ` ORDER BY p.id`;

    const [payroll] = await db.query(payrollQuery, payrollParams);
    if (payroll.length > 0) {
      let table = `### Payroll Records (${payroll.length} total)\n| ID | Employee | Month/Year | Basic Salary | Allowances | Deductions | Tax | Net Pay |\n|---|---|---|---|---|---|---|---|\n`;
      payroll.forEach(p => {
        table += `| ${p.id} | ${p.employee_name || 'Employee #' + p.employee_id} | ${p.month}/${p.year} | ${p.basic_salary} | ${p.allowances} | ${p.deductions} | ${p.tax} | ${p.net_pay} |\n`;
      });
      sections.push(table);
    }

  } catch (err) {
    console.error('Error fetching live DB context:', err);
    sections.push('(Some database information could not be retrieved.)');
  }

  return sections.join('\n\n');
}

exports.query = async (req, res) => {
  const { question } = req.body;
  const user = req.user; // Added from authMiddleware
  if (!question) return res.status(400).json({ error: 'Question is required' });
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    // 1️⃣ Embed the user's question using key rotation
    const queryVector = await withKeyRotation(genAI => getEmbedding(question, genAI));

    // 2️⃣ Retrieve most similar chunks from our SQLite vector store
    const allowedAccessLevels = (user.role === 'admin' || user.role === 'hr') ? ['public', 'confidential'] : ['public'];
    const topChunks = await search(queryVector, 3, allowedAccessLevels);
    const ragContext = topChunks.map(c => c.chunk).join('\n\n');

    // 3️⃣ Fetch comprehensive live database context (Role Based)
    const dbContext = await getLiveDatabaseContext(user);

    // 4️⃣ Build a rich prompt for Gemini LLM
    const prompt = `You are an intelligent AI assistant for a Payroll Management System. You have access to both uploaded documents and the live application database.

## Currently Logged-In User
- **Email**: ${user.email}
- **Role**: ${user.role}
- **User ID**: ${user.id}
- IMPORTANT: When the user says "my", "I", or "me" — they are referring to the employee whose email is **${user.email}**. Always look up their data from the records below using this email address. Never ask them to re-identify themselves.

## Your Instructions
- Answer the user's question accurately using the provided context.
- When listing data, **always use Markdown tables** for a clean presentation.
- Use **bold** for important values, and bullet points for summaries.
- If the user asks "what is my salary", look up the employee with email **${user.email}** in the data below and show their salary.
- If the user asks about a specific employee by ID or name, look them up in the employee data below and give their full details.
- If the user asks about leave status, rejection, or approval, explain the process and show relevant leave records.
- If the user asks about payroll, show relevant payroll records in a table.
- Be conversational, helpful, and concise.
- If you truly don't have the information, say so politely — but always check the live database data first.

## Uploaded Document Context (RAG)
${ragContext || '(No uploaded documents available.)'}

## Live Database Records
${dbContext}

## User's Question
${question}`;

    // 5️⃣ Call Gemini chat model with key rotation
    const answer = await withKeyRotation(async (genAI) => {
      const model = genAI.getGenerativeModel({
        model: process.env.GEMINI_CHAT_MODEL || 'gemini-2.5-flash',
      });
      const result = await model.generateContent([prompt]);
      return (result?.response?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim() || 'I could not generate a response at this time.';
    });

    // 6️⃣ Log the query for admin review
    db.query(
      'INSERT INTO ai_query_logs (user_email, user_role, question) VALUES (?, ?, ?)',
      [user.email, user.role, question]
    ).catch(e => console.error('Failed to log query:', e));

    // 7️⃣ Respond with answer and source snippets
    res.json({
      answer,
      sources: topChunks.map(c => ({ id: c.id, snippet: c.chunk.slice(0, 200), access_level: c.access_level })),
    });
  } catch (err) {
    console.error('RAG query error', err);
    const fallback = 'I could not generate a response at this time. Error: ' + err.message;
    res.json({ answer: fallback, sources: [] });
  }
};

exports.uploadDocument = async (req, res) => {
  const { content, accessLevel } = req.body;
  if (!content) return res.status(400).json({ error: 'Content is required' });
  
  // Default to confidential if admin forgets to select, though UI should prevent this.
  const finalAccessLevel = accessLevel === 'public' ? 'public' : 'confidential';

  try {
    const chunks = content.split(/\n\n+/).map(c => c.trim()).filter(c => c.length > 10);

    let insertedChunks = 0;
    for (const chunk of chunks) {
      const vector = await withKeyRotation(genAI => getEmbedding(chunk, genAI));
      await upsertChunk(chunk, JSON.stringify(vector), finalAccessLevel);
      insertedChunks++;
    }

    res.json({ message: `Successfully uploaded and embedded ${insertedChunks} chunks as ${finalAccessLevel}.` });
  } catch (err) {
    console.error('RAG upload error', err);
    res.status(500).json({ error: 'Failed to upload document.' });
  }
};

exports.getQueryLogs = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, user_email, user_role, question, created_at FROM ai_query_logs ORDER BY created_at DESC LIMIT 200'
    );
    res.json(rows);
  } catch (err) {
    console.error('Failed to fetch query logs:', err);
    res.status(500).json({ error: 'Failed to fetch query logs.' });
  }
};
