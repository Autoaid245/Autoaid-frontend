const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";
const API_URL = "http://localhost:5001/api";

// -----------------------------
// Helper
// -----------------------------
async function handleRes(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || res.statusText);
  }
  return res.json();
}

// -----------------------------
// Auth
// -----------------------------
export async function signupAuth(payload) {
  const res = await fetch(`${BASE}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleRes(res);
}

export async function loginAuth(payload) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleRes(res);
}

// -----------------------------
// Admin
// -----------------------------
export async function getAllUsers() {
  const res = await fetch(`${BASE}/api/admin/users`);
  return handleRes(res);
}

export async function getPendingProviders() {
  const res = await fetch(`${BASE}/api/admin/providers/pending`);
  return handleRes(res);
}

export async function approveProvider(id) {
  const res = await fetch(`${BASE}/api/admin/approve/${id}`, {
    method: "PUT",
  });
  return handleRes(res);
}

export async function activateSubscription(id, plan) {
  const body = plan ? { plan } : {};
  const res = await fetch(`${BASE}/api/admin/subscribe/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleRes(res);
}

export async function getAdminStats() {
  const res = await fetch(`${BASE}/api/admin/stats`);
  return handleRes(res);
}

export async function getAllServiceRequests() {
  const res = await fetch(`${BASE}/api/admin/service-requests`);
  return handleRes(res);
}

export async function updateServiceRequest(id, status) {
  const res = await fetch(`${BASE}/api/admin/service-requests/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return handleRes(res);
}
// Get latest service requests
export const getServiceRequests = async () => {
  return handleRes(await fetch(`${API_URL}/admin/service-requests`));
};

// -----------------------------
// Garage Routes
// -----------------------------
export async function getNearbyGarages(coords) {
  const res = await fetch(`${BASE}/api/garages/nearby`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(coords),
  });
  return handleRes(res);
}

export async function createGarageRequest(payload) {
  const res = await fetch(`${BASE}/api/garages/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleRes(res);
}

export async function getRequestsByProvider(providerId) {
  const res = await fetch(`${BASE}/api/garages/byProvider/${providerId}`);
  return handleRes(res);
}

export async function updateRequestStatus(requestId, status) {
  const res = await fetch(`${BASE}/api/garages/${requestId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return handleRes(res);
}

// -----------------------------
// Provider Profile Settings
// -----------------------------
export async function updateProviderBusiness(id, data) {
  const res = await fetch(`${BASE}/api/providers/provider/${id}/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleRes(res);
}

// -----------------------------
// Provider subscription status
// -----------------------------
export async function getProviderSubscriptionStatus(providerId) {
  const res = await fetch(`${BASE}/api/providers/${providerId}/subscription`);
  return handleRes(res);
}

// -----------------------------
// Public provider profile (for users)
// -----------------------------
export async function getPublicProviderProfile(id) {
  const res = await fetch(`${BASE}/api/providers/public/${id}`);
  return handleRes(res);
}

export async function updateProviderProfile(payload) {
  const res = await fetch(`${BASE}/api/provider/update`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleRes(res);
}

// -----------------------------
// Subscriptions (future use)
// -----------------------------
export async function getSubscriptionPlans() {
  const res = await fetch(`${BASE}/api/subscriptions/plans`);
  return handleRes(res);
}

export async function getProviderSubscription(providerId) {
  const res = await fetch(`${BASE}/api/subscriptions/${providerId}`);
  return handleRes(res);
}

export async function subscribeProvider(providerId, planId, paymentMethod) {
  const res = await fetch(`${BASE}/api/subscriptions/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ providerId, planId, paymentMethod }),
  });
  return handleRes(res);
}

// -----------------------------
// ❌ Removed OLD Flutterwave payments (not used)
// -----------------------------
// payAndSubscribeMobileMoney() – removed
// verifySubscriptionPayment() – removed
// startSubscriptionPayment() (wrong) – removed

// -----------------------------
// ⭐ NEW — REAL MTN/AIRTEL MOMO PAYMENT (PESAPAL)
// -----------------------------
export async function startSubscriptionPayment({ providerId, planId, phone, network }) {
  const res = await fetch(`${BASE}/api/payments/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ providerId, planId, phone, network }),
  });
  return handleRes(res);
}

// -----------------------------
// ⭐ NEW — CHECK PAYMENT STATUS (Optional)
// -----------------------------
export async function getPesapalPaymentStatus(orderTrackingId) {
  const res = await fetch(`${BASE}/api/payments/status?orderTrackingId=${orderTrackingId}`);
  return handleRes(res);
}
