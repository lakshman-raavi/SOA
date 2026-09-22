import api from "./api";

export const authService = {
    login: async (credentials) => {
        const response = await api.post("/api/auth/login", credentials);
        return response.data;
    },
    
    register: async (userData) => {
        const response = await api.post("/api/auth/register", userData);
        return response.data;
    },

    getProfile: async () => {
        const response = await api.get("/api/auth/profile");
        return response.data;
    },

    getAllUsers: async () => {
        const response = await api.get("/api/users");
        return response.data;
    },

    updateUserStatus: async (userId, status) => {
        const response = await api.put(`/api/users/${userId}/status?status=${status}`);
        return response.data;
    }
};
