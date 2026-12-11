import axios from "axios";
import Cookies from "js-cookie";

/** Separate from the normal user session: the admin has its own token (cookie "admin_token"). */
export const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

adminApi.interceptors.request.use((c) => {
  const t = Cookies.get("admin_token");
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

export const errText = (e: any, fb = "कुछ गड़बड़ हुई।") => e?.response?.data?.message || e?.message || fb;
