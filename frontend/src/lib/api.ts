import axios, { type AxiosInstance } from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://apnacollegebackend.onrender.com";

const api: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api/v1/users`,
});

export default api;
