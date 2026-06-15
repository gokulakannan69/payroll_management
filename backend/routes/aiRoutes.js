// backend/routes/aiRoutes.js
const express = require('express');
const router = express.Router();

// Import the RAG controller for all AI responses (now DB-aware)
const ragController = require('../controllers/ragController');

/**
 * POST /api/ai/chat
 * All questions are delegated to the RAG controller which now has
 * full access to live database context + uploaded document context.
 */
router.post('/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  // Delegate everything to the smart RAG controller
  req.body.question = message;
  await ragController.query(req, res);
});

// Simple health/status endpoint for the AI service
router.get('/status', (req, res) => {
  res.json({ message: 'AI route operational' });
});

module.exports = router;
