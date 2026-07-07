import axios from "axios";
import Cookies from "js-cookie";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export const apiClient = axios.create({
    baseURL: API_BASE,
    headers: {
        "Content-Type": "application/json",
    },
});

// Interceptor to attach JWT token to requests if present
apiClient.interceptors.request.use(
    (config) => {
        const token = Cookies.get("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth Service calls
export const authApi = {
    register: async (data: any) => {
        const response = await apiClient.post("/auth/register", data);
        return response.data;
    },
    login: async (data: any) => {
        const response = await apiClient.post("/auth/login", data);
        return response.data;
    },
    getMe: async () => {
        const response = await apiClient.get("/users/me");
        return response.data;
    },
    updateProfile: async (data: any) => {
        const response = await apiClient.put("/users/me", data);
        return response.data;
    },
};

// Problem Service calls
export const problemApi = {
    getAll: async () => {
        const response = await apiClient.get("/problems");
        return response.data;
    },
    getById: async (id: string) => {
        const response = await apiClient.get(`/problems/${id}`);
        return response.data;
    },
    create: async (data: any) => {
        const response = await apiClient.post("/problems", data);
        return response.data;
    },
    update: async (id: string, data: any) => {
        const response = await apiClient.put(`/problems/${id}`, data);
        return response.data;
    },
    delete: async (id: string) => {
        const response = await apiClient.delete(`/problems/${id}`);
        return response.data;
    },
    search: async (query: string) => {
        const response = await apiClient.get(`/problems/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },
};

// Submission Service calls
export const submissionApi = {
    submit: async (data: { problemId: string; code: string; language: string }) => {
        // Map language value from uppercase UI format to lowercase backend format
        const payload = {
            problemId: data.problemId,
            code: data.code,
            language: data.language.toLowerCase(),
        };
        const response = await apiClient.post("/submissions", payload);
        return response.data;
    },
    getById: async (id: string) => {
        const response = await apiClient.get(`/submissions/${id}`);
        return response.data;
    },
    getByProblem: async (problemId: string) => {
        const response = await apiClient.get(`/submissions/problem/${problemId}`);
        return response.data;
    },
    getByUser: async (userId: string) => {
        const response = await apiClient.get(`/submissions/user/${userId}`);
        return response.data;
    },
};

// Playlist and solved calls
export const playlistApi = {
    getAll: async () => {
        const response = await apiClient.get("/playlists");
        return response.data;
    },
    create: async (data: { name: string; description?: string }) => {
        const response = await apiClient.post("/playlists", data);
        return response.data;
    },
    delete: async (id: string) => {
        const response = await apiClient.delete(`/playlists/${id}`);
        return response.data;
    },
    addProblem: async (playlistId: string, problemId: string) => {
        const response = await apiClient.post(`/playlists/${playlistId}/problems`, { problemId });
        return response.data;
    },
    removeProblem: async (playlistId: string, problemId: string) => {
        const response = await apiClient.delete(`/playlists/${playlistId}/problems/${problemId}`);
        return response.data;
    },
};

export const solvedApi = {
    getSolved: async () => {
        const response = await apiClient.get("/users/me/solved");
        return response.data;
    },
    markSolved: async (problemId: string) => {
        const response = await apiClient.post("/users/me/solved", { problemId });
        return response.data;
    },
};
