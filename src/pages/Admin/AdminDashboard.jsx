// src/pages/Admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/AdminSidebar";
import {
  getAdminStats,
  getPendingProviders,
  getServiceRequests,
} from "../../services/api";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingProviders, setPendingProviders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const statsData = await getAdminStats();
      const pending = await getPendingProviders();
      const reqs = await getServiceRequests();

      setStats(statsData || {});
      setPendingProviders((pending && pending.slice(0, 6)) || []);
      setRequests((reqs && reqs.slice(0, 8)) || []);
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const iv = setInterval(loadDashboard, 30 * 1000);
    return () => clearInterval(iv);
  }, []);

  const toId = (r) => r.requestId || r._id || r.id;

  if (loading || !stats) {
    return (
      <div className="admin-preview-root">
        <AdminSidebar />
        <main className="admin-dashboard-container">
          <div className="loading-shell">Loading dashboard...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-preview-root">
      <AdminSidebar />

      <main className="admin-dashboard-container" role="main">
        <div className="top-row">
          <div className="page-title">
            <h1>Admin Dashboard</h1>
            <p className="subtitle">Overview & quick actions</p>
          </div>

          <div className="top-actions">
            <button
              className="outline-btn"
              onClick={() => {
                localStorage.removeItem("token");
                navigate("/login");
              }}
            >
              Sign out
            </button>
          </div>
        </div>

        <section className="stats-grid">
          <div
            className="stat-card card-acrylic users"
            onClick={() => navigate("/admin/providers")}
          >
            <div className="stat-left">
              <h2>{stats.totalUsers ?? 0}</h2>
              <p>Users</p>
            </div>
            <div className="stat-right">👥</div>
          </div>

          <div
            className="stat-card card-acrylic providers"
            onClick={() => navigate("/admin/providers")}
          >
            <div className="stat-left">
              <h2>{stats.totalProviders ?? 0}</h2>
              <p>Providers</p>
            </div>
            <div className="stat-right">🏪</div>
          </div>

          <div
            className="stat-card card-acrylic active"
            onClick={() => navigate("/admin/requests")}
          >
            <div className="stat-left">
              <h2>{stats.activeRequests ?? 0}</h2>
              <p>Active</p>
            </div>
            <div className="stat-right">⚡</div>
          </div>

          <div
            className="stat-card card-acrylic completed"
            onClick={() => navigate("/admin/requests?filter=completed")}
          >
            <div className="stat-left">
              <h2>{stats.completedServices ?? 0}</h2>
              <p>Completed</p>
            </div>
            <div className="stat-right">✅</div>
          </div>
        </section>

        <div className="row-2">
          <div className="pending-card card-acrylic">
            <div className="card-header">
              <h3>Pending Approvals</h3>
              <button className="link-btn" onClick={() => navigate("/admin/providers")}>
                View all
              </button>
            </div>

            {pendingProviders.length === 0 ? (
              <div className="empty">No pending providers</div>
            ) : (
              <ul className="pending-list">
                {pendingProviders.map((p) => (
                  <li key={p._id} className="pending-row">
                    <div>
                      <strong>{p.name}</strong>
                      <div className="small">{p.businessType || p.role}</div>
                    </div>

                    <div className="row-actions">
                      <button className="ghost-btn" onClick={() => navigate(`/admin/providers`)}>
                        View
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="requests-card card-acrylic">
            <div className="card-header">
              <h3>Recent Requests</h3>
              <button className="link-btn" onClick={() => navigate("/admin/requests")}>
                View all
              </button>
            </div>

            {requests.length === 0 ? (
              <div className="empty">No recent requests</div>
            ) : (
              <ul className="requests-list">
                {requests.map((r) => (
                  <li key={toId(r)} className="request-row">
                    <div className="left">
                      <strong>{r.serviceType}</strong>
                      <div className="small">{r.status}</div>
                    </div>

                    <div className="right">
                      <span className="date">{new Date(r.createdAt).toLocaleDateString()}</span>

                      <button
                        className="view-btn"
                        onClick={() => navigate(`/admin/requests?view=${toId(r)}`)}
                      >
                        View
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="admin-menu-buttons">
          <button onClick={() => navigate("/admin/subscriptions")}>Manage Subscriptions</button>
          <button onClick={() => navigate("/admin/reports")}>View Reports</button>
          <button onClick={() => navigate("/admin/settings")}>Settings</button>
        </div>
      </main>
    </div>
  );
}
