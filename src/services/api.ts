import axios from "axios";
import secureLocalStorage from "react-secure-storage";

const apiLocal = "https://localhost:7017/api/";

export const api = axios.create({
    baseURL: apiLocal,
});

export const apiXml = axios.create({
    baseURL: `${apiLocal}xml/`,
});

export const apiNotificacoes = axios.create({
    baseURL: `${apiLocal}notify/`,
});

api.interceptors.request.use((config) => {
    const token = secureLocalStorage.getItem("token");
    console.log("[API] Token encontrado:", !!token);
    console.log("[API] Tipo do token:", typeof token);
    if (typeof token === "string" && token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});
