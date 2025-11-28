// src/Provider/ProviderSettings.jsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProviderBusiness } from "../services/api";
import { useNavigate } from "react-router-dom";
import "./BusinessSettings.css";

export default function BusinessSettings() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  if (!user) return <p>You must be logged in as a provider.</p>;

  const [form, setForm] = useState({
    businessName: user.businessName || "",
    phone: user.phone || "",
    address: user.address || "",
    businessType: user.businessType || "",
    description: user.description || "",
    serviceRadiusKm: user.serviceRadiusKm || 10,
    isOnline: user.isOnline ?? true,
    paymentMethod: user.paymentMethod || "mtn",
    lat: user.lat || null,
    lng: user.lng || null,
  });

  const [saving, setSaving] = useState(false);

  // 🔥 Update GPS Location
  const updateLocation = () => {
    if (!navigator.geolocation) return alert("GPS not supported");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm({
          ...form,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        alert("Location updated!");
      },
      () => alert("Enable GPS"),
      { enableHighAccuracy: true }
    );
  };

  // 🔥 Save Changes to Backend
  const saveChanges = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await updateProviderBusiness(user.id || user._id, form);

      const updatedUser = { ...user, ...res };
      setUser(updatedUser);
      localStorage.setItem("autoaid_user", JSON.stringify(updatedUser));

      alert("Business settings updated successfully!");
    } catch (err) {
      alert("Update failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="provider-settings">

      {/* BACK BUTTON */}
      <button className="back-btn" onClick={() => navigate("/provider/dashboard")}>
        ← Back to Dashboard
      </button>

      <div className="settings-header">
        <h1>Business Settings</h1>
        <p>Update your provider information and service preferences.</p>
      </div>

      <div className="settings-card">
        <form className="settings-form" onSubmit={saveChanges}>

          <div className="two-col">
            <div className="form-group">
              <label>Business Name</label>
              <input
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                placeholder="Enter your business name"
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
                placeholder="+256 700 000000"
              />
            </div>
          </div>

          <div className="two-col">
            <div className="form-group">
              <label>Address</label>
              <input
                value={form.address}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
                }
                placeholder="Business address"
              />
            </div>

            <div className="form-group">
              <label>Business Category</label>
              <select
                value={form.businessType}
                onChange={(e) =>
                  setForm({ ...form, businessType: e.target.value })
                }
              >
                <option value="">Select service type</option>
                <option value="garage">Garage / Mechanic</option>
                <option value="fuel">Fuel Delivery</option>
                <option value="towing">Towing</option>
                <option value="ambulance">Ambulance</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe your service"
            />
          </div>

          <div className="two-col">
            <div className="form-group">
              <label>Service Radius (KM)</label>
              <input
                type="number"
                value={form.serviceRadiusKm}
                onChange={(e) =>
                  setForm({ ...form, serviceRadiusKm: Number(e.target.value) })
                }
              />
            </div>

            <div className="form-group">
              <label>Availability</label>
              <select
                value={form.isOnline}
                onChange={(e) =>
                  setForm({ ...form, isOnline: e.target.value === "true" })
                }
              >
                <option value="true">Online / Active</option>
                <option value="false">Offline / Not Available</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Preferred Payment Method</label>
            <select
              value={form.paymentMethod}
              onChange={(e) =>
                setForm({ ...form, paymentMethod: e.target.value })
              }
            >
              <option value="mtn">MTN Mobile Money</option>
              <option value="airtel">Airtel Money</option>
              <option value="card">Card / Bank Payment</option>
            </select>
          </div>

          {/* GPS Section */}
          <div className="location-box">
            <div>
              <label>Location</label>
              <p className="location-view">
                {form.lat && form.lng
                  ? `📍 ${form.lat.toFixed(6)}, ${form.lng.toFixed(6)}`
                  : "Location not set"}
              </p>
            </div>

            <button
              type="button"
              onClick={updateLocation}
              className="btn-outline small"
            >
              Update GPS Location
            </button>
          </div>

          <button type="submit" className="btn-primary large" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
