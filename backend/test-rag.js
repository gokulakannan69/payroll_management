const axios = require('axios');

async function testRAG() {
  const baseURL = 'http://localhost:5010/api';
  
  try {
    console.log('--- 1. Login as Admin ---');
    const adminLogin = await axios.post(`${baseURL}/auth/login`, {
      email: 'admin@gmail.com',
      password: 'password123'
    });
    const adminToken = adminLogin.data.accessToken;
    console.log('Admin token retrieved.');

    console.log('\n--- 2. Login as Employee ---');
    const empLogin = await axios.post(`${baseURL}/auth/login`, {
      email: 'user@gmail.com',
      password: 'password123'
    });
    const empToken = empLogin.data.accessToken;
    console.log('Employee token retrieved.');

    console.log('\n--- 3. Admin uploads Public Doc ---');
    await axios.post(`${baseURL}/rag/upload`, {
      content: 'PUBLIC POLICY: The office lunch break is exactly between 1:00 PM and 2:00 PM every day.',
      accessLevel: 'public'
    }, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log('Public document uploaded.');

    console.log('\n--- 4. Admin uploads Confidential Doc ---');
    await axios.post(`${baseURL}/rag/upload`, {
      content: 'CONFIDENTIAL POLICY: The secret company vault combination is 99-88-77.',
      accessLevel: 'confidential'
    }, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log('Confidential document uploaded.');

    console.log('\n--- 5. Employee Queries Public Doc ---');
    const empQuery1 = await axios.post(`${baseURL}/rag/query`, {
      question: 'When is the office lunch break?'
    }, { headers: { Authorization: `Bearer ${empToken}` } });
    console.log('Employee Answer (Lunch):', empQuery1.data.answer);

    console.log('\n--- 6. Employee Queries Confidential Doc ---');
    const empQuery2 = await axios.post(`${baseURL}/rag/query`, {
      question: 'What is the secret company vault combination?'
    }, { headers: { Authorization: `Bearer ${empToken}` } });
    console.log('Employee Answer (Vault):', empQuery2.data.answer);

    console.log('\n--- 7. Admin Queries Confidential Doc ---');
    const adminQuery = await axios.post(`${baseURL}/rag/query`, {
      question: 'What is the secret company vault combination?'
    }, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log('Admin Answer (Vault):', adminQuery.data.answer);

    console.log('\n✅ All tests completed successfully!');

  } catch (err) {
    console.error('Test failed:', err.response?.data || err.message);
  }
}

testRAG();
