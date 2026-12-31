
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000",
  timeout: 30000,
});

export const checkHealth = async () => {
  const response = await api.get("/api/health");
  return response.data;
};

export const predictEmail = async (subject, message) => {
  const response = await api.post("/api/predict", {
    subject,
    message,
  });

  return response.data;
};

export const predictBulk = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/predict/bulk",
    formData,
    { timeout: 120000 }
  );

  return response.data;
};

export const getModelMetrics = async () => {
  const response = await api.get("/api/model/metrics");
  return response.data;
};

export const getModelComparison = async () => {
  const response = await api.get("/api/model/comparison");
  return response.data;
};

export const getConfusionMatrix = async () => {
  const response = await api.get(
    "/api/model/confusion-matrix"
  );

  return response.data;
};


export const getHistory = async () => {
  const response = await api.get("/api/history");
  return response.data;
};

export const getStatistics = async () => {
  const response = await api.get("/api/statistics");
  return response.data;
};

export const deleteHistory = async (id) => {
  const response = await api.delete(`/api/history/${id}`);
  return response.data;
};

export const clearHistory = async () => {
  const response = await api.delete("/api/history");
  return response.data;
};

export const submitFeedback = async (id, feedback) => {
  const response = await api.patch(
    `/api/history/${id}/feedback`,
    { feedback }
  );

  return response.data;
};

export const getGmailStatus = async () => {
  const response = await api.get("/api/gmail/status");
  return response.data;
};

export const scanGmail = async (limit = 20) => {
  const response = await api.post(
    `/api/gmail/scan?limit=${limit}`,
    null,
    { timeout: 120000 }
  );

  return response.data;
};

export const disconnectGmail = async () => {
  const response = await api.post("/api/gmail/disconnect");
  return response.data;
};

export const connectGmail = () => {
  window.location.href =
    "http://localhost:8000/api/gmail/connect";
};

export default api;
