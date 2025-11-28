import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import io from "socket.io-client";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./ActiveRequest.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5001";

export default function ActiveRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeline, setTimeline] = useState([]);
  const [etaMinutes, setEtaMinutes] = useState(null);
  const socketRef = useRef(null);

  const mapRef = useRef(null);
  const userMarkerRef = useRef(null);
  const mechMarkerRef = useRef(null);
  const routeLineRef = useRef(null);

  // helper: distance km using haversine
  const distanceKm = (lat1, lon1, lat2, lon2) => {
    if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return null;
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // load latest request for user
  const loadLatest = async () => {
    try {
      const res = await axios.get(`${BASE}/api/garage/latest/${user._id}`);
      setRequest(res.data);
      setTimeline(res.data?.history || []);
    } catch (err) {
      setRequest(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return navigate("/login");

    loadLatest();

    // set interval to refresh latest (backup)
    const iv = setInterval(loadLatest, 10000);
    return () => clearInterval(iv);
  }, [user]);

  // initialize socket once we have a request
  useEffect(() => {
    if (!request) return;

    // connect socket
    socketRef.current = io(SOCKET_URL, { transports: ["websocket", "polling"] });

    const socket = socketRef.current;

    socket.on("connect", () => {
      // join room for this request
      socket.emit("join_request", request.requestId);
    });

    // update request object when server emits updates
    socket.on("request_update", (updated) => {
      setRequest(updated);
      setTimeline(updated.history || []);
    });

    socket.on("location_update", (loc) => {
      // loc: {requestId, lat, lng, at}
      if (!mapRef.current) return;
      const { lat, lng } = loc;
      updateMechanicMarker(lat, lng);
      computeETA(lat, lng);
    });

    return () => {
      socket.emit("leave_request", request.requestId);
      socket.disconnect();
    };
  }, [request?.requestId]);

  // map init when we have request with user coords
  useEffect(() => {
    if (!request || !request.lat || !request.lng) return;

    // only create once
    if (!mapRef.current) {
      const map = L.map("liveMap", { zoomControl: false }).setView([request.lat, request.lng], 13);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      userMarkerRef.current = L.marker([request.lat, request.lng], { title: "You" }).addTo(map);

      if (request.liveLocation?.lat && request.liveLocation?.lng) {
        mechMarkerRef.current = L.marker([request.liveLocation.lat, request.liveLocation.lng], {
          title: "Mechanic",
          icon: L.divIcon({ html: '<div class="mech-dot"></div>', className: '' })
        }).addTo(map);
      }
    } else {
      // update user marker
      userMarkerRef.current.setLatLng([request.lat, request.lng]);
    }

    // if liveLocation exists, add it
    if (request.liveLocation?.lat && request.liveLocation?.lng) {
      updateMechanicMarker(request.liveLocation.lat, request.liveLocation.lng);
      computeETA(request.liveLocation.lat, request.liveLocation.lng);
    }
  }, [request]);

  // helper to update mechanic marker
  const updateMechanicMarker = (lat, lng) => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    if (!mechMarkerRef.current) {
      mechMarkerRef.current = L.marker([lat, lng], {
        title: "Mechanic",
        icon: L.divIcon({ html: '<div class="mech-dot"></div>', className: '' })
      }).addTo(map);
    } else {
      mechMarkerRef.current.setLatLng([lat, lng]);
    }

    // adjust map bounds to include both points
    const bounds = L.latLngBounds([
      [request.lat, request.lng],
      [lat, lng]
    ]);
    map.fitBounds(bounds.pad(0.35));
  };

  // compute ETA in minutes assuming average provider speed of 40 km/h
  const computeETA = (mechLat, mechLng) => {
    const km = distanceKm(mechLat, mechLng, request.lat, request.lng);
    if (km === null) { setEtaMinutes(null); return; }
    const speedKmh = 40; // assumption
    const minutes = Math.max(1, Math.round((km / speedKmh) * 60));
    setEtaMinutes(minutes);
  };

  // Cancel request if pending
  const cancelRequest = async () => {
    if (!request) return;
    if (request.status !== "pending") {
      return alert("You can only cancel while pending.");
    }
    if (!window.confirm("Cancel this request?")) return;

    try {
      await axios.post(`${BASE}/api/garage/cancel/${request.requestId}`);
      alert("Cancelled.");
      loadLatest();
    } catch (err) {
      alert("Failed to cancel.");
    }
  };

  if (loading) return <div className="active-loading"><div className="sk-card"></div></div>;

  if (!request) {
    return (
      <div className="empty-wrapper">
        <h2>No Active Request</h2>
        <button onClick={() => navigate("/garage/request")} className="cta-btn">Create Request</button>
      </div>
    );
  }

  // prepare timeline UI
  const renderTimeline = () => (
    <ul className="timeline">
      {timeline.map((t, idx) => (
        <li key={idx}>
          <div className={`dot ${t.status}`}></div>
          <div className="tn-content">
            <div className="tn-status">{t.status.toUpperCase()}</div>
            <div className="tn-note">{t.note}</div>
            <div className="tn-time">{new Date(t.at).toLocaleString()}</div>
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="active-request-page">
      <h1>Live Request</h1>

      <div className="status-top">
        <div className="status-pill">{request.status.toUpperCase()}</div>

        {etaMinutes && request.status === "on_way" && (
          <div className="eta">ETA: {etaMinutes} min</div>
        )}

        {request.status === "assigned" && (
          <div className="eta">Mechanic assigned • awaiting movement</div>
        )}
      </div>

      <div className="card-grid">
        <div className="left-col">
          <div className="req-info">
            <h3>Issue</h3>
            <p>{request.issue}</p>

            <h3>Vehicle</h3>
            <p>{request.vehicleInfo}</p>

            <h3>Address</h3>
            <p>{request.address || "—"}</p>

            <div className="small-row">
              <div><strong>Request ID</strong><div>{request.requestId}</div></div>
              <div><strong>Created</strong><div>{new Date(request.createdAt).toLocaleString()}</div></div>
            </div>

            <div className="actions">
              {request.status === "pending" && (
                <button className="btn-cancel" onClick={cancelRequest}>Cancel Request</button>
              )}

              <button className="btn-chat" onClick={() => navigate(`/garage/chat/${request.requestId}`)}>Open Chat</button>
              {request.status === "on_way" && (
                <button className="btn-track" onClick={() => navigate(`/garage/track/${request.requestId}`)}>Track Mechanic</button>
              )}
            </div>
          </div>

          <div className="timeline-wrap">
            <h4>Timeline</h4>
            {renderTimeline()}
          </div>
        </div>

        <div className="right-col">
          <div id="liveMap" className="live-map" />
          <div className="mech-card">
            <div className="mech-avatar">{request.assignedToName ? request.assignedToName[0].toUpperCase() : "—"}</div>
            <div>
              <div className="mech-name">{request.assignedToName || "Not assigned yet"}</div>
              <div className="mech-meta">{request.assignedVehicle || ""}</div>

              {request.liveLocation?.lat && request.liveLocation?.lng && (
                <div className="mech-dist">
                  Distance: {distanceKm(request.liveLocation.lat, request.liveLocation.lng, request.lat, request.lng)?.toFixed(2)} km
                </div>
              )}
              <button className="back-btn" onClick={() => navigate(-1)}>
                      ← Back
            </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
