// src/pages/Garage/NearbyGarages.jsx

import React, { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import "./NearbyGarages.css";

const garageIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/854/854878.png",
  iconSize: [36, 36],
});

export default function NearbyGarages() {
  const [userLocation, setUserLocation] = useState(null);
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const calcDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // 🔹 Get user GPS
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      (err) => {
        console.warn("GPS error", err);
        alert("Enable location to see nearby garages.");
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
  }, []);

  // 🔹 Load nearby garages from backend
  useEffect(() => {
    if (!userLocation) return;

    const load = async () => {
      try {
        const res = await axios.post(
          "http://localhost:5001/api/garages/nearby",
          {
            lat: userLocation.lat,
            lng: userLocation.lng,
          }
        );

        const garageList = res.data.garages || [];

        const processed = garageList
          .map((g) => {
            const glat = Number(g.lat) || 0;
            const glng = Number(g.lng) || 0;

            const distance = calcDistance(
              userLocation.lat,
              userLocation.lng,
              glat,
              glng
            );

            return {
              ...g,
              distanceKm: distance.toFixed(2),
              _lat: glat,
              _lng: glng,
            };
          })
          .sort((a, b) => parseFloat(a.distanceKm) - parseFloat(b.distanceKm));

        setGarages(processed);
      } catch (err) {
        console.error("Nearby garages error:", err);
        alert("Failed to load garages.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userLocation]);

  // 🔹 Loading
  if (loading) return <p>Loading nearby garages...</p>;
  if (!userLocation) return <p>Please enable location.</p>;

  return (
    <div className="nearby-container">
      <h1>Nearby Garages</h1>

      <div className="nearby-grid">
        {/* MAP SECTION */}
        <div className="map-column">
          <MapContainer
            center={[userLocation.lat, userLocation.lng]}
            zoom={13}
            style={{ height: 420 }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {/* User Marker */}
            <Marker position={[userLocation.lat, userLocation.lng]}>
              <Popup>You are here</Popup>
            </Marker>

            {/* Garage Markers */}
            {garages.map((g) => (
              <Marker
                key={g.id || g._id}
                position={[g._lat, g._lng]}
                icon={garageIcon}
              >
                <Popup>
                  <strong>{g.businessName}</strong>
                  <br />
                  {g.distanceKm} km away
                  <br />
                  <button
                    style={{ marginTop: 6 }}
                    onClick={() =>
                      navigate(`/garage/request?garageId=${g.id || g._id}`)
                    }
                  >
                    Request Service
                  </button>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* LIST SECTION */}
        <div className="list-column">
          {garages.length === 0 ? (
            <p>No garages found near your area.</p>
          ) : (
            garages.map((g) => (
              <div className="garage-card" key={g.id || g._id}>
                <h3>{g.businessName}</h3>

                <p>
                  <strong>Distance:</strong> {g.distanceKm} km
                </p>

                <p>
                  <strong>Phone:</strong> {g.phone || "Not provided"}
                </p>

                <p>
                  <strong>Address:</strong> {g.address || "No address"}
                </p>

                <p>
                  <strong>Subscription:</strong> {g.subscription}
                </p>

                <button
                  onClick={() =>
                    navigate(`/garage/request?garageId=${g.id || g._id}`)
                  }
                  className="request-btn"
                >
                  Request Garage
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
