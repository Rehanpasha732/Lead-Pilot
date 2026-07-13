import axios from "axios";
import { getToken, clearAuth } from "./token.js";

// Central API layer — every backend call goes through here so screens
// never import axios directly.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  // A request that never resolves would leave screens on an endless
  // loader — fail it instead so error states (with retry) take over.
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const isAuthCall = error.config?.url?.includes("/auth/");
    // Expired/invalid session → clean up and send the user to login.
    if (status === 401 && !isAuthCall) {
      clearAuth();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

// The backend wraps payloads as { statusCode, data, message, success }.
const unwrap = (promise) => promise.then((res) => res.data.data);

export const authApi = {
  signup: (email, password) =>
    unwrap(api.post("/auth/signup", { email, password })),
  login: (email, password) =>
    unwrap(api.post("/auth/login", { email, password })),
};

export const businessApi = {
  me: () => unwrap(api.get("/businesses/me")),
  upsert: (fields) => unwrap(api.post("/businesses", fields)),
  addFaq: (faq) => unwrap(api.post("/businesses/faqs", faq)),
  deleteFaq: (id) => unwrap(api.delete(`/businesses/faqs/${id}`)),
  setAutoSend: (auto_send) =>
    unwrap(api.patch("/businesses/auto-send", { auto_send })),
};

export const documentsApi = {
  list: () => unwrap(api.get("/businesses/documents")),
  upload: (file) => {
    const form = new FormData();
    form.append("file", file);
    // Parsing a large PDF server-side can outlast the default timeout.
    return unwrap(
      api.post("/businesses/documents", form, { timeout: 60_000 })
    );
  },
  replace: (id, file) => {
    const form = new FormData();
    form.append("file", file);
    return unwrap(
      api.put(`/businesses/documents/${id}`, form, { timeout: 60_000 })
    );
  },
  // Full record with the extracted text — used by the preview.
  get: (id) => unwrap(api.get(`/businesses/documents/${id}`)),
  remove: (id) => unwrap(api.delete(`/businesses/documents/${id}`)),
};

export const leadsApi = {
  list: (status) =>
    unwrap(api.get("/leads", { params: status ? { status } : {} })),
  stats: () => unwrap(api.get("/leads/stats")),
  get: (id) => unwrap(api.get(`/leads/${id}`)),
  updateStatus: (id, status) =>
    unwrap(api.patch(`/leads/${id}/status`, { status })),
  regenerate: (id) => unwrap(api.post(`/leads/${id}/regenerate`)),
};

export const messagesApi = {
  approve: (id) => unwrap(api.post(`/messages/${id}/approve`)),
  edit: (id, body) => unwrap(api.post(`/messages/${id}/edit`, { body })),
};

export const meetingsApi = {
  slots: () => unwrap(api.get("/meetings/slots")),
  book: (lead_id, slot_time) =>
    unwrap(api.post("/meetings", { lead_id, slot_time })),
};

export const availabilityApi = {
  get: () => unwrap(api.get("/availability")),
  update: (fields) => unwrap(api.put("/availability", fields)),
};

export const usageApi = {
  get: () => unwrap(api.get("/usage")),
};

export const channelsApi = {
  list: () => unwrap(api.get("/channels")),
  connectWhatsApp: (fields) => unwrap(api.post("/channels/whatsapp", fields)),
  testWhatsApp: () => unwrap(api.post("/channels/whatsapp/test")),
  disconnectWhatsApp: () => unwrap(api.delete("/channels/whatsapp")),
};

export const calendarApi = {
  // Returns the Google consent URL; the browser then navigates there.
  googleAuthUrl: (returnTo) =>
    unwrap(api.get("/calendar/google/url", { params: { returnTo } })),
};

// Friendly error text for toasts/inline messages. Developer-facing
// messages (anything mentioning an /api/ route) never reach the user.
export function apiErrorMessage(error, fallback = "Something went wrong") {
  const message = error?.response?.data?.message || error?.message;
  if (!message || message.includes("/api/")) return fallback;
  return message;
}

export default api;
