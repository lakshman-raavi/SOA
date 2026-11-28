import axios from "axios";
import { getToken, clearAuth } from "../utils/auth";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle 401 Unauthorized globally except on login endpoint
        if (error.response && error.response.status === 401) {
            const isLoginRequest = error.config && error.config.url && error.config.url.includes("/api/auth/login");
            if (!isLoginRequest) {
                clearAuth();
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;
