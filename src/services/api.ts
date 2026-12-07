import axios from "axios";
import secureLocalStorage from "react-secure-storage";

const apiLocal = "https://localhost:7017/api/";
const apiBase = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/` : apiLocal;

export const api = axios.create({
    baseURL: apiBase,
});

export const apiXml = axios.create({
    baseURL: `${apiBase}xml/`,
});

export const apiNotificacoes = axios.create({
    baseURL: `${apiBase}notify/`,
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
