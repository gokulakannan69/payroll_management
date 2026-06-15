const axios = require('axios');

const payload = {
  name: 'John Doe',
  email: 'john@example.com',
  department_id: 1,
  salary: 5000,
  role: 'employee'
};

axios.post('http://localhost:5005/api/employees', payload)
  .then(res => {
    console.log('Response status:', res.status);
    console.log('Data:', res.data);
  })
  .catch(err => {
    if (err.response) {
      console.error('Error status:', err.response.status);
      console.error('Error data:', err.response.data);
    } else {
      console.error('Error:', err.message);
    }
  });
