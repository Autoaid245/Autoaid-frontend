import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./OTPVerify.css";

export default function OTPVerify() {
  const [code, setCode] = useState("");
  const nav = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    // dummy verify
    nav("/dashboard");
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h2>OTP Verification</h2>
        <p>Enter the 6-digit code sent to your phone/email</p>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" />
        <button className="btn" type="submit">Verify</button>
      </form>
    </div>
  );
}
