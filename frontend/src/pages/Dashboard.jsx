import React, { useState, useEffect } from 'react';
import InfoCard from '../components/InfoCard';
import './Dashboard.css';

function Dashboard() {
  const [pendingPayroll, setPendingPayroll] = useState(0);
  const [payrollThisMonth, setPayrollThisMonth] = useState(0);
  const userRole = localStorage.getItem('userRole') || 'employee';

  useEffect(() => {
    const fetchData = async () => {
      if (userRole === 'employee') return; // Employees don't have access to this data
      try {
        const [empRes, payrollRes] = await Promise.all([
          fetch('/api/employees', { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } }),
          fetch('/api/payroll', { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })
        ]);
        if (!empRes.ok || !payrollRes.ok) return;

        const employees = await empRes.json();
        const payrolls = await payrollRes.json();

        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const paidSet = new Set(
          payrolls
            .filter(p => p.month === month && p.year === year)
            .map(p => p.employee_id)
        );
        const pendingCount = employees.filter(e => !paidSet.has(e.id)).length;
        setPendingPayroll(pendingCount);

        const monthPayrolls = payrolls.filter(p => p.month === month && p.year === year);
        const totalNet = monthPayrolls.reduce((sum, p) => sum + (Number(p.net_salary) || 0), 0);
        setPayrollThisMonth(totalNet);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      }
    };
    fetchData();
  }, [userRole]);

  return (
    <div className="dashboard-content">
      <h1 className="title">Payroll Management Dashboard</h1>
      <p>Welcome! {userRole === 'employee' ? 'Use the navigation to view your payroll, leaves, and access the AI Assistant.' : 'Use the navigation to manage employees, payroll, leaves, and more.'}</p>
      
      {userRole !== 'employee' && (
        <div className="cards-grid">
          <InfoCard
            title="Pending Payroll Approvals"
            value={pendingPayroll}
            icon={<span>🕒</span>}
          />
          <InfoCard
            title="Payroll This Month"
            value={`$${payrollThisMonth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={<span>💰</span>}
          />
        </div>
      )}
    </div>
  );
}

export default Dashboard;
