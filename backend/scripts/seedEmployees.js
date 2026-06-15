const axios = require('axios');

// Seed employee data with unique emails to avoid duplicate entry errors
const employees = [
  { name: 'John Doe', email: `john.doe.${Date.now()}@example.com`, department_id: 1, salary: 50000, role: 'employee' },
  { name: 'Jane Smith', email: `jane.smith.${Date.now()}@example.com`, department_id: 1, salary: 60000, role: 'manager' },
  { name: 'Bob Johnson', email: `bob.johnson.${Date.now()}@example.com`, department_id: 2, salary: 55000, role: 'employee' }
];

(async () => {
  for (const emp of employees) {
    try {
      // Use the correct backend port (5005)
      const res = await axios.post('http://localhost:5005/api/employees', emp);
      console.log('Created', res.data);
    } catch (err) {
      console.error('Failed to create', emp.name, err.response?.data || err.message);
    }
  }
})();
