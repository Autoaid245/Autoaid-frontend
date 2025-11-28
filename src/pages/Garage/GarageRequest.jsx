import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import "./GarageRequest.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function GarageRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [vehicleInfo, setVehicleInfo] = useState("");
  const [issue, setIssue] = useState("");
  const [address, setAddress] = useState("");

  const [coords, setCoords] = useState(null);
  const [placeName, setPlaceName] = useState("Detecting...");

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [toast, setToast] = useState("");

  /* ----------------------------------------------------
      GET LOCATION + NAME (OpenStreetMap Reverse Geocode)
  ---------------------------------------------------- */
  const getLocation = () => {
    if (!navigator.geolocation)
      return alert("Your device does not support GPS");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setCoords({ lat, lng });
        setStep(3);

        // Reverse Geocode → Get Place Name
        try {
          const res = await axios.get(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );

          setPlaceName(res.data.display_name || "Unknown place");
        } catch {
          setPlaceName("Unknown location");
        }

        // Render map
        setTimeout(() => {
          const map = L.map("miniMap").setView([lat, lng], 16);

          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap Contributors",
          }).addTo(map);

          L.marker([lat, lng]).addTo(map);
        }, 200);
      },
      () => alert("Failed to capture location.")
    );
  };

  /* ----------------------------------------------------
        SUBMIT REQUEST
  ---------------------------------------------------- */
  const submitRequest = async () => {
    if (!vehicleInfo) return alert("Enter vehicle details");
    if (!issue) return alert("Describe the issue");
    if (!coords) return alert("Capture your location first");

    setLoading(true);

    try {
      const res = await axios.post(`${BASE}/api/garage/request`, {
        userId: user._id,
        userName: user.name,
        userPhone: user.phone,
        vehicleInfo,
        issue,
        address,
        lat: coords.lat,
        lng: coords.lng,
      });

      setToast("Garage request sent successfully!");

      setTimeout(() => {
        navigate("/garage/active");
      }, 1500);
    } catch (err) {
      alert("Failed to send request.");
    }

    setLoading(false);
  };

  return (
    <div className="garage-request-container">

      {/* BACK BUTTON */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Step Progress Bar */}
      <div className="progress-bar">
        <div className={step >= 1 ? "p-step active" : "p-step"}>1</div>
        <div className={step >= 2 ? "p-step active" : "p-step"}>2</div>
        <div className={step >= 3 ? "p-step active" : "p-step"}>3</div>
        <div className={step >= 4 ? "p-step active" : "p-step"}>4</div>
      </div>

      <h1>Request Garage Assistance</h1>

      <div className={`form-box ${loading ? "loading-shimmer" : ""}`}>

        {/* VEHICLE INFO */}
        <label>Vehicle Info</label>
        <div className="input-icon-wrapper">
          <span className="input-icon">🚗</span>
          <input
            type="text"
            placeholder="e.g. Toyota Wish, Silver, UBL 123A"
            value={vehicleInfo}
            onChange={(e) => {
              setVehicleInfo(e.target.value);
              setStep(1);
            }}
          />
        </div>

        {/* ISSUE */}
        <label>Description of Issue</label>
        <div className="input-icon-wrapper">
          <span className="input-icon">⚠️</span>
          <textarea
            placeholder="e.g. Engine won't start"
            value={issue}
            onChange={(e) => {
              setIssue(e.target.value);
              setStep(2);
            }}
          ></textarea>
        </div>

        {/* ADDRESS */}
        <label>Address (optional)</label>
        <div className="input-icon-wrapper">
          <span className="input-icon">📍</span>
          <input
            type="text"
            placeholder="Optional address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        {/* LOCATION */}
        <button className="btn-loc" onClick={getLocation}>
          Capture My Location
        </button>

        {coords && (
          <div className="map-preview-box">
            <h4>📌 Your Location: </h4>
            <p className="place-name">{placeName}</p>

            <div id="miniMap" className="mini-map"></div>
          </div>
        )}

        {/* SUBMIT */}
        <button className="btn-submit" disabled={loading} onClick={submitRequest}>
          {loading ? "Sending..." : "Send Request"}
        </button>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
