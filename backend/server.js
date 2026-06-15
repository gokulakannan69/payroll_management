const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const payrollRoutes = require('./routes/payrollRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const aiRoutes = require('./routes/aiRoutes');
const ragRoutes = require('./routes/ragRoutes');
const apiKeysRoutes = require('./routes/apiKeysRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const { authMiddleware } = require('./middleware/auth');

// Routes
app.use('/api/auth', authRoutes); // Auth routes are public
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/employees', authMiddleware, employeeRoutes);
app.use('/api/payroll', authMiddleware, payrollRoutes);
app.use('/api/leaves', authMiddleware, leaveRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/departments', authMiddleware, require('./routes/departmentRoutes'));
app.use('/api/rag', authMiddleware, ragRoutes);
app.use('/api/keys', authMiddleware, apiKeysRoutes);

// Simple health check
app.get('/', (req, res) => {
  res.send('Payroll Management Backend is running');
});

// Error handling middleware (must be after routes)
app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
