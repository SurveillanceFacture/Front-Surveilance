

export type Perfil = "administrador" | "auditor" | "gerente";

export const ROTAS_POR_PERFIL: Record<Perfil, string[]> = {
    administrador: ["/empresas", "/representantes", "/upload"],
    auditor: ["/painel-executivo", "/divergencias", "/diagnostico", "/upload"],
    gerente: ["/painel-executivo", "/divergencias", "/upload"],
};

// Para onde cada perfil vai depois do login ou ao tentar abrir uma tela sem permissão.
export const PAGINA_INICIAL: Record<Perfil, string> = {
    administrador: "/empresas",
    auditor: "/painel-executivo",
    gerente: "/painel-executivo",
};

// Telas que exigem login mas não dependem de perfil.
const ROTAS_APENAS_AUTENTICADAS = ["/clientes"];

export function normalizarPerfil(valor?: string | null): Perfil | null {
    const perfil = (valor ?? "").trim().toLowerCase();

    return perfil === "administrador" || perfil === "auditor" || perfil === "gerente"
        ? perfil
        : null;
}

const combina = (pathname: string, rota: string) =>
    pathname === rota || pathname.startsWith(`${rota}/`);

// Rotas que exigem login (qualquer tela com regra de perfil, mais as só autenticadas).
export const ROTAS_PROTEGIDAS: string[] = [
    ...ROTAS_APENAS_AUTENTICADAS,
    ...Array.from(new Set(Object.values(ROTAS_POR_PERFIL).flat())),
];

export const ehRotaProtegida = (pathname: string) =>
    ROTAS_PROTEGIDAS.some((rota) => combina(pathname, rota));

// Rota listada para algum perfil mas não para este => bloqueada.
// Rota fora da lista (ex.: /clientes) só exige login.
export function podeAcessar(perfil: Perfil | null, pathname: string): boolean {
    if (!perfil) return false;

    const restrita = Object.values(ROTAS_POR_PERFIL).some((rotas) =>
        rotas.some((rota) => combina(pathname, rota))
    );

    if (!restrita) return true;

    return ROTAS_POR_PERFIL[perfil].some((rota) => combina(pathname, rota));
}

export const paginaInicial = (perfil: Perfil | null) =>
    perfil ? PAGINA_INICIAL[perfil] : "/login";
