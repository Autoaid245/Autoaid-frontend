// src/pages/Towing/TowingStatus.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./TowingStatus.css";

export default function TowingStatus() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await axios.get(`http://localhost:5001/api/towing/${id}`);
      setR(res.data);
    } catch (err) {
      console.error("Load status error", err);
      setR(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const iv = setInterval(load, 5000);
    return () => clearInterval(iv);
  }, [id]);

  const statusToStep = (status) => {
    const map = {
      pending: 1,
      assigned: 2,
      ontheway: 3,
      "on-the-way": 3,
      arrived: 4,
      completed: 5,
      cancelled: -1,
    };
    return map[(status || "").toLowerCase()] || 1;
  };

  if (loading)
    return (
      <div className="ts-root">
        <div className="ts-card ts-loading">Loading status…</div>
      </div>
    );

  if (!r)
    return (
      <div className="ts-root">
        <div className="ts-card">
          <button className="ts-back" onClick={() => nav(-1)}>
            ← Back
          </button>
          <div className="ts-empty">Request not found</div>
        </div>
      </div>
    );

  const step = statusToStep(r.status);

  return (
    <div className="ts-root">
      <div className="ts-card">
        <div className="ts-top">
          <button className="ts-back" onClick={() => nav(-1)}>
            ← Back
          </button>

          <div className="ts-title-group">
            <h1 className="ts-title">Towing Status</h1>
            <div className={`ts-pill ${r.status?.replace(/\s+/g, "").toLowerCase()}`}>
              {r.status ? r.status.toUpperCase() : "UNKNOWN"}
            </div>
          </div>

          <div className="ts-actions">
            <button className="btn-outline" onClick={() => nav("/towing")}>
              Back to Towing
            </button>
            {r.assignedTo && (
              <button className="btn-primary" onClick={() => nav(`/towing/map/${id}`)}>
                Track Tow
              </button>
            )}
          </div>
        </div>

        {/* Progress steps */}
        <div className="ts-steps">
          <div className={`step ${step >= 1 ? "active" : ""}`}>
            <div className="num">1</div>
            <div className="label">Pending</div>
          </div>

          <div className={`step ${step >= 2 ? "active" : ""}`}>
            <div className="num">2</div>
            <div className="label">Assigned</div>
          </div>

          <div className={`step ${step >= 3 ? "active" : ""}`}>
            <div className="num">3</div>
            <div className="label">On the way</div>
          </div>

          <div className={`step ${step >= 4 ? "active" : ""}`}>
            <div className="num">4</div>
            <div className="label">Arrived</div>
          </div>

          <div className={`step ${step >= 5 ? "active" : ""}`}>
            <div className="num">5</div>
            <div className="label">Completed</div>
          </div>
        </div>

        {/* main body */}
        <div className="ts-body">
          {/* left: details */}
          <div className="ts-left">
            <div className="info-card">
              <div className="info-row">
                <div className="info-label">User</div>
                <div className="info-value">{r.userName}</div>
              </div>

              <div className="info-row">
                <div className="info-label">Vehicle</div>
                <div className="info-value">{r.vehicleInfo || "—"}</div>
              </div>

              <div className="info-row">
                <div className="info-label">Tow Type</div>
                <div className="info-value">{r.towType || "standard"}</div>
              </div>

              <div className="info-row">
                <div className="info-label">Assigned To</div>
                <div className="info-value">{r.assignedToName || "Not assigned"}</div>
              </div>

              <div className="info-row">
                <div className="info-label">Location</div>
                <div className="info-value">
                  {typeof r.lat === "number" ? `${r.lat.toFixed(5)}, ${r.lng.toFixed(5)}` : r.address || "N/A"}
                </div>
              </div>

              <div className="info-row">
                <div className="info-label">Created</div>
                <div className="info-value">{new Date(r.createdAt).toLocaleString()}</div>
              </div>
            </div>

            {/* provider quick card */}
            <div className="provider-card">
              <div className="provider-left">
                <div className="avatar">{(r.assignedToName || "—").slice(0, 2).toUpperCase()}</div>
                <div>
                  <div className="provider-name">{r.assignedToName || "No provider yet"}</div>
                  <div className="provider-meta">{r.assignedTo ? "Assigned provider" : "Waiting for assignment"}</div>
                </div>
              </div>

              <div className="provider-actions">
                {r.assignedTo ? (
                  <>
                    <button className="btn-primary" onClick={() => nav(`/provider/map/${r.assignedTo}`)}>
                      Navigate to Driver
                    </button>
                    <button className="btn-outline" onClick={() => nav(`/provider/chat/${id}`)}>
                      Message
                    </button>
                  </>
                ) : (
                  <button className="btn-ghost" disabled>
                    Waiting
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* right: map / preview */}
          <div className="ts-right">
            <div className="map-card">
              {/* Use the uploaded screenshot as a placeholder map preview.
                  local path (uploaded file) will be used as image URL */}
              <img
                src={"/mnt/data/150723e1-ede6-4082-9f6b-e565bbe83606.png"}
                alt="map preview"
                className="map-img"
              />
              <div className="map-overlay">
                <div className="map-caption">Pickup location</div>
                {r.assignedTo && <div className="map-eta">ETA: {r.eta || "—"}</div>}
              </div>
            </div>

            <div className="notes-card">
              <h4>Notes</h4>
              <p className="muted">{r.problemDescription || r.issue || "No additional notes provided."}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
