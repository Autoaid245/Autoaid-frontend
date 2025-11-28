
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./Reports.css";

export default function Reports({ adminName = "Admin" }) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProviders: 0,
    completedServices: 0,
  });

  const [serviceRequests, setServiceRequests] = useState([]);
  const [pendingProviders, setPendingProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const reportRef = useRef(null);

  // AUTOAID COLOR PALETTE
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  // ================= LOAD DATA =================

  const loadStats = async () => {
    const res = await fetch("http://localhost:5001/api/admin/stats");
    setStats(await res.json());
  };

  const loadServiceRequests = async () => {
    const res = await fetch("http://localhost:5001/api/admin/service-requests");
    setServiceRequests(await res.json());
  };

  const loadPendingProviders = async () => {
    const res = await fetch("http://localhost:5001/api/admin/pending-providers");
    setPendingProviders(await res.json());
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([
        loadStats(),
        loadServiceRequests(),
        loadPendingProviders(),
      ]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <p>Loading admin dashboard...</p>;

  // ================= DATA MAP =================

  const requestStatusData = [
    { name: "Pending", value: serviceRequests.filter((r) => r.status === "pending").length },
    { name: "Assigned", value: serviceRequests.filter((r) => r.status === "assigned").length },
    { name: "Completed", value: serviceRequests.filter((r) => r.status === "completed").length },
  ];

  // STACKED CHART — using REAL LIVE data
  const stackedBarData = [
    {
      name: "Users",
      users: stats.totalUsers,
      providers: 0,
      completed: 0,
    },
    {
      name: "Providers",
      users: 0,
      providers: stats.totalProviders,
      completed: 0,
    },
    {
      name: "Completed Services",
      users: 0,
      providers: 0,
      completed: stats.completedServices,
    },
  ];

  // ================= PDF EXPORT =================

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`AutoAid_Admin_Report_${new Date().toLocaleDateString()}.pdf`);
  };

  // ================= UI =================

  return (
    <div className="reports-container">

      <button className="back-btn" onClick={() => navigate(-1)}>⬅ Back</button>

      <h1>Admin Reports & Analytics</h1>

      <button className="btn-download" onClick={handleDownloadPDF}>
        Download PDF
      </button>

      <div ref={reportRef} className="report-content">
        <h2 className="report-title">AutoAid Admin Report</h2>
        <p><strong>Admin:</strong> {adminName}</p>
        <p><strong>Date:</strong> {new Date().toLocaleString()}</p>

        {/* SUMMARY CARDS */}
        <div className="cards-container">
          <div className="card"><h3>Total Users</h3><p>{stats.totalUsers}</p></div>
          <div className="card"><h3>Total Providers</h3><p>{stats.totalProviders}</p></div>
          <div className="card"><h3>Completed Services</h3><p>{stats.completedServices}</p></div>
          <div className="card"><h3>Pending Providers</h3><p>{pendingProviders.length}</p></div>
        </div>

        <hr className="divider" />

        {/* CHARTS SIDE BY SIDE */}
        <div className="charts-container">

          {/* STACKED BAR CHART (LIKE SAMPLE IMAGE) */}
          <div className="chart large-chart">
            <h3>System Metrics Comparison (Stacked Bar Chart)</h3>
            <p className="chart-desc">Users vs Providers vs Completed Services</p>

            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={stackedBarData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />

                <Bar dataKey="users" stackId="a" fill="#0088FE" />
                <Bar dataKey="providers" stackId="a" fill="#00C49F" />
                <Bar dataKey="completed" stackId="a" fill="#FFBB28" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* PIE CHART (RIGHT SIDE) */}
          <div className="chart large-chart">
            <h3>Service Requests Status Distribution (Pie Chart)</h3>
            <p className="chart-desc">Proportion of service request statuses</p>

            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={requestStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  label
                >
                  {requestStatusData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

        </div>

        <hr className="divider" />

        {/* TABLES REMAIN UNCHANGED */}

        <section className="table-section">
          <h2>Pending Providers</h2>

          {pendingProviders.length === 0 ? (
            <p>No pending providers</p>
          ) : (
            <table className="styled-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Business Type</th><th>Status</th></tr>
              </thead>
              <tbody>
                {pendingProviders.map((p) => (
                  <tr key={p._id || p.id}>
                    <td>{p.name}</td>
                    <td>{p.email}</td>
                    <td>{p.businessType}</td>
                    <td>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="table-section">
          <h2>Service Requests Overview</h2>

          {serviceRequests.length === 0 ? (
            <p>No service requests yet</p>
          ) : (
            <table className="styled-table">
              <thead>
                <tr><th>User</th><th>Service Type</th><th>Status</th></tr>
              </thead>
              <tbody>
                {serviceRequests.map((r) => (
                  <tr key={r._id || r.requestId || r.id}>
                    <td>{r.userName}</td>
                    <td>{r.serviceType}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

      </div>
    </div>
  );
}
