// src/pages/Admin/Settings.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // ✅ IMPORT
import "./Settings.css";

export default function Settings() {
  const navigate = useNavigate(); // ✅ MUST BE INSIDE COMPONENT

  const [systemName, setSystemName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load settings from backend
  const loadSettings = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/admin/settings");
      const data = await res.json();

      setSystemName(data.systemName);
      setSupportEmail(data.supportEmail);
      setNotificationsEnabled(data.notificationsEnabled);
      setMaintenanceMode(data.maintenanceMode);
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // Save to backend
  const saveSettings = async () => {
    try {
      await fetch("http://localhost:5001/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemName,
          supportEmail,
          notificationsEnabled,
          maintenanceMode,
        }),
      });

      alert("Settings updated successfully!");
    } catch (err) {
      alert("Failed to save settings!");
    }
  };

  if (loading) return <p>Loading settings...</p>;

  return (
    <div className="settings-container">

      {/* 🔙 Back Button */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ⬅ Back
      </button>

      <h1 className="settings-title">System Settings ⚙️</h1>

      <div className="settings-grid">
        
        {/* SYSTEM INFO */}
        <div className="settings-card">
          <h3>System Information</h3>

          <label>System Name</label>
          <input
            value={systemName}
            onChange={(e) => setSystemName(e.target.value)}
          />

          <label>Support Email</label>
          <input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
          />

          <button className="settings-btn" onClick={saveSettings}>
            Save Changes
          </button>
        </div>

        {/* SWITCHES */}
        <div className="settings-card">
          <h3>Platform Controls</h3>

          <div className="toggle-row">
            <span>Enable Notifications</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={() => setNotificationsEnabled(!notificationsEnabled)}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div className="toggle-row">
            <span>Maintenance Mode</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={() => setMaintenanceMode(!maintenanceMode)}
              />
              <span className="slider"></span>
            </label>
          </div>

          <button className="danger-btn" onClick={saveSettings}>
            Apply Changes
          </button>
        </div>

      </div>
    </div>
  );
}
