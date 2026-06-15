import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

function Analytics() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    // Fetch quarterly analytics data
    axios.get('/api/analytics/quarterly').then(res => setReports(res.data));
  }, []);

  const data = reports.map(r => ({
    quarter: `${r.quarter}-${r.year}`,
    total_salary: r.total_salary,
    net_salary: r.net_salary,
  }));

  return (
    <div className="container">
      <h1>Quarterly Analytics</h1>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <XAxis dataKey="quarter" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total_salary" fill="var(--color-primary)" name="Total Salary" />
          <Bar dataKey="net_salary" fill="var(--color-primary-dark)" name="Net Salary" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default Analytics;
