const axios = require('axios');
console.log('--- TEST START ---');

(async () => {
  try {
    const loginRes = await axios.post('http://localhost:5010/api/auth/login', {
      email: 'admin@gmail.com',
      password: 'admin123'
    }, { headers: { 'Content-Type': 'application/json' }, withCredentials: true });
    console.log('Login response status:', loginRes.status);
    console.log('Login response data:', loginRes.data);
    const token = loginRes.data.accessToken;
    if (!token) {
      console.error('No token received');
      return;
    }
    const empRes = await axios.get('http://localhost:5010/api/employees', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Employees data:', empRes.data);
  } catch (err) {
    if (err.response) {
      console.error('Error status:', err.response.status);
      console.error('Error data:', err.response.data);
    } else {
      console.error('Error message:', err.message);
    }
  }
})();
