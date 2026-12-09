import { api } from "./api";
import type { IRepresentante, IRepresentantesResponse } from "@/interfaces/IRepresentante";
import type { RepresentanteRequest, RepresentanteCadastroRequest } from "@/types/representante";

// A API pagina (padrão 20, máximo 100): busca todas as páginas.
export async function listarRepresentantes(): Promise<IRepresentante[]> {
    const itens: IRepresentante[] = [];
    let pagina = 1;
    let totalPaginas = 1;

    do {
        const { data } = await api.get<IRepresentantesResponse>("usuarios", {
            params: { pagina, tamanho: 100 }
        });

        itens.push(...data.itens);
        totalPaginas = data.totalPaginas;
        pagina++;
    } while (pagina <= totalPaginas);

    return itens;
}

export async function cadastrarRepresentante(dados: RepresentanteCadastroRequest) {
    try {
        const resposta = await api.post("usuarios", dados);
        return resposta.data;
    } catch (error) {
        throw error
    }
}

export async function editarRepresentante(id: string, dados: RepresentanteRequest) {
    try {
        const resposta = await api.put(`usuarios/${id}`, dados);
        return resposta.data;
    } catch (error) {
        throw error;
    }
}

export async function inativarRepresentante(id: string) {
    try {
        await api.delete(`usuarios/${id}`);
    } catch (error) {
        throw error;
    }
}

export async function reativarRepresentante(id: string) {
    try {
        await api.post(`usuarios/${id}/reativar`);
    } catch (error) {
        throw error;
    }
}

/** PUT /api/usuarios/{id}/email — correção de e-mail feita pelo Administrador. */
export async function corrigirEmailRepresentante(id: string, novoEmail: string) {
    const resposta = await api.put(`usuarios/${id}/email`, { novoEmail });
    return resposta.data;
}

/** PUT /api/usuarios/{id}/senha — Administrador define uma senha temporária. */
export async function redefinirSenhaRepresentante(id: string, novaSenha: string) {
    await api.put(`usuarios/${id}/senha`, { novaSenha });
}
