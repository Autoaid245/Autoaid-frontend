import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Signup.css";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [passwordStrength, setPasswordStrength] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    countryCode: "+256",
    phone: "",
    businessType: "",
    subscription: "monthly",
  });

  // ==========================================
  // PASSWORD STRENGTH
  // ==========================================
  const evaluateStrength = (value) => {
    if (value.length < 4) return "Weak";
    if (value.length < 7) return "Medium";
    if (/[A-Z]/.test(value) && /\d/.test(value) && /[@$!%*?&#]/.test(value))
      return "Strong";
    return "Medium";
  };

  // ==========================================
  // UGANDA PHONE VALIDATION (MTN + AIRTEL)
  // MTN: 077, 078, 076
  // Airtel: 070, 075, 074
  // ==========================================
  const validateUgandaPhone = (num) => {
    const clean = num.replace(/\s+/g, "");
    return /^(07[0-8]|076|074|075)\d{7}$/.test(clean);
  };

  // ==========================================
  // AUTO-FORMAT PHONE → 0755 123456
  // ==========================================
  const formatPhone = (value) => {
    let numbers = value.replace(/\D/g, "").slice(0, 10);
    if (numbers.length > 4)
      return numbers.slice(0, 4) + " " + numbers.slice(4);
    return numbers;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Phone auto-format
    if (name === "phone") {
      const formatted = formatPhone(value);
      setFormData({ ...formData, phone: formatted });
      return;
    }

    // Password strength update
    if (name === "password") {
      setPasswordStrength(evaluateStrength(value));
    }

    setFormData({ ...formData, [name]: value });
  };

  // ==========================================
  // FORM SUBMIT
  // ==========================================
  const submit = async (e) => {
    e.preventDefault();

    if (!role) return alert("Choose User or Service Provider");

    if (!validateUgandaPhone(formData.phone)) {
      return alert("Invalid Uganda number. Allowed: MTN/Airtel formats.");
    }

    if (formData.password !== formData.confirmPassword) {
      return alert("Passwords do not match!");
    }

    setLoading(true);

    try {
      await signup({
        ...formData,
        role,
        servicesOffered: role === "provider" ? [formData.businessType] : [],
        status: role === "provider" ? "pending" : "active",
        phone: formData.countryCode + " " + formData.phone,
      });

      role === "provider"
        ? alert("Provider request submitted! Waiting for admin approval.")
        : alert("Account created successfully!");

      navigate(role === "provider" ? "/login" : "/dashboard");
    } catch (err) {
      setErrorMsg(err.message || "Signup failed");
    }

    setLoading(false);
  };

  // ==================================================
  // ROLE SELECTION SCREEN
  // ==================================================
  if (!role) {
    return (
      <div className="signup-bg">

        <div className="signup-right">
          <div className="role-select-card">

            <div className="auth-brand">
              <div className="auth-title">
                <h1>AutoAID</h1>
                <span>Emergency Services</span>
              </div>
            </div>

            <h2>Sign Up As</h2>

            <button className="role-btn" onClick={() => setRole("user")}>
              👤 User
            </button>

            <button className="role-btn" onClick={() => setRole("provider")}>
              🛠 Service Provider
            </button>

            <p className="signup-footer-text">
              Already have an account?{" "}
              <a onClick={() => navigate("/login")}>Login</a>
            </p>

          </div>
        </div>

      </div>
    );
  }

  // ==================================================
  // MAIN SIGNUP FORM
  // ==================================================
  return (
    <div className="signup-bg">

      <div className="signup-left">
        <div className="left-content">
          <img src="/images/logo.jpg" className="left-logo" alt="AutoAID" />
          <h1>Welcome</h1>
          <h2> Please Sign up</h2>
          <p>Fast help at your location.</p>
        </div>
      </div>

      <div className="signup-right">
        <div className="signup-card">

          <div className="auth-brand">
            <div className="auth-title">
              <h1>AutoAID</h1>
              <span>Emergency Services</span>
            </div>
          </div>

          <form className="signup-form" onSubmit={submit}>
            {errorMsg && <p className="error">{errorMsg}</p>}

            {/* NAME */}
            <div className="input-icon-wrapper">
              <span className="input-icon">👤</span>
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                required
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            {/* EMAIL + PHONE */}
            <div className="two-input-row">

              {/* Email with icon */}
              <div className="input-icon-wrapper">
                <span className="input-icon">📧</span>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              {/* Phone with country code */}
              <div className="input-phone-wrapper">

               
                <div className="input-icon-wrapper phone-field">
                  <span className="input-icon">📞</span>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="0755 123456"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

              </div>

            </div>

            {/* PASSWORD + CONFIRM */}
            <div className="two-input-row">

              {/* Password */}
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                />
                <span
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </span>
              </div>

              {/* Confirm Password */}
              <div className="password-wrapper">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <span
                  className="toggle-password"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? "🙈" : "👁️"}
                </span>
              </div>

            </div>

            {/* Strength Bar */}
            {formData.password && (
              <div className={`strength-bar ${passwordStrength.toLowerCase()}`}>
                {passwordStrength} Password
              </div>
            )}

            {/* SERVICE + SUBSCRIPTION SIDE BY SIDE */}
            {role === "provider" && (
              <div className="two-input-row">
                
                <select
                  name="businessType"
                  required
                  value={formData.businessType}
                  onChange={handleChange}
                >
                  <option value="">Select Service</option>
                  <option value="garage">Garage / Mechanic</option>
                  <option value="fuel">Fuel Delivery</option>
                  <option value="towing">Towing</option>
                  <option value="ambulance">Ambulance</option>
                </select>

                <select
                  name="subscription"
                  required
                  value={formData.subscription}
                  onChange={handleChange}
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>

              </div>
            )}

            {/* SUBMIT */}
            <button type="submit" disabled={loading}>
              {loading ? "Processing..." : "Continue"}
            </button>

          </form>

          <div className="signup-footer-text">
            Already have an account?{" "}
            <a onClick={() => navigate("/login")}>Login</a>
          </div>

        </div>
      </div>

    </div>
  );
}
