import axios from "axios";
import server from "../environment";

const apiClient = axios.create({
    baseURL: `${server}/api/v1/users`,
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default apiClient;
