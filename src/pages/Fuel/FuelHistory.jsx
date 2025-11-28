// src/pages/Fuel/FuelHistory.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./FuelHistory.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function FuelHistory() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    axios
      .get(`${BASE}/api/fuel/history/${user.id || user._id}`)
      .then((res) => setList(res.data || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="fuel-root"><p>Loading…</p></div>;

  return (
    <div className="fuel-root">
      <div className="history-card">
        <button className="back" onClick={() => nav(-1)}>← Back</button>
        <h2>Fuel History</h2>

        {!list.length ? (
          <div className="empty">
            <p>No requests yet</p>
            <button className="primary" onClick={() => nav("/fuel/request")}>
              Request Fuel
            </button>
          </div>
        ) : (
          <div className="history-list">
            {list.map((r) => (
              <div key={r.requestId} className="history-item">
                <div className="hi-left">
                  <div className="hi-type">{r.meta?.fuelType}</div>
                  <div className="hi-qty">{r.meta?.quantityLitres} L</div>
                </div>

                <div className="hi-right">
                  <div className="hi-status">{r.status}</div>
                  <button onClick={() => nav(`/fuel/status/${r.requestId}`)}>
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
