// src/pages/Fuel/FuelStatus.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "./FuelStatus.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function FuelStatus() {
  const { id } = useParams();
  const nav = useNavigate();
  const [info, setInfo] = useState(null);

  const load = async () => {
    try {
      const res = await axios.get(`${BASE}/api/fuel/track/${id}`);
      setInfo(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
    const iv = setInterval(load, 3000);
    return () => clearInterval(iv);
  }, [id]);

  if (!info) return <div className="fuel-status-root"><p>Loading…</p></div>;

  return (
    <div className="fuel-status-root">
      <div className="card">
        <button className="back" onClick={() => nav(-1)}>← Back</button>

        <h2>Fuel Order Status</h2>

        <p><strong>Status:</strong> {info.status}</p>
        <p><strong>Vendor:</strong> {info.assignedToName || "Searching..."}</p>
        <p><strong>Fuel Type:</strong> {info.meta?.fuelType || "—"}</p>
        <p><strong>Litres:</strong> {info.meta?.quantityLitres || 0} L</p>
        <p><strong>Payment:</strong> {info.meta?.paymentMethod || "—"}</p>

        <div className="actions-row">
          <button onClick={() => nav(`/vendorMap/${id}`)}>View Live Map</button>
          <button onClick={() => nav(`/provider/chat/${id}`)}>Chat with Vendor</button>
        </div>

        <div className="map-preview">
          <small>Map preview coming — open live map for full tracking.</small>
        </div>
      </div>
    </div>
  );
}
