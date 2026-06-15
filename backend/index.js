require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Import route modules
const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const payrollRoutes = require('./routes/payrollRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const ragRoutes = require('./routes/ragRoutes');
const apiKeysRoutes = require('./routes/apiKeysRoutes');

const { authMiddleware } = require('./middleware/auth');

// Auth routes – no token required
app.use('/api/auth', authRoutes);

app.use('/api/employees', authMiddleware, employeeRoutes);
app.use('/api/payroll', authMiddleware, payrollRoutes);
app.use('/api/leaves', authMiddleware, leaveRoutes);
app.use('/api/departments', authMiddleware, departmentRoutes);
// app.use('/api/analytics', authMiddleware, analyticsRoutes); // disabled – not defined
// app.use('/api/ai', authMiddleware, aiRoutes); // disabled – not defined
app.use('/api/rag', authMiddleware, ragRoutes);
app.use('/api/keys', authMiddleware, apiKeysRoutes);

app.get('/', (req, res) => {
  res.send('Payroll Management Backend is running');
});

app.listen(port, () => {
  console.log(`Backend server listening on port ${port}`);
});
  