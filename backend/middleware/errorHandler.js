// middleware/errorHandler.js
/**
 * Centralized error handling middleware.
 * Captures any error thrown in the request pipeline and sends a JSON response.
 * Additionally, it specifically handles malformed JSON payloads (SyntaxError).
 */
module.exports = (err, req, res, next) => {
  // Log the error for debugging (avoid leaking stack traces to client in production)
  console.error('Error middleware caught:', err);

  // Handle invalid JSON body (express.json() throws a SyntaxError)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ error: message });
};
