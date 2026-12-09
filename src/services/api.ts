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

// Rotas anônimas: um 401 aqui significa "credenciais inválidas", não "sessão expirada".
const rotasPublicas = [
    "Autenticacao/login",
    "Autenticacao/esqueci-senha",
    "Autenticacao/redefinir-senha",
];

const ehRotaPublica = (url?: string) =>
    !!url && rotasPublicas.some((rota) => url.toLowerCase() === rota.toLowerCase());

api.interceptors.request.use((config) => {
    const token = secureLocalStorage.getItem("token");

    if (typeof token === "string" && token && !ehRotaPublica(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// O back invalida o token quando o usuário é desativado, muda de perfil ou troca a senha
// (JwtBearerEvents.OnTokenValidated). Sem isto o front continuava "logado" recebendo 401.
api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        const status = erro?.response?.status;
        const tinhaToken = !!secureLocalStorage.getItem("token");

        if (status === 401 && tinhaToken && !ehRotaPublica(erro.config?.url)) {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");

            if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
                window.location.replace("/login?expirado=true");
            }
        }

        return Promise.reject(erro);
    }
);

type PaginaApi<T> = {
    itens: T[];
    pagina: number;
    tamanho: number;
    total: number;
    totalPaginas: number;
};

const TAMANHO_MAXIMO_PAGINA = 100; // limite do back ([Range(1, 100)])

/**
 * Os endpoints paginados do back devolvem 20 itens por padrão (máx. 100).
 * Esta função percorre todas as páginas e devolve a lista completa no mesmo formato de página.
 */
export async function buscarTodasAsPaginas<T>(
    url: string,
    params: Record<string, unknown> = {}
): Promise<PaginaApi<T>> {
    const primeira = await api.get<PaginaApi<T>>(url, {
        params: { ...params, pagina: 1, tamanho: TAMANHO_MAXIMO_PAGINA },
    });

    const totalPaginas = primeira.data.totalPaginas ?? 1;
    let itens = [...(primeira.data.itens ?? [])];

    if (totalPaginas > 1) {
        const restantes = await Promise.all(
            Array.from({ length: totalPaginas - 1 }, (_, i) =>
                api.get<PaginaApi<T>>(url, {
                    params: { ...params, pagina: i + 2, tamanho: TAMANHO_MAXIMO_PAGINA },
                })
            )
        );

        itens = itens.concat(restantes.flatMap((r) => r.data.itens ?? []));
    }

    return {
        itens,
        pagina: 1,
        tamanho: itens.length,
        total: primeira.data.total ?? itens.length,
        totalPaginas: 1,
    };
}
