import axios from "axios";
import tokenStorage from "../utils/tokenStorage";

const BASE_URL = 'https://xcelhealth.theappdemos.in';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {
        if (config.url && config.url.includes('/api/auth/login')) {
            return config;
        }
        
        const token = await tokenStorage.getToken('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;