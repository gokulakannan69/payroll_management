const axios = require('axios');
(async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/ai/chat', { message: 'hei' }, { headers: { 'Content-Type': 'application/json' } });
    console.log('Response:', res.data);
  } catch (err) {
    console.error('Error:', err.message);
    if (err.response) console.error('Status:', err.response.status, err.response.data);
  }
})();
