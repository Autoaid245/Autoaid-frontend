// ProviderGarageDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import BusinessSettingsButton from "../components/BusinessSettingsButton";
import "./ProviderGarageDashboard.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function ProviderGarageDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const providerId = user?._id || user?.id;

  // request groups
  const [pending, setPending] = useState([]);
  const [ongoing, setOngoing] = useState([]);
  const [completed, setCompleted] = useState([]);

  // ui / helper state
  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);
  const [subscription, setSubscription] = useState(null);

  // search / filter
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | pending | ongoing | completed
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest

  // earnings
  const [earnings, setEarnings] = useState({ total: 0, month: 0, count: 0 });

  // notification (sound + toast)
  const soundRef = useRef(null);
  const prevPendingCountRef = useRef(0);
  const [toast, setToast] = useState(null);

  // controls whether animations are enabled (for perf)
  const [enableAnimations] = useState(true);

  // fetch subscription / earnings / requests
  const loadSubscription = async () => {
    try {
      const res = await axios.get(`${BASE}/api/providers/${providerId}/subscription`);
      setSubscription(res.data.subscription || { active: false, plan: null });
    } catch {
      setSubscription({ active: false, plan: null });
    }
  };

  const loadEarnings = async (assignedList = []) => {
    try {
      const res = await axios.get(`${BASE}/api/providers/${providerId}/earnings`);
      // expected format: { total, month, count }
      if (res?.data) {
        setEarnings(res.data);
        return;
      }
    } catch {
      // fallback: compute from completed[] if endpoint not present
    }

    // fallback compute: assume fixed rate per completed job
    const perJobRate = 3000; // local currency fallback (tweak to your country)
    const total = (assignedList.filter((r) => r.status === "completed").length || completed.length) * perJobRate;
    setEarnings({ total, month: Math.round(total * 0.3), count: assignedList.filter((r) => r.status === "completed").length || completed.length });
  };

  const loadRequests = async () => {
    try {
      const [pendingRes, providerRes] = await Promise.all([
        axios.get(`${BASE}/api/garage/available`),
        axios.get(`${BASE}/api/garage/byProvider/${providerId}`)
      ]);

      const pendingList = Array.isArray(pendingRes.data) ? pendingRes.data : [];
      const assignedList = Array.isArray(providerRes.data) ? providerRes.data : [];

      // pending only non-assigned pending
      setPending(pendingList);

      // ongoing: assigned and not completed
      setOngoing(assignedList.filter((r) => r.status !== "completed"));

      // completed
      setCompleted(assignedList.filter((r) => r.status === "completed"));

      // earnings fallback
      await loadEarnings(assignedList);

      // sound notification when new pending appears
      const prevCount = prevPendingCountRef.current || 0;
      const newCount = pendingList.length;
      if (newCount > prevCount) {
        // play sound + show toast
        if (soundRef.current) {
          try { soundRef.current.currentTime = 0; soundRef.current.play(); } catch(e) {}
        }
        setToast({ type: "new", text: `New request (${newCount - prevCount})` });
        setTimeout(() => setToast(null), 3500);
      }
      prevPendingCountRef.current = newCount;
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

  // Accept request
  const acceptRequest = async (requestId) => {
    if (!subscription?.active) {
      alert("Subscription required to accept requests.");
      return;
    }
    try {
      await axios.post(`${BASE}/api/garage/${requestId}/assign`, { providerId });
      await loadRequests();
      setToast({ type: "success", text: "Accepted request" });
      setTimeout(() => setToast(null), 2200);
    } catch (err) {
      console.error(err);
      alert("Failed to accept request");
    }
  };

  // Update status
  const updateStatus = async (requestId, status) => {
    try {
      await axios.patch(`${BASE}/api/garage/${requestId}/status`, { status });
      await loadRequests();
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    }
  };

  const confirmLogout = () => {
    logout();
    navigate("/login");
  };

  // FILTER+SEARCH helpers
  const matchQuery = (r) => {
    if (!q) return true;
    const lq = q.toLowerCase();
    return (
      (r.userName || "").toLowerCase().includes(lq) ||
      (r.userPhone || "").toLowerCase().includes(lq) ||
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

  // prepare visible lists (apply search + statusFilter)
  const visiblePending = sortList(pending.filter(matchQuery));
  const visibleOngoing = sortList(ongoing.filter(matchQuery));
  const visibleCompleted = sortList(completed.filter(matchQuery));

  // UI: combined count for header badges
  const totalPending = pending.length;
  const totalOngoing = ongoing.length;
  const totalCompleted = completed.length;

  return (
    <div className={`provider-garage-upgraded ${enableAnimations ? "has-anim" : ""}`}>
      {/* audio (sound notification) */}
      <audio ref={soundRef} src="/sounds/notification.mp3" preload="auto" />

      {/* TOAST */}
      {toast && (
        <div className={`pg-toast ${toast.type === "new" ? "toast-new" : "toast-success"}`}>
          {toast.text}
        </div>
      )}

      {/* HEADER */}
      <header className="pg-top">
        <div className="pg-left">
          <h1 className="pg-title">Garage Provider Dashboard</h1>
          <div className="pg-sub">Welcome back, <strong>{user?.name}</strong></div>
        </div>

        <div className="pg-right">
          <div className="pg-controls">
            <div className="search-wrap">
              <input
                placeholder="Search requests, user, phone, address..."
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

      {/* TOP ROW: Earnings + Quick Stats */}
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

      {/* MAIN: Three Sections */}
      <main className="pg-main">
        {/* Pending */}
        <section className="section-col">
          <h2 className="section-title">Pending Requests</h2>
          {visiblePending.length === 0 ? (
            <div className="empty-note">No pending requests right now.</div>
          ) : (
            <div className="list">
              {visiblePending.map((r) => (
                <article key={r.requestId} className="req-card pulse">
                  <div className="req-left">
                    <div className="req-issue">{r.issue || "Mechanical issue"}</div>
                    <div className="req-meta">{r.userName} • {r.userPhone || "No phone"}</div>
                    <div className="req-small">{r.vehicleInfo || "Vehicle info N/A"} • {r.address || "No address"}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Created: {new Date(r.createdAt).toLocaleString()}</div>
                    <button
                      className={`btn accept ${subscription?.active ? "" : "disabled"}`}
                      disabled={!subscription?.active}
                      onClick={() => acceptRequest(r.requestId)}
                    >
                      {subscription?.active ? "Accept" : "Subscribe to Accept"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Ongoing */}
        <section className="section-col">
          <h2 className="section-title">Ongoing Requests</h2>
          {visibleOngoing.length === 0 ? (
            <div className="empty-note">No ongoing jobs.</div>
          ) : (
            <div className="list">
              {visibleOngoing.map((r) => (
                <article key={r.requestId} className="req-card">
                  <div className="req-left">
                    <div className="req-issue">{r.issue || "Service"}</div>
                    <div className="req-meta">{r.userName} • {r.userPhone}</div>
                    <div className="req-small">{r.vehicleInfo} • {r.address}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Status: {r.status}</div>

                    <div className="actions-col">
                      {r.status === "assigned" && <button className="btn" onClick={() => updateStatus(r.requestId, "on_way")}>Mark On The Way</button>}
                      {r.status === "on_way" && <button className="btn danger" onClick={() => updateStatus(r.requestId, "completed")}>Complete</button>}

                      <button className="btn outline" onClick={() => navigate(`/provider/map/${r.requestId}?service=garage`)}>Navigate</button>
                      <button className="btn outline" onClick={() => navigate(`/provider/chat/${r.requestId}`)}>Chat</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Completed */}
        <section className="section-col">
          <h2 className="section-title">Completed</h2>
          {visibleCompleted.length === 0 ? (
            <div className="empty-note">No completed jobs yet.</div>
          ) : (
            <div className="list">
              {visibleCompleted.map((r) => (
                <article key={r.requestId} className="req-card completed">
                  <div className="req-left">
                    <div className="req-issue">{r.issue}</div>
                    <div className="req-meta">{r.userName} • {r.userPhone}</div>
                    <div className="req-small">{r.vehicleInfo} • {r.address}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Completed: {new Date(r.updatedAt || r.createdAt).toLocaleString()}</div>
                    <button className="btn outline" onClick={() => navigate(`/provider/map/${r.requestId}?service=garage`)}>View Route</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Logout Modal */}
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
