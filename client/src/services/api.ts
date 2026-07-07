import axios from "axios";

// In production, Nginx proxies /api -> the FastAPI backend (see nginx/nginx.conf).
// In local `vite dev` you can set VITE_API_URL to hit the backend directly.
const baseURL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export interface Instance {
  id: string;
  display_name: string;
  shape: string;
  lifecycle_state: string;
  public_ip?: string;
  private_ip?: string;
  cpu: number;
  memory_gb: number;
  availability_domain: string;
  time_created: string;
}

export interface MetricPoint {
  timestamp: string;
  value: number;
}

export interface Summary {
  running_instances: number;
  stopped_instances: number;
  provisioning_instances: number;
  total_storage_gb: number;
  storage_used_gb: number;
  object_storage_buckets: number;
  monthly_cost_estimate_usd: number;
  open_alerts: number;
}

export interface LogEntry {
  id: number;
  username: string;
  action: string;
  detail: string | null;
  created_at: string;
}

export const authApi = {
  login: (username: string, password: string) =>
    api.post("/auth/login", { username, password }),
  profile: () => api.get("/auth/profile"),
};

export const computeApi = {
  list: () => api.get<Instance[]>("/compute/list"),
  start: (id: string) => api.post(`/compute/${id}/start`),
  stop: (id: string) => api.post(`/compute/${id}/stop`),
  restart: (id: string) => api.post(`/compute/${id}/restart`),
  create: (display_name: string, shape: string, availability_domain: string) =>
    api.post("/compute/create", { display_name, shape, availability_domain }),
  remove: (id: string) => api.delete(`/compute/${id}`),
};

export const monitoringApi = {
  summary: () => api.get<Summary>("/monitoring/summary"),
  cpu: () => api.get<MetricPoint[]>("/monitoring/cpu"),
  memory: () => api.get<MetricPoint[]>("/monitoring/memory"),
  storage: () => api.get<MetricPoint[]>("/monitoring/storage"),
};

export const logsApi = {
  list: (limit = 50) => api.get<LogEntry[]>(`/logs?limit=${limit}`),
};
