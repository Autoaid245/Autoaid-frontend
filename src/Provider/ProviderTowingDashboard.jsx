// src/Provider/ProviderTowingDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import BusinessSettingsButton from "../components/BusinessSettingsButton";
import "./ProviderTowingDashboard.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function ProviderTowingDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const providerId = user?._id || user?.id;

  // groups
  const [pending, setPending] = useState([]);
  const [ongoing, setOngoing] = useState([]);
  const [completed, setCompleted] = useState([]);

  // UI / control
  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest
  const [earnings, setEarnings] = useState({ total: 0, month: 0, count: 0 });

  // notification
  const soundRef = useRef(null);
  const prevPendingCountRef = useRef(0);
  const [toast, setToast] = useState(null);

  // animations toggle (perf)
  const [enableAnimations] = useState(true);

  // ----- load subscription, requests, earnings -----
  const loadSubscription = async () => {
    try {
      const res = await axios.get(`${BASE}/api/providers/${providerId}/subscription`);
      setSubscription(res.data.subscription || { active: false, plan: null });
    } catch (err) {
      setSubscription({ active: false, plan: null });
    }
  };

  const loadEarnings = async (assignedList = []) => {
    try {
      const res = await axios.get(`${BASE}/api/providers/${providerId}/earnings`);
      if (res?.data) {
        setEarnings(res.data);
        return;
      }
    } catch (err) {
      // fallback compute
    }
    const perJobRate = 3000;
    const count = (assignedList.filter((r) => r.status === "completed").length || completed.length);
    const total = count * perJobRate;
    setEarnings({ total, month: Math.round(total * 0.3), count });
  };

  const loadRequests = async () => {
    try {
      // available towing + assigned to provider
      const [pendingRes, providerRes] = await Promise.all([
        axios.get(`${BASE}/api/towing/available`), // available (unassigned) towing requests
        axios.get(`${BASE}/api/towing/byProvider/${providerId}`) // provider's assigned requests
      ]);

      const pendingList = Array.isArray(pendingRes.data) ? pendingRes.data : [];
      const assignedList = Array.isArray(providerRes.data) ? providerRes.data : [];

      // pending (unassigned)
      setPending(pendingList);

      // ongoing: assigned and not completed
      setOngoing(assignedList.filter((r) => r.status && r.status.toLowerCase() !== "completed"));

      // completed
      setCompleted(assignedList.filter((r) => (r.status || "").toLowerCase() === "completed"));

      // earnings
      await loadEarnings(assignedList);

      // notifications if new pending
      const prev = prevPendingCountRef.current || 0;
      const nowCount = pendingList.length;
      if (nowCount > prev) {
        if (soundRef.current) {
          try { soundRef.current.currentTime = 0; soundRef.current.play(); } catch (e) {}
        }
        setToast({ type: "new", text: `New towing request(s): ${nowCount - prev}` });
        setTimeout(() => setToast(null), 3500);
      }
      prevPendingCountRef.current = nowCount;
    } catch (err) {
      console.error("Load requests error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!providerId) return;
    loadSubscription();
    loadRequests();
    const iv = setInterval(loadRequests, 6000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  // ----- accept & update -----
  const acceptRequest = async (requestId) => {
    if (!subscription?.active) {
      alert("Subscription required to accept requests.");
      return;
    }
    try {
      await axios.post(`${BASE}/api/towing/${requestId}/assign`, { providerId });
      await loadRequests();
      setToast({ type: "success", text: "Accepted request" });
      setTimeout(() => setToast(null), 2200);
    } catch (err) {
      console.error("Accept error:", err);
      alert("Failed to accept request");
    }
  };

  const updateStatus = async (requestId, status) => {
    try {
      await axios.patch(`${BASE}/api/towing/${requestId}/status`, { status });
      await loadRequests();
      setToast({ type: "success", text: `Status updated: ${status}` });
      setTimeout(() => setToast(null), 2000);
    } catch (err) {
      console.error("Update status error:", err);
      alert("Failed to update status");
    }
  };

  const confirmLogout = () => {
    logout();
    navigate("/login");
  };

  // ----- search & sort helpers -----
  const matchQuery = (r) => {
    if (!q) return true;
    const lq = q.toLowerCase();
    return (
      (r.userName || "").toLowerCase().includes(lq) ||
      (r.userPhone || r.userPhoneNumber || "").toLowerCase().includes(lq) ||
      (r.issue || "").toLowerCase().includes(lq) ||
      (r.vehicleInfo || "").toLowerCase().includes(lq) ||
      (r.address || "").toLowerCase().includes(lq)
    );
  };

  const sortList = (list) => {
    return list.slice().sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
  };

  // prepare visible lists
  const visiblePending = sortList(pending.filter(matchQuery));
  const visibleOngoing = sortList(ongoing.filter(matchQuery));
  const visibleCompleted = sortList(completed.filter(matchQuery));

  const totalPending = pending.length;
  const totalOngoing = ongoing.length;
  const totalCompleted = completed.length;

  // fallback id getter
  const getId = (r) => r.requestId || r._id || r.id || (r._doc && (r._doc.requestId || r._doc._id));

  if (loading) {
    return (
      <div className="provider-towing-upgraded loading-state">
        <p>Loading towing dashboard…</p>
      </div>
    );
  }

  return (
    <div className={`provider-towing-upgraded ${enableAnimations ? "has-anim" : ""}`}>

      {/* audio */}
      <audio ref={soundRef} src="/sounds/notification.mp3" preload="auto" />

      {/* toast */}
      {toast && (
        <div className={`pt-toast ${toast.type === "new" ? "toast-new" : "toast-success"}`}>
          {toast.text}
        </div>
      )}

      {/* header */}
      <header className="pt-top">
        <div className="pt-left">
          <h1 className="pt-title">Towing Provider Dashboard</h1>
          <div className="pt-sub">Welcome back, <strong>{user?.name}</strong></div>
        </div>

        <div className="pt-right">
          <div className="pt-controls">
            <div className="search-wrap">
              <input
                placeholder="Search user, vehicle, address..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="search-input"
              />
            </div>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select small">
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>

            <button className="btn settings-btn" onClick={() => navigate("/provider/settings")}>
              <BusinessSettingsButton />
            </button>

            <button className="btn logout" onClick={() => setShowLogout(true)}>Logout</button>
          </div>

          <div className="badges">
            <div className="badge pending">Pending: {totalPending}</div>
            <div className="badge ongoing">Ongoing: {totalOngoing}</div>
            <div className="badge done">Completed: {totalCompleted}</div>
          </div>
        </div>
      </header>

      {/* top row */}
      <section className="top-row">
        <div className="card earnings-card">
          <h3>Earnings</h3>
          <div className="earnings-amount">₦{earnings.total?.toLocaleString?.() ?? earnings.total}</div>
          <div className="earnings-meta">
            <span>Month: ₦{earnings.month?.toLocaleString?.() ?? earnings.month}</span>
            <span>Jobs: {earnings.count ?? 0}</span>
          </div>
        </div>

        <div className="card stats-card">
          <h4>Quick Actions</h4>
          <div className="row-actions">
            <button onClick={() => navigate("/provider/pending")} className="btn small">My Pending</button>
            <button onClick={() => loadRequests()} className="btn small outline">Refresh</button>
            <button onClick={() => navigate("/provider/subscription")} className="btn small">Subscription</button>
          </div>
        </div>
      </section>

      {/* main */}
      <main className="pt-main">

        {/* Pending */}
        <section className="section-col">
          <h2 className="section-title">Pending Towing Requests</h2>
          {visiblePending.length === 0 ? (
            <div className="empty-note">No pending towing requests.</div>
          ) : (
            <div className="list">
              {visiblePending.map((r) => {
                const id = getId(r);
                return (
                  <article key={id} className="req-card pulse">
                    <div className="req-left">
                      <div className="req-issue">{r.issue || "Towing request"}</div>
                      <div className="req-meta">{r.userName} • {r.userPhone || "No phone"}</div>
                      <div className="req-small">{r.vehicleInfo || "Vehicle N/A"} • {r.address || "No address"}</div>
                    </div>

                    <div className="req-right">
                      <div className="small-muted">Created: {new Date(r.createdAt).toLocaleString()}</div>
                      <button
                        className={`btn accept ${subscription?.active ? "" : "disabled"}`}
                        disabled={!subscription?.active}
                        onClick={() => acceptRequest(id)}
                      >
                        {subscription?.active ? "Accept" : "Subscribe to Accept"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Ongoing */}
        <section className="section-col">
          <h2 className="section-title">Ongoing Towing</h2>
          {visibleOngoing.length === 0 ? (
            <div className="empty-note">No ongoing towing jobs.</div>
          ) : (
            <div className="list">
              {visibleOngoing.map((r) => {
                const id = getId(r);
                return (
                  <article key={id} className="req-card">
                    <div className="req-left">
                      <div className="req-issue">{r.towType || r.issue || "Towing"}</div>
                      <div className="req-meta">{r.userName} • {r.userPhone}</div>
                      <div className="req-small">{r.vehicleInfo} • {r.address}</div>
                    </div>

                    <div className="req-right">
                      <div className="small-muted">Status: {r.status}</div>

                      <div className="actions-col">
                        {String(r.status).toLowerCase() === "assigned" && (
                          <button className="btn" onClick={() => updateStatus(id, "on_way")}>Mark On The Way</button>
                        )}
                        {String(r.status).toLowerCase() === "on_way" && (
                          <button className="btn danger" onClick={() => updateStatus(id, "completed")}>Complete</button>
                        )}

                        <button className="btn outline" onClick={() => navigate(`/provider/map/${id}?service=towing`)}>Navigate</button>
                        <button className="btn outline" onClick={() => navigate(`/provider/chat/${id}`)}>Chat</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Completed */}
        <section className="section-col">
          <h2 className="section-title">Completed</h2>
          {visibleCompleted.length === 0 ? (
            <div className="empty-note">No completed towing jobs yet.</div>
          ) : (
            <div className="list">
              {visibleCompleted.map((r) => {
                const id = getId(r);
                return (
                  <article key={id} className="req-card completed">
                    <div className="req-left">
                      <div className="req-issue">{r.issue}</div>
                      <div className="req-meta">{r.userName} • {r.userPhone}</div>
                      <div className="req-small">{r.vehicleInfo} • {r.address}</div>
                    </div>

                    <div className="req-right">
                      <div className="small-muted">Completed: {new Date(r.updatedAt || r.createdAt).toLocaleString()}</div>
                      <button className="btn outline" onClick={() => navigate(`/provider/map/${id}?service=towing`)}>View Route</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

      </main>

      {/* logout modal */}
      {showLogout && (
        <div className="modal-overlay" onClick={() => setShowLogout(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout?</p>
            <div className="modal-actions">
              <button className="btn outline" onClick={() => setShowLogout(false)}>Cancel</button>
              <button className="btn danger" onClick={confirmLogout}>Logout</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
