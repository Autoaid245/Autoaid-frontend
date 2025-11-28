
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import BusinessSettingsButton from "../components/BusinessSettingsButton";
import "./ProviderAmbulanceDashboard.css"; 

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function ProviderAmbulanceDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const providerId = user?._id || user?.id;


  const [pending, setPending] = useState([]);
  const [ongoing, setOngoing] = useState([]);
  const [completed, setCompleted] = useState([]);


  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);
  const [subscription, setSubscription] = useState({ active: false, plan: null });
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("newest"); 
  const [toast, setToast] = useState(null);
  const soundRef = useRef(null);
  const prevPendingCountRef = useRef(0);
  const [earnings, setEarnings] = useState({ total: 0, month: 0, count: 0 });
  const [enableAnimations] = useState(true);

 
  const getId = (r) => r?.requestId || r?._id || r?.id;

  
  const loadSubscription = async () => {
    try {
      const res = await axios.get(`${BASE}/api/admin/users`);
      const me = Array.isArray(res.data)
        ? res.data.find((u) => u._id === providerId || u.id === providerId)
        : null;
      setSubscription(me?.subscription || { active: false, plan: null });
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
    } catch {
      
    }

   
    const perJobRate = 8000; 
    const completedCount =
      assignedList.filter((r) => (r.status || "").toLowerCase() === "completed").length ||
      completed.length;
    const total = completedCount * perJobRate;
    setEarnings({ total, month: Math.round(total * 0.33), count: completedCount });
  };


  const loadRequests = async () => {
    try {
      const res = await axios.get(`${BASE}/api/ambulance/byProvider/${providerId}`);
      const list = Array.isArray(res.data) ? res.data : [];

     
      const p = list.filter((r) => (r.status || "").toLowerCase() === "pending");
      const o = list.filter((r) => {
        const s = (r.status || "").toLowerCase();
        return (
          s === "assigned" ||
          s === "on_way" ||
          s === "ontheway" ||
          s === "on-the-way" ||
          s === "arrived" ||
          s === "transporting"
        );
      });
      const c = list.filter((r) => (r.status || "").toLowerCase() === "completed");

      setPending(p);
      setOngoing(o);
      setCompleted(c);

      
      await loadEarnings(list);

     
      const prev = prevPendingCountRef.current || 0;
      const nowCount = p.length;
      if (nowCount > prev) {
        if (soundRef.current) {
          try {
            soundRef.current.currentTime = 0;
            soundRef.current.play();
          } catch {}
        }
        setToast({ type: "new", text: `New ambulance request (${nowCount - prev})` });
        setTimeout(() => setToast(null), 3500);
      }
      prevPendingCountRef.current = nowCount;
    } catch (err) {
      console.error("Load ambulance requests error:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- initial load + polling ---
  useEffect(() => {
    if (!providerId) return;
    loadSubscription();
    loadRequests();
    const iv = setInterval(loadRequests, 6000);
    return () => clearInterval(iv);
   
  }, [providerId]);

  // --- accept request ---
  const acceptRequest = async (r) => {
    const id = getId(r);
    if (!subscription?.active) {
      alert("Subscription required to accept ambulance requests.");
      return;
    }
    try {
      await axios.post(`${BASE}/api/ambulance/assign/${id}`, { providerId });
      setToast({ type: "success", text: "Accepted request" });
      setTimeout(() => setToast(null), 2200);
      await loadRequests();
    } catch (err) {
      console.error("Accept error:", err);
      alert("Failed to accept request.");
    }
  };

  // --- update status ---
  const updateStatus = async (r, status) => {
    const id = getId(r);
    try {
      await axios.patch(`${BASE}/api/ambulance/${id}/status`, { status });
      setToast({ type: "success", text: `Status: ${status}` });
      setTimeout(() => setToast(null), 1600);
      await loadRequests();
    } catch (err) {
      console.error("Update status error:", err);
      alert("Failed to update status");
    }
  };

  // --- logout confirm ---
  const confirmLogout = () => {
    logout();
    navigate("/login");
  };

 
  const matchQuery = (r) => {
    if (!q) return true;
    const lq = q.toLowerCase();
    return (
      (r.userName || "").toLowerCase().includes(lq) ||
      (r.userPhone || "").toLowerCase().includes(lq) ||
      (r.address || "").toLowerCase().includes(lq)
    );
  };

  const sortList = (list) => {
    return list.slice().sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
  };

  const visiblePending = sortList(pending.filter(matchQuery));
  const visibleOngoing = sortList(ongoing.filter(matchQuery));
  const visibleCompleted = sortList(completed.filter(matchQuery));

  if (loading) return <div style={{ padding: 22 }}>Loading ambulance dashboard…</div>;

  return (
    <div className={`provider-garage-upgraded ${enableAnimations ? "has-anim" : ""}`}>
    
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
          <h1 className="pg-title">Ambulance Provider Dashboard</h1>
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

           
            <div className="settings-btn" onClick={() => navigate("/provider/settings")}>
              <BusinessSettingsButton />
            </div>

            <button className="btn logout" onClick={() => setShowLogout(true)}>Logout</button>
          </div>

          <div className="badges">
            <div className="badge pending">Pending: {pending.length}</div>
            <div className="badge ongoing">Ongoing: {ongoing.length}</div>
            <div className="badge done">Completed: {completed.length}</div>
          </div>
        </div>
      </header>

      {/* TOP ROW: Earnings + Quick Actions */}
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
            <button onClick={() => navigate("/provider/ambulance/pending")} className="btn small">My Pending</button>
            <button onClick={() => loadRequests()} className="btn small outline">Refresh</button>
            <button onClick={() => navigate("/provider/subscription")} className="btn small">Subscription</button>
          </div>
        </div>
      </section>

      {/* MAIN: Three sections */}
      <main className="pg-main">
        {/* Pending */}
        <section className="section-col">
          <h2 className="section-title">Pending Requests</h2>
          {visiblePending.length === 0 ? (
            <div className="empty-note">No pending requests right now.</div>
          ) : (
            <div className="list">
              {visiblePending.map((r) => (
                <article key={getId(r)} className="req-card pulse">
                  <div className="req-left">
                    <div className="req-issue">{r.issue || "Medical assistance required"}</div>
                    <div className="req-meta">{r.userName} • {r.userPhone || "No phone"}</div>
                    <div className="req-small">{r.address || (typeof r.lat === "number" ? `${r.lat.toFixed(5)}, ${r.lng.toFixed(5)}` : "No address")}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Created: {new Date(r.createdAt).toLocaleString()}</div>
                    <button
                      className={`btn accept ${subscription?.active ? "" : "disabled"}`}
                      disabled={!subscription?.active}
                      onClick={() => acceptRequest(r)}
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
                <article key={getId(r)} className={`req-card ${((r.status||"").toLowerCase()==="arrived")?"completed":""}`}>
                  <div className="req-left">
                    <div className="req-issue">{r.issue || "Ambulance in progress"}</div>
                    <div className="req-meta">{r.userName} • {r.userPhone || "No phone"}</div>
                    <div className="req-small">{r.address || "No address"}</div>
                    <div className="req-small" style={{ marginTop: 6, color: "#666" }}>Assigned To: {r.assignedToName || "—"}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Status: {r.status}</div>

                    <div className="actions-col">
                      {(r.status || "").toLowerCase() === "assigned" && (
                        <button className="btn" onClick={() => updateStatus(r, "on_way")}>Mark On The Way</button>
                      )}

                      {["on_way", "ontheway", "on-the-way"].includes((r.status || "").toLowerCase()) && (
                        <button className="btn" onClick={() => updateStatus(r, "arrived")}>Mark Arrived</button>
                      )}

                      <button className="btn outline" onClick={() => navigate(`/ambulance/map/${getId(r)}`)}>Navigate</button>
                      <button className="btn outline" onClick={() => navigate(`/provider/chat/${getId(r)}`)}>Chat</button>

                      { (r.status || "").toLowerCase() !== "completed" && (
                        <button className="btn danger" onClick={() => updateStatus(r, "completed")}>Complete</button>
                      )}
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
            <div className="empty-note">No completed ambulance jobs yet.</div>
          ) : (
            <div className="list">
              {visibleCompleted.map((r) => (
                <article key={getId(r)} className="req-card completed">
                  <div className="req-left">
                    <div className="req-issue">{r.issue || "Completed transport"}</div>
                    <div className="req-meta">{r.userName} • {r.userPhone || "No phone"}</div>
                    <div className="req-small">{r.address}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Completed: {new Date(r.updatedAt || r.createdAt).toLocaleString()}</div>
                    <button className="btn outline" onClick={() => navigate(`/ambulance/map/${getId(r)}`)}>View Route</button>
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
