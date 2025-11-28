// src/pages/Admin/AdminSubscriptions.jsx

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminSubscriptions.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function AdminSubscriptions() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  // ----------------------------------------------------
  // LOAD PROVIDERS
  // ----------------------------------------------------
  const load = async () => {
    try {
      const res = await axios.get(`${BASE}/api/admin/users`);
      const list = res.data.filter((u) => u.role === "provider");
      setProviders(list);
    } catch (err) {
      console.error("Admin load subscriptions error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Approve provider
  const approveProvider = async (id) => {
    if (!window.confirm("Approve this provider?")) return;

    try {
      await axios.put(`${BASE}/api/admin/approve/${id}`);
      load();
    } catch (err) {
      console.error("Approve failed:", err);
      alert("Approval failed");
    }
  };

  // Activate subscription
  const activateSubscription = async (id) => {
    const plan = window.prompt(
      "Enter plan type: monthly / quarterly / yearly",
      "monthly"
    );

    if (!plan) return;

    try {
      await axios.put(`${BASE}/api/admin/subscribe/${id}`, { plan });
      load();
    } catch (err) {
      alert("Failed to activate subscription");
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ----------------------------------------------------
  // FILTER PROVIDERS BY SEARCH
  // ----------------------------------------------------
  const filtered = providers.filter((p) => {
    const name = p.name?.toLowerCase() || "";
    const business = p.businessName?.toLowerCase() || "";
    const q = search.toLowerCase();

    return name.includes(q) || business.includes(q);
  });

  if (loading) return <p className="loading">Loading...</p>;

  // ----------------------------------------------------
  // UI
  // ----------------------------------------------------
  return (
    <div className="admin-sub-root">
      <button className="admin-back" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h1>Provider Subscriptions</h1>

      <input
        type="text"
        placeholder="Search provider..."
        className="search-box"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="sub-table">
        <div className="sub-row header">
          <span>Name</span>
          <span>Business</span>
          <span>Status</span>
          <span>Subscription</span>
          <span>Expiry</span>
          <span>Actions</span>
        </div>

        {filtered.length === 0 ? (
          <p className="empty">No providers found</p>
        ) : (
          filtered.map((p) => {
            const id = p._id;
            const sub = p.subscription || {};

            return (
              <div className="sub-row" key={id}>
                <span>{p.name}</span>
                <span>{p.businessName || "—"}</span>

                <span className={`badge status ${p.status}`}>
                  {p.status}
                </span>

                {/* FIXED: Subscription display */}
                <span
                  className={`badge sub ${
                    sub.active ? "active" : "inactive"
                  }`}
                >
                  {sub.plan || "none"}
                </span>

                {/* FIXED: Expiry display */}
                <span>
                  {sub.expiryDate
                    ? new Date(sub.expiryDate).toLocaleDateString()
                    : "—"}
                </span>

                <span className="actions">
                  {p.status === "pending" && (
                    <button
                      className="btn approve"
                      onClick={() => approveProvider(id)}
                    >
                      Approve
                    </button>
                  )}

                  <button
                    className="btn activate"
                    onClick={() => activateSubscription(id)}
                  >
                    Activate Sub
                  </button>
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
