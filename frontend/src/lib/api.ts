import axios, { type AxiosInstance } from "axios";
import { API_URL } from "./env";

const api: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api/v1/users`,
});

export default api;
