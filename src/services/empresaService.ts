
import { api, buscarTodasAsPaginas } from "./api";
import type { IEmpresa, IEmpresasResponse } from "@/interfaces/IEmpresa";
import type { EmpresaRequest } from "@/types/empresa";

export async function listarEmpresas(): Promise<IEmpresasResponse> {
    try {
        return await buscarTodasAsPaginas<IEmpresa>("lojas");
    }
    catch (error) {
        throw error
    }
}

export async function cadastrarEmpresa(dados: EmpresaRequest) {
    try {
        const resposta = await api.post<IEmpresa>("lojas", dados);
        return resposta.data;
    }
    catch (error) {
        throw error
    }
}

export async function editarEmpresa(id: string, dados: EmpresaRequest) {
    try {
        const resposta = await api.put<IEmpresa>(`lojas/${id}`, dados);
        return resposta.data;
    }
    catch (error) {
        throw error
    }
}

export async function inativarEmpresa(id: string) {
    try {
        await api.delete(`lojas/${id}`);
    }
    catch (error) {
        throw error
    }
}

export async function reativarEmpresa(id: string) {
    try {
        await api.post(`lojas/${id}/reativar`);
    }
    catch (error) {
        throw error
    }
}

export interface IUsuarioResumo {
    usuarioId: string;
    nome: string;
}

/** GET /api/lojas/gerentes-disponiveis — gerentes sem loja (mais o da própria loja, se informada). */
export async function listarGerentesDisponiveis(lojaId?: string): Promise<IUsuarioResumo[]> {
    const resposta = await api.get<IUsuarioResumo[]>("lojas/gerentes-disponiveis", {
        params: { lojaId: lojaId || undefined },
    });
    return resposta.data;
}

/** PUT /api/lojas/{id}/meta — meta mensal de notas (Auditor ou Gerente). */
export async function definirMetaEmpresa(id: string, metaMensalNotas: number | null): Promise<IEmpresa> {
    const resposta = await api.put<IEmpresa>(`lojas/${id}/meta`, { metaMensalNotas });
    return resposta.data;
}
