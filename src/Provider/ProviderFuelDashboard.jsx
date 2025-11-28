// src/pages/Provider/ProviderFuelDashboard.jsx

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import BusinessSettingsButton from "../components/BusinessSettingsButton";
import { io } from "socket.io-client";
import "./ProviderFuelDashboard.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";
const socket = io(BASE, { transports: ["websocket"], withCredentials: true });

export default function ProviderFuelDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const providerId = user?._id || user?.id;

  // --------------------------- STATE ---------------------------
  const [pending, setPending] = useState([]);
  const [ongoing, setOngoing] = useState([]);
  const [completed, setCompleted] = useState([]);

  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);
  const [subscription, setSubscription] = useState(null);

  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const prevPendingRef = useRef(0);
  const soundRef = useRef(null);

  // --------------------------- ACCESS CONTROL ---------------------------
  useEffect(() => {
    if (!user) return navigate("/login");
    if (user.role !== "provider") return navigate("/login");
    if (user.businessType !== "fuel") {
      alert("This dashboard is for fuel providers only.");
      return navigate("/provider/dashboard");
    }
  }, [user]);

  // --------------------------- LOAD SUBSCRIPTION ---------------------------
  const loadSubscription = async () => {
    try {
      const res = await axios.get(`${BASE}/api/admin/users`);
      const me = res.data.find((u) => u._id === providerId);
      setSubscription(me?.subscription || { active: false });
    } catch {
      setSubscription({ active: false });
    }
  };

  // --------------------------- LOAD REQUESTS ---------------------------
  const loadRequests = async () => {
    try {
      const res = await axios.get(`${BASE}/api/fuel/byProvider/${providerId}`);
      const list = res.data || [];

      setPending(list.filter((r) => r.status === "pending"));
      setOngoing(list.filter((r) => r.status !== "pending" && r.status !== "completed"));
      setCompleted(list.filter((r) => r.status === "completed"));

      // New request sound
      if (list.length > prevPendingRef.current) {
        setToast({ type: "new", text: "New fuel request" });
        if (soundRef.current) {
          try {
            soundRef.current.currentTime = 0;
            soundRef.current.play();
          } catch {}
        }
        setTimeout(() => setToast(null), 2400);
      }
      prevPendingRef.current = list.length;
    } catch (err) {
      console.error("Load fuel requests error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscription();
    loadRequests();
    const iv = setInterval(loadRequests, 6000);
    return () => clearInterval(iv);
  }, [providerId]);

  const isSubscribed = subscription?.active === true;

  // --------------------------- ACTIONS ---------------------------
  const acceptRequest = async (id) => {
    if (!isSubscribed) return alert("Subscription required.");
    try {
      await axios.post(`${BASE}/api/fuel/assign/${id}`, { providerId });
      loadRequests();
      setToast({ type: "success", text: "Request accepted" });
      setTimeout(() => setToast(null), 2000);
    } catch (err) {
      alert("Failed to accept");
    }
  };

  const completeRequest = async (id) => {
    try {
      await axios.patch(`${BASE}/api/fuel/${id}/status`, { status: "completed" });
      loadRequests();
    } catch {
      alert("Failed to mark complete");
    }
  };

  // live tracking
  const sendLiveLocation = (requestId) => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        socket.emit("providerLocation", {
          providerId,
          requestId,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => console.warn("GPS blocked", err)
    );
  };

  // --------------------------- FILTERING ---------------------------
  const matchSearch = (r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (r.userName || "").toLowerCase().includes(q) ||
      (r.address || "").toLowerCase().includes(q) ||
      (r.fuelType || "").toLowerCase().includes(q)
    );
  };

  const sortList = (list) =>
    list.slice().sort((a, b) =>
      sortBy === "newest"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt)
    );

  const visiblePending = sortList(pending.filter(matchSearch));
  const visibleOngoing = sortList(ongoing.filter(matchSearch));
  const visibleCompleted = sortList(completed.filter(matchSearch));

  // --------------------------- UI ---------------------------

  if (loading) return <p className="loading">Loading…</p>;

  return (
    <div className="provider-fuel-upgraded has-anim">
      <audio ref={soundRef} src="/sounds/notification.mp3" preload="auto" />

      {toast && (
        <div className={`pf-toast ${toast.type === "new" ? "toast-new" : "toast-success"}`}>
          {toast.text}
        </div>
      )}

      {/* HEADER */}
      <header className="pf-top">
        <div className="pf-left">
          <h1 className="pf-title">Fuel Provider Dashboard</h1>
          <div className="pf-sub">Welcome back, <strong>{user?.name}</strong></div>
        </div>

        <div className="pf-controls">
          <input
            className="search-input"
            placeholder="Search fuel requests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>

          <button className="btn settings-btn">
            <BusinessSettingsButton />
          </button>

          <button className="btn logout" onClick={() => setShowLogout(true)}>
            Logout
          </button>
        </div>
      </header>

      {/* BADGES */}
      <div className="badges">
        <div className="badge pending">Pending: {pending.length}</div>
        <div className="badge ongoing">Ongoing: {ongoing.length}</div>
        <div className="badge done">Completed: {completed.length}</div>
      </div>

      {/* MAIN LAYOUT */}
      <main className="pf-main">

        {/* PENDING */}
        <section className="section-col">
          <h2 className="section-title">Pending Requests</h2>

          {visiblePending.length === 0 ? (
            <div className="empty-note">No pending fuel requests.</div>
          ) : (
            <div className="list">
              {visiblePending.map((r) => (
                <article key={r._id} className="req-card pulse">
                  <div className="req-left">
                    <div className="req-issue">Fuel: {r.fuelType}</div>
                    <div className="req-meta">{r.userName}</div>
                    <div className="req-small">
                      {r.quantityLitres} litres • {r.address}
                    </div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">
                      Created: {new Date(r.createdAt).toLocaleString()}
                    </div>

                    <button
                      className={`btn accept ${!isSubscribed ? "disabled" : ""}`}
                      disabled={!isSubscribed}
                      onClick={() => acceptRequest(r._id)}
                    >
                      {isSubscribed ? "Accept" : "Subscribe to Accept"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ONGOING */}
        <section className="section-col">
          <h2 className="section-title">Ongoing</h2>

          {visibleOngoing.length === 0 ? (
            <div className="empty-note">No ongoing deliveries.</div>
          ) : (
            <div className="list">
              {visibleOngoing.map((r) => (
                <article key={r._id} className="req-card">
                  <div className="req-left">
                    <div className="req-issue">{r.fuelType} Delivery</div>
                    <div className="req-meta">{r.userName}</div>
                    <div className="req-small">
                      {r.quantityLitres} litres • {r.address}
                    </div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">Status: {r.status}</div>

                    <div className="actions-col">
                      <button
                        className="btn outline"
                        onClick={() => {
                          sendLiveLocation(r._id);
                          navigate(`/fuel/map/${r._id}`);
                        }}
                      >
                        Navigate
                      </button>

                      <button
                        className="btn outline"
                        onClick={() => navigate(`/provider/chat/${r._id}`)}
                      >
                        Chat
                      </button>

                      <button
                        className="btn danger"
                        onClick={() => completeRequest(r._id)}
                      >
                        Complete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* COMPLETED */}
        <section className="section-col">
          <h2 className="section-title">Completed</h2>

          {visibleCompleted.length === 0 ? (
            <div className="empty-note">No completed fuel jobs yet.</div>
          ) : (
            <div className="list">
              {visibleCompleted.map((r) => (
                <article key={r._id} className="req-card completed">
                  <div className="req-left">
                    <div className="req-issue">{r.fuelType} Delivery</div>
                    <div className="req-meta">{r.userName}</div>
                    <div className="req-small">{r.quantityLitres} litres • {r.address}</div>
                  </div>

                  <div className="req-right">
                    <div className="small-muted">
                      Completed: {new Date(r.updatedAt || r.createdAt).toLocaleString()}
                    </div>

                    <button
                      className="btn outline"
                      onClick={() => navigate(`/fuel/map/${r._id}`)}
                    >
                      View Route
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* LOGOUT MODAL */}
      {showLogout && (
        <div className="modal-overlay" onClick={() => setShowLogout(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout?</p>

            <div className="modal-actions">
              <button className="btn outline" onClick={() => setShowLogout(false)}>
                Cancel
              </button>

              <button
                className="btn danger"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
