import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getReviewAnalytics = async () => {
  const response = await api.get("/reviews/analytics");
  return response.data.data;
};

export const getReviewHistory = async (page = 1, limit = 10) => {
  const response = await api.get(`/reviews?page=${page}&limit=${limit}`);

  return response.data.data;
};

export const getReviewById = async (id) => {
  const response = await api.get(`/reviews/${id}`);
  return response.data.data;
};

export default api;
