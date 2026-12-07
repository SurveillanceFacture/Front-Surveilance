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

    if (typeof token === "string" && token && config.url !== "Autenticacao/login") {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});
