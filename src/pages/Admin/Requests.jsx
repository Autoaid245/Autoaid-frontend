// src/pages/Admin/Requests.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Requests.css";

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // read ?view=ID from URL
  const params = new URLSearchParams(window.location.search);
  const viewId = params.get("view");

  const loadRequests = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/admin/service-requests");
      const data = await res.json();
      setRequests(data);
    } catch (err) {
      console.error("Error loading requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const markComplete = async (id) => {
    try {
      await fetch(`http://localhost:5001/api/admin/service-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });

      loadRequests();
    } catch (err) {
      alert("Error updating status: " + err.message);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  if (loading) return <p>Loading requests...</p>;

  // find the request being viewed
  const selected = requests.find((r) => r._id === viewId);

  return (
    <div className="requests-container">

      <button onClick={() => navigate(-1)} className="admin-back">
        ← Back
      </button>

      <h2>Service Requests</h2>

      {/* 🔥 Single Request View Box */}
      {selected && (
        <div className="single-request-box">
          <h3>Request Details</h3>

          <p><strong>User:</strong> {selected.userName}</p>
          <p><strong>Service:</strong> {selected.serviceType}</p>
          <p><strong>Status:</strong> {selected.status}</p>
          <p><strong>Requested On:</strong> {new Date(selected.createdAt).toLocaleString()}</p>

          {selected.status !== "completed" && (
            <button
              className="btn-complete"
              onClick={() => markComplete(selected._id)}
            >
              Mark Complete
            </button>
          )}

          <button
            className="admin-back"
            onClick={() => navigate("/admin/requests")}
          >
            Close
          </button>
        </div>
      )}

      {/* 🔥 All Requests Table */}
      <table className="requests-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Service Type</th>
            <th>Status</th>
            <th>Requested On</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {requests.map((req) => (
            <tr key={req._id}>
              <td>{req.userName}</td>
              <td>{req.serviceType}</td>

              <td>
                <span className={`badge ${req.status}`}>{req.status}</span>
              </td>

              <td>{new Date(req.createdAt).toLocaleString()}</td>

              <td>
                <button
                  className="btn-view"
                  onClick={() => navigate(`/admin/requests?view=${req._id}`)}
                >
                  View
                </button>

                {req.status !== "completed" && (
                  <button
                    className="btn-complete"
                    onClick={() => markComplete(req._id)}
                  >
                    Mark Complete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
