// src/Provider/ProviderSubscription.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getProviderSubscriptionStatus,
  startSubscriptionPayment,
} from "../services/api";
import { useNavigate } from "react-router-dom";
import "./ProviderSubscription.css";

const PLANS = [
  {
    id: "monthly",
    name: "Monthly",
    price: 50000,
    duration: "30 days",
    recommended: false,
  },
  {
    id: "quarterly",
    name: "Quarterly",
    price: 100000,
    duration: "90 days",
    recommended: true,
  },
  {
    id: "yearly",
    name: "Yearly",
    price: 250000,
    duration: "365 days",
    recommended: false,
  },
];

export default function ProviderSubscription() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [subStatus, setSubStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [phone, setPhone] = useState("");
  const [network, setNetwork] = useState("mtn");
  const [processing, setProcessing] = useState(false);

  const [popup, setPopup] = useState(null);

  const providerId = user?._id || user?.id;

  // Load subscription
  const loadStatus = async () => {
    try {
      const data = await getProviderSubscriptionStatus(providerId);
      setSubStatus(data);

      if (data?.subscription) {
        setUser({ ...user, subscription: data.subscription });
      }
    } catch (err) {
      console.error("Subscription status error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (providerId) loadStatus();
  }, [providerId]);

  const openPlanModal = (plan) => {
    setSelectedPlan(plan);
    setShowModal(true);
  };

  const closeModal = () => {
    if (processing) return;
    setShowModal(false);
    setPhone("");
    setNetwork("mtn");
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!phone) return setPopup({ type: "info", message: "Enter phone number" });

    setProcessing(true);

    try {
      const res = await startSubscriptionPayment({
        providerId,
        planId: selectedPlan.id,
        phone,
        network,
      });

      if (res?.sandboxMode) {
        setPopup({
          type: "success",
          message: "Subscription activated (Sandbox Mode)",
        });
        await loadStatus();
        closeModal();
        return;
      }

      setPopup({
        type: "info",
        message: "Payment started. Check your phone to approve.",
      });

      setTimeout(loadStatus, 5000);
      closeModal();
    } catch (err) {
      setPopup({
        type: "info",
        message: err.message || "Payment failed. Try again.",
      });
    } finally {
      setProcessing(false);
    }
  };

  if (!user) return <p>Please log in</p>;
  if (loading) return <p>Loading...</p>;

  const isActive = subStatus?.subscription?.active;

  return (
    <div className="subscription-page">

      {/* BACK BUTTON */}
      <button className="back-btn" onClick={() => navigate("/provider/dashboard")}>
        ← Back to Dashboard
      </button>

      <h1 className="page-title">Subscription Plans</h1>

      {/* CURRENT SUBSCRIPTION */}
      <div className="current-sub-box">
        <h3>Current Subscription</h3>

        {isActive ? (
          <p className="active-sub">
            You are on <strong>{subStatus.subscription.plan}</strong>{" "}
            <span className="active-pill">ACTIVE</span>
            <br />
            Expires:{" "}
            {new Date(subStatus.subscription.expiryDate).toLocaleDateString()}
          </p>
        ) : (
          <p className="inactive-sub">No active subscription.</p>
        )}
      </div>

      {/* PLAN CARDS */}
      <div className="plans-grid">
        {PLANS.map((p) => (
          <div key={p.id} className={`plan-card ${p.recommended ? "recommended" : ""}`}>
            {p.recommended && <span className="recommended-badge">Recommended</span>}

            <h2>{p.name}</h2>
            <p className="price">{p.price.toLocaleString()} UGX</p>
            <p className="duration">{p.duration}</p>

            <ul className="features">
              <li>Full Visibility</li>
              <li>Priority Ranking</li>
              <li>Real-time Notifications</li>
            </ul>

            <button className="choose-btn" onClick={() => openPlanModal(p)}>
              Choose Plan
            </button>
          </div>
        ))}
      </div>

      {/* PAYMENT MODAL */}
      {showModal && selectedPlan && (
        <div className="modal-overlay">
          <div className="modal">

            <h2>Mobile Money Payment</h2>

            <p className="modal-plan">
              <strong>{selectedPlan.name}</strong> —{" "}
              {selectedPlan.price.toLocaleString()} UGX
            </p>

            <form className="modal-form" onSubmit={handlePay}>
              <label>Choose Network</label>

              <div className="network-select">
                <label className="network-option">
                  <input
                    type="radio"
                    value="mtn"
                    checked={network === "mtn"}
                    onChange={(e) => setNetwork(e.target.value)}
                  />
                  <img src="/images/mtn.png" className="network-icon" /> MTN Mobile Money
                </label>

                <label className="network-option">
                  <input
                    type="radio"
                    value="airtel"
                    checked={network === "airtel"}
                    onChange={(e) => setNetwork(e.target.value)}
                  />
                  <img src="/images/airtel.png" className="network-icon" /> Airtel Money
                </label>
              </div>

              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="0772xxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  disabled={processing}
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="pay-btn" disabled={processing}>
                  {processing ? "Processing..." : "Pay & Subscribe"}
                </button>
              </div>
            </form>

            <p className="momo-note">
              You will receive a prompt on your phone to approve the payment.
            </p>

          </div>
        </div>
      )}

      {/* POPUP MESSAGE */}
      {popup && (
        <div className={`popup-overlay ${popup.type}`}>
          <div className="popup-card">
            <h3>{popup.type === "success" ? "✔ Success" : "ℹ Information"}</h3>
            <p>{popup.message}</p>

            <button className="popup-btn" onClick={() => setPopup(null)}>
              OK
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
