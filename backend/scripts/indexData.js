const fs = require('fs');
const path = require('path');
const { upsertChunk } = require('../models/vectorStore');
// Gemini SDK
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// OpenAI client removed; using Gemini embeddings

// Simple splitter: split by double newlines, then ensure each chunk <= 200 words
function splitIntoChunks(text, maxWords = 200) {
  const paragraphs = text.split(/\n\s*\n/);
  const chunks = [];
  let current = '';
  let count = 0;
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).length;
    if (count + words > maxWords) {
      if (current) chunks.push(current.trim());
      current = para + '\n\n';
      count = words;
    } else {
      current += para + '\n\n';
      count += words;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function embedText(text) {
  // Gemini embedding model
  const model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
  const result = await model.embedContent({ content: { role: 'user', parts: [{ text }] } });
  // result.embedding is an array of numbers
  return result.embedding?.values || result.embedding;
}

async function indexFile(filePath, accessLevel = 'public') {
  const absolute = path.resolve(filePath);
  const content = fs.readFileSync(absolute, 'utf8');
  const chunks = splitIntoChunks(content);
  for (const chunk of chunks) {
    const vector = await embedText(chunk);
    // Store vector as JSON string for ease of retrieval
    await upsertChunk(chunk, JSON.stringify(vector), accessLevel);
    console.log(`Indexed chunk [${accessLevel}] (${chunk.slice(0, 30)}...)`);
  }
}

(async () => {
  try {
    console.log('Indexing payroll policy document (Public)...');
    await indexFile(path.join(__dirname, '..', 'documents', 'payroll_policy.md'), 'public');
    console.log('Indexing DB schema (Confidential)...');
    await indexFile(path.join(__dirname, '..', 'models', 'schema.sql'), 'confidential');
    console.log('RAG indexing completed.');
    process.exit(0);
  } catch (err) {
    console.error('Indexing error:', err);
    process.exit(1);
  }
})();
