import axios, { type AxiosRequestConfig } from "axios";
import { setTokens, clearAuth } from "../store/useAuth";

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
});

// 请求拦截：注入 JWT
request.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============ Token 刷新队列 ============

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processPendingQueue(token: string | null, error?: unknown) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (token) resolve(token);
    else reject(error);
  });
  pendingQueue = [];
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = localStorage.getItem("admin_refresh");
  if (!refreshToken) throw new Error("No refresh token");

  // 用独立 axios 调用避免拦截器循环
  const base = import.meta.env.VITE_API_BASE_URL || "/api";
  const { data } = await axios.post(`${base}/v1/auth/token/refresh/`, {
    refresh: refreshToken,
  });

  const newAccess: string = data.access;
  // simplejwt ROTATE_REFRESH_TOKENS=True 时会返回新 refresh
  const newRefresh: string = data.refresh ?? refreshToken;

  setTokens(newAccess, newRefresh);
  return newAccess;
}

// 响应拦截：401 时尝试刷新，刷新失败再跳登录
request.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config as AxiosRequestConfig & { _retry?: boolean };

    // 非 401 或已重试过 → 直接抛
    if (err.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(err);
    }

    // 正在刷新中 → 排队等待
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (token) => {
            originalRequest.headers = {
              ...originalRequest.headers,
              Authorization: `Bearer ${token}`,
            };
            resolve(request(originalRequest));
          },
          reject,
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();
      processPendingQueue(newToken);

      // 用新 token 重发原始请求
      originalRequest.headers = {
        ...originalRequest.headers,
        Authorization: `Bearer ${newToken}`,
      };
      return request(originalRequest);
    } catch (refreshErr) {
      processPendingQueue(null, refreshErr);
      clearAuth();
      window.location.href = "/login";
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  },
);

export default request;
